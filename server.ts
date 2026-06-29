/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import helmet from 'helmet';
import cors from 'cors';
import crypto from 'crypto';
import { rateLimit } from 'express-rate-limit';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

import { KNOWLEDGE_BASE } from './src/data.ts';
import { seedDatabase } from './src/db/seed.ts';
import { requireAuth, optionalAuth, requireAdmin, AuthRequest } from './src/middleware/auth.ts';
import * as queries from './src/db/queries.ts';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './src/db/index.ts';

dotenv.config();

// 1. DYNAMIC HEALTH CHECK & SYSTEM TRACING
const START_TIME = Date.now();

// Validate critical environment variables
function validateEnv() {
  console.log("=========================================");
  console.log("[RAILWAY_INIT] Verifying environment variable structures...");
  const required = ['GEMINI_API_KEY', 'JWT_SECRET', 'NODE_ENV', 'PORT', 'CLIENT_URL'];
  
  required.forEach(v => {
    if (!process.env[v]) {
      console.warn(`[ENV_WARNING] Recommended env variable "${v}" is not set.`);
    } else {
      console.log(`[ENV_OK] Verified: ${v} = ${v === 'GEMINI_API_KEY' || v === 'JWT_SECRET' ? '******' : process.env[v]}`);
    }
  });

  const errors: string[] = [];
  if (process.env.PORT && isNaN(Number(process.env.PORT))) {
    errors.push("PORT must be a valid number.");
  }

  if (process.env.ALLOWED_ORIGINS) {
    const origins = process.env.ALLOWED_ORIGINS.split(',');
    origins.forEach(origin => {
      const trimmed = origin.trim();
      if (trimmed !== '*' && !trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
        errors.push(`Invalid origin format in ALLOWED_ORIGINS: "${trimmed}". Must be '*' or start with http:// or https://`);
      }
    });
  }

  if (errors.length > 0) {
    console.error("[INIT_FAILURE] Environment validation errors found:");
    errors.forEach(err => console.error(` - ${err}`));
    process.exit(1);
  } else {
    console.log("[INIT_SUCCESS] Railway environmental dependencies verified.");
  }
  console.log("=========================================");
}

validateEnv();

export const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;

// 2. DETAILED REQ LOGGING & CORRELATION IDS
app.use((req, res, next) => {
  const start = Date.now();
  const reqId = crypto.randomUUID ? crypto.randomUUID() : `req-${Math.random().toString(36).substring(2, 9)}`;
  (req as any).id = reqId;

  const { method, originalUrl, ip } = req;
  const parts = ip ? ip.split('.') : [];
  const maskedIp = parts.length === 4 
    ? `${parts[0]}.${parts[1]}.${parts[2]}.xxx` 
    : (ip && ip.includes(':') ? 'IPv6' : ip || 'unknown');

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[REQ_TRACE] [${new Date().toISOString()}] - ID: ${reqId} - IP: ${maskedIp} - ${method} ${originalUrl} - Status: ${res.statusCode} - ${duration}ms`);
  });

  next();
});

// 3. SECURE SECURITY HEADERS (HELMET)
app.use(helmet({
  contentSecurityPolicy: false, // CSP is disabled to facilitate smooth dev Vite asset serving & hot reloading
}));

// 4. CORS CONFIGURATION
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
  : ['*'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes('*')) {
      callback(null, true);
    } else if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

// 5. SECURE RATE LIMITING
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 150,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP, please try again after 15 minutes' },
});

app.use('/api/', apiLimiter);

// 6. BODY PARSING & SELECTIVE XSS SANITIZATION
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Anti-XSS Sanitizer Middleware (excluding base64 uploads)
function sanitizeString(str: string): string {
  if (str.startsWith('data:image/')) return str; // Preserve shared design uploads
  return str
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // strip script tags
    .replace(/on\w+="[^"]*"/gi, ''); // strip inline handlers
}

function sanitizePayload(obj: any): any {
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  } else if (Array.isArray(obj)) {
    return obj.map(sanitizePayload);
  } else if (obj !== null && typeof obj === 'object') {
    const res: any = {};
    for (const k in obj) {
      res[k] = sanitizePayload(obj[k]);
    }
    return res;
  }
  return obj;
}

app.use('/api/', (req, res, next) => {
  if (req.body) {
    req.body = sanitizePayload(req.body);
  }
  next();
});

// 7. LAZY-INITIALIZED GOOGLE GEMINI SDK CLIENT
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.warn("[WARNING] GEMINI_API_KEY has not been configured in runtime credentials.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build-studio',
        }
      }
    });
  }
  return aiClient;
}

// Resilient exponential backoff caller wrapper
async function callGeminiWithRetry<T>(operation: () => Promise<T>, retries = 3, initialDelay = 1000): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Gemini API call timed out after 15000ms')), 15000)
      );
      return await Promise.race([operation(), timeoutPromise]);
    } catch (error: any) {
      attempt++;
      const status = error.status || error.statusCode || 0;
      const isRateLimit = status === 429 || (error.message && error.message.includes('429'));
      const isServiceUnavailable = status === 503 || (error.message && error.message.includes('503'));
      const isTimeout = error.message && error.message.includes('timed out');

      console.error(`[GEMINI_API_FAILURE] Attempt ${attempt} failed: ${error.message || error}`);

      if ((isRateLimit || isServiceUnavailable || isTimeout) && attempt < retries) {
        const nextDelay = initialDelay * Math.pow(2, attempt - 1);
        console.log(`[GEMINI_RETRY] Retrying in ${nextDelay}ms with exponential backoff...`);
        await new Promise(resolve => setTimeout(resolve, nextDelay));
        continue;
      }
      throw error;
    }
  }
}

// 8. REQUEST BODY VALIDATORS
const validateChat = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { message, history } = req.body;
  if (!message || typeof message !== 'string' || message.trim() === '') {
    return res.status(400).json({ error: 'Message must be a non-empty string' });
  }
  if (history !== undefined) {
    if (!Array.isArray(history)) {
      return res.status(400).json({ error: 'History must be an array of chat messages' });
    }
  }
  next();
};

const validateGenerateDesign = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
    return res.status(400).json({ error: 'Prompt must be a non-empty string' });
  }
  next();
};

const validateProductInput = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { name, description, category, price } = req.body;
  if (!name || typeof price !== 'number') {
    return res.status(400).json({ error: 'Product name and positive price value are required.' });
  }
  next();
};

const validateReviewInput = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { productId, rating, comment } = req.body;
  if (!productId || typeof rating !== 'number' || !comment) {
    return res.status(400).json({ error: 'ProductId, comment and rating required.' });
  }
  next();
};

const validateDesignInput = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { id, name, garmentType, color, size } = req.body;
  if (!id || !name || !garmentType) {
    return res.status(400).json({ error: 'Incomplete design model fields' });
  }
  next();
};

const validateOrderInput = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { customerName, email, address, total } = req.body;
  if (!customerName || !email || !address || typeof total !== 'number') {
    return res.status(400).json({ error: 'Customer billing details are required' });
  }
  next();
};

const validateContactInput = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Contact form fields are required' });
  }
  next();
};

// 9. API ENDPOINTS

// System Uptime / Health Probes (Railway compatible)
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: `${Math.round((Date.now() - START_TIME) / 1000)}s`,
    env: process.env.NODE_ENV || 'production',
    memoryUsage: process.memoryUsage(),
    nodeVersion: process.version
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date().toISOString() });
});

// Admin Logins
const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts from this IP, please try again after 15 minutes' },
});

app.post('/api/admin/login', adminLoginLimiter, async (req, res, next) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const envUsername = process.env.ADMIN_USERNAME || 'admin';
    const envPasswordHash = process.env.ADMIN_PASSWORD_HASH || '$2b$10$UoOQvK0s6p/mI4K7p45U0.uMvEshPZsh386YtZgUqIuO8fU9nQ.Cq';

    if (username !== envUsername) {
      console.warn(`[SECURE_AUTH] Failed login attempt: username "${username}" from IP: ${req.ip}`);
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const match = await bcrypt.compare(password, envPasswordHash);
    if (!match) {
      console.warn(`[SECURE_AUTH] Failed login attempt: incorrect password for admin from IP: ${req.ip}`);
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    const token = jwt.sign(
      { role: 'admin', username: username },
      process.env.JWT_SECRET || 'fallback-jwt-secret-key-12345',
      { expiresIn: '1h' }
    );

    res.cookie('admin_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000,
    });

    console.log(`[SECURE_AUTH] Admin successfully authenticated from IP: ${req.ip}`);
    res.status(200).json({ success: true, username });
  } catch (err) {
    next(err);
  }
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('admin_session', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  });
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

app.get('/api/admin/check-session', (req, res) => {
  const token = req.cookies?.admin_session;
  if (!token) return res.status(200).json({ authenticated: false });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback-jwt-secret-key-12345') as any;
    if (decoded && decoded.role === 'admin') {
      return res.status(200).json({ authenticated: true, username: decoded.username });
    }
    return res.status(200).json({ authenticated: false });
  } catch (err) {
    return res.status(200).json({ authenticated: false });
  }
});

// Products
app.get('/api/products', async (req, res, next) => {
  try {
    const prods = await queries.getAllProducts();
    res.status(200).json(prods);
  } catch (error) {
    next(error);
  }
});

app.get('/api/products/:id', async (req, res, next) => {
  try {
    const prod = await queries.getProductById(req.params.id);
    if (!prod) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json(prod);
  } catch (error) {
    next(error);
  }
});

app.post('/api/products', requireAuth, requireAdmin, validateProductInput, async (req: AuthRequest, res, next) => {
  try {
    const newProd = await queries.createProduct(req.body);
    res.status(201).json(newProd);
  } catch (error) {
    next(error);
  }
});

app.put('/api/products/:id', requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const updated = await queries.updateProduct(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/products/:id', requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const deleted = await queries.deleteProduct(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Product not found.' });
    res.status(200).json({ message: 'Product deleted successfully', deleted });
  } catch (error) {
    next(error);
  }
});

// Reviews
app.get('/api/reviews/:productId', async (req, res, next) => {
  try {
    const list = await queries.getProductReviews(req.params.productId);
    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
});

app.post('/api/reviews', optionalAuth, validateReviewInput, async (req: AuthRequest, res, next) => {
  try {
    const revData = {
      productId: req.body.productId,
      userName: req.user ? (req.user.name || req.user.email.split('@')[0]) : req.body.userName || 'Anonymous',
      rating: req.body.rating,
      comment: req.body.comment,
      verified: req.user ? true : false,
      avatar: req.user?.picture || undefined
    };
    const newRev = await queries.createReview(revData);
    res.status(201).json(newRev);
  } catch (error) {
    next(error);
  }
});

// Saved Designs
app.get('/api/designs', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const designs = await queries.getUserSavedDesigns(req.user!.uid);
    res.status(200).json(designs);
  } catch (error) {
    next(error);
  }
});

app.post('/api/designs', requireAuth, validateDesignInput, async (req: AuthRequest, res, next) => {
  try {
    const designData = {
      ...req.body,
      userId: req.user!.uid,
    };
    const newDesign = await queries.createSavedDesign(designData);
    res.status(201).json(newDesign);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/designs/:id', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const deleted = await queries.deleteSavedDesign(req.params.id, req.user!.uid);
    if (!deleted) return res.status(404).json({ error: 'Design not found or unauthorized' });
    res.status(200).json({ message: 'Design deleted successfully' });
  } catch (error) {
    next(error);
  }
});

// Static robots.txt & sitemap.xml
app.get('/robots.txt', (req, res) => {
  const host = `${req.secure ? 'https' : 'http'}://${req.headers.host || 'printcraftstudio.com'}`;
  res.header('Content-Type', 'text/plain');
  res.send(`User-agent: *
Allow: /
Disallow: /api/
Disallow: /?tab=account
Disallow: /?tab=admin

Sitemap: ${host}/sitemap.xml`);
});

app.get('/sitemap.xml', (req, res) => {
  const host = `${req.secure ? 'https' : 'http'}://${req.headers.host || 'printcraftstudio.com'}`;
  res.header('Content-Type', 'application/xml');
  res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${host}/</loc><lastmod>2026-06-28</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>
  <url><loc>${host}/?tab=shop</loc><lastmod>2026-06-28</lastmod><changefreq>daily</changefreq><priority>0.9</priority></url>
  <url><loc>${host}/?tab=designer</loc><lastmod>2026-06-28</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>
</urlset>`);
});

// Cart sync with relational Cloud SQL
app.get('/api/cart', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user ? req.user.uid : null;
    const sessionId = (req.headers['x-session-id'] as string) || (req.query.sessionId as string) || null;
    const items = await queries.getCartItems(userId, sessionId);
    res.status(200).json(items);
  } catch (error) {
    next(error);
  }
});

app.post('/api/cart', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user ? req.user.uid : null;
    const sessionId = (req.headers['x-session-id'] as string) || req.body.sessionId || null;
    const { item } = req.body;
    if (!item || !item.id) return res.status(400).json({ error: 'Valid cart item is required.' });
    const result = await queries.saveCartItem(item, userId, sessionId);
    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/cart/:id', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    await queries.deleteCartItem(req.params.id);
    res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
});

app.delete('/api/cart', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user ? req.user.uid : null;
    const sessionId = (req.headers['x-session-id'] as string) || (req.query.sessionId as string) || null;
    await queries.clearCart(userId, sessionId);
    res.status(200).json({ message: 'Cart cleared successfully' });
  } catch (error) {
    next(error);
  }
});

app.post('/api/cart/merge', optionalAuth, async (req: AuthRequest, res, next) => {
  try {
    const userId = req.user ? req.user.uid : null;
    const { sessionId } = req.body;
    if (userId && sessionId) {
      await queries.mergeSessionCart(sessionId, userId);
      return res.status(200).json({ message: 'Carts merged successfully' });
    }
    res.status(200).json({ message: 'No merge action required' });
  } catch (error) {
    next(error);
  }
});

// Wishlist
app.get('/api/wishlist', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const list = await queries.getUserWishlist(req.user!.uid);
    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
});

app.post('/api/wishlist/toggle', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    const { productId } = req.body;
    if (!productId) return res.status(400).json({ error: 'Valid productId is required.' });
    const state = await queries.toggleWishlistItem(req.user!.uid, productId);
    res.status(200).json(state);
  } catch (error) {
    next(error);
  }
});

// Orders
app.get('/api/orders', requireAuth, async (req: AuthRequest, res, next) => {
  try {
    if (req.user!.isAdmin) {
      const all = await queries.getAllOrders();
      return res.status(200).json(all);
    } else {
      const userOrders = await queries.getUserOrders(req.user!.uid);
      return res.status(200).json(userOrders);
    }
  } catch (error) {
    next(error);
  }
});

app.post('/api/orders', optionalAuth, validateOrderInput, async (req: AuthRequest, res, next) => {
  try {
    const orderPayload = {
      ...req.body,
      userId: req.user ? req.user.uid : null,
    };
    const result = await queries.createOrder(orderPayload);
    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

app.put('/api/orders/:id/status', requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const { status, trackingNumber } = req.body;
    if (!status) return res.status(400).json({ error: 'Status is required.' });
    const updated = await queries.updateOrderStatus(req.params.id, status, trackingNumber);
    if (!updated) return res.status(404).json({ error: 'Order not found.' });
    res.status(200).json(updated);
  } catch (error) {
    next(error);
  }
});

// Users list (Admin)
app.get('/api/users', requireAuth, requireAdmin, async (req: AuthRequest, res, next) => {
  try {
    const list = await queries.getAllUsers();
    res.status(200).json(list);
  } catch (error) {
    next(error);
  }
});

// Contact submissions
app.post('/api/contact', validateContactInput, async (req, res, next) => {
  try {
    const saved = await queries.saveContactMessage(req.body);
    res.status(201).json({ success: true, message: 'Message recorded successfully', data: saved });
  } catch (error) {
    next(error);
  }
});

// Payment Gateways Mock captures
app.post('/api/payment/stripe', async (req, res) => {
  const { amount, currency, orderId } = req.body;
  if (!amount || !currency) return res.status(400).json({ error: 'Missing payment amount.' });
  res.status(200).json({
    id: `ch_stripe_${Date.now()}`,
    status: 'succeeded',
    amount,
    currency,
    client_secret: `pi_stripe_secret_${Date.now()}`,
    orderId
  });
});

app.post('/api/payment/paypal', async (req, res) => {
  const { total, currency, orderId } = req.body;
  if (!total) return res.status(400).json({ error: 'Missing Paypal total amount.' });
  res.status(200).json({
    id: `PAYPAL-${Date.now()}`,
    status: 'COMPLETED',
    purchase_units: [{ amount: { currency_code: currency || 'USD', value: String(total) }, reference_id: orderId }]
  });
});

// CDN Uploader mockup
app.post('/api/upload', (req, res) => {
  const mockupUrls = [
    "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&q=80",
    "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80",
    "https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80"
  ];
  res.status(201).json({
    url: mockupUrls[Math.floor(Math.random() * mockupUrls.length)],
    filename: `upload_${Date.now()}.png`,
    status: 'success'
  });
});

// CHAT BOT WITH RESILIENT EXPONENTIAL BACKOFF RETRY
app.post('/api/gemini/chat', validateChat, async (req, res, next) => {
  try {
    const { message, history } = req.body;
    const ai = getAI();
    
    const systemInstruction = `You are "PrintCraft AI", an elite customer assistant, designer, and sales expert for PrintCraft Studio.
Your personality is friendly, design-literate, and helpful.

Here is the exact knowledge base of PrintCraft Studio:
- Tagline: "${KNOWLEDGE_BASE.company.tagline}"
- History: ${KNOWLEDGE_BASE.company.backstory}
- Mission: ${KNOWLEDGE_BASE.company.mission}
- Hours: ${KNOWLEDGE_BASE.company.hours}
- Contact Details: ${KNOWLEDGE_BASE.company.contact}

Apparel products prices:
${Object.entries(KNOWLEDGE_BASE.products).map(([k, v]) => `- ${k}: ${v}`).join('\n')}

Fabric lines & Printing:
${KNOWLEDGE_BASE.printingMethods.map(m => `- ${m.name}: Best for ${m.bestFor}`).join('\n')}

Shipping Rules & Returns:
- Rates: ${KNOWLEDGE_BASE.shipping.rates}
- Production timeline: ${KNOWLEDGE_BASE.shipping.productionTime}
- Returns: ${KNOWLEDGE_BASE.shipping.returns}

Bulk Pricing discounts:
${KNOWLEDGE_BASE.bulkTiers.map(t => `- Over ${t.minQty} items: ${t.label}`).join('\n')}

Guidelines:
1. Base all replies strictly on this knowledge base. No hallucinations.
2. Guide customers carefully. Offer to compile invoice details at the end when they specify their choices.`;

    const response = await callGeminiWithRetry(async () => {
      return await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          { role: 'user', parts: [{ text: `System context:\n${systemInstruction}` }] },
          ...(history || []).map((h: any) => ({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: h.content }]
          })),
          { role: 'user', parts: [{ text: message }] }
        ]
      });
    });

    res.status(200).json({ text: response.text });
  } catch (error: any) {
    console.error('[GEMINI_CHAT_ERROR] Failed after retries:', error);
    res.status(200).json({
      success: false,
      message: "The AI service is temporarily unavailable. Please try again in a few moments.",
      text: "I am having trouble reaching our design database right now, but PrintCraft Studio offers Premium T-Shirts ($24.99) and Heavy Hoodies ($49.99) with full-color DTG/DTF customization! How can I help you assemble your design?"
    });
  }
});

// IMAGE DESIGN GENERATION WITH RESILIENT RETRY
app.post('/api/gemini/generate-design', validateGenerateDesign, async (req, res, next) => {
  try {
    const { prompt, style } = req.body;
    const ai = getAI();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.warn("Using vector mock graphic output since GEMINI_API_KEY holds default value.");
      return generateMockVector(prompt, style, res);
    }

    const finalPrompt = `Create a high-quality, professional, crisp isolated vector t-shirt graphic design.
Prompt: ${prompt}.
Style/Aesthetic: ${style || 'streetwear'}.
The output must have a solid black or solid white background or be a high contrast emblem suitable for print layers. Do not include t-shirt mockups or human models in the design, only the graphic vector design itself.`;

    const response = await callGeminiWithRetry(async () => {
      return await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: finalPrompt }]
        },
        config: {
          imageConfig: {
            aspectRatio: "1:1"
          }
        }
      });
    });

    let base64Image = '';
    const parts = response.candidates?.[0]?.content?.parts;
    if (parts) {
      for (const part of parts) {
        if (part.inlineData) {
          base64Image = part.inlineData.data;
          break;
        }
      }
    }

    if (base64Image) {
      res.status(200).json({ imageUrl: `data:image/png;base64,${base64Image}` });
    } else {
      generateMockVector(prompt, style, res);
    }
  } catch (error: any) {
    console.error('[GEMINI_IMAGE_ERROR] Failed after retries:', error);
    res.status(503).json({
      success: false,
      message: "The AI service is temporarily unavailable. Please try again in a few moments."
    });
  }
});

function generateMockVector(prompt: string, style: string, res: any) {
  const seed = prompt.length + (style || '').length;
  const colors = [
    ['#F97316', '#EF4444'],
    ['#3B82F6', '#10B981'],
    ['#8B5CF6', '#EC4899']
  ];
  const activeColor = colors[seed % colors.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="100%" height="100%">
    <rect width="100%" height="100%" fill="#111111"/>
    <defs>
      <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style="stop-color:${activeColor[0]};" />
        <stop offset="100%" style="stop-color:${activeColor[1]};" />
      </linearGradient>
    </defs>
    <circle cx="200" cy="200" r="140" stroke="url(#grad)" stroke-width="4" fill="none" stroke-dasharray="10 5"/>
    <polygon points="200,90 290,290 110,290" fill="none" stroke="url(#grad)" stroke-width="4"/>
    <circle cx="200" cy="210" r="40" fill="url(#grad)"/>
    <text x="200" y="370" font-family="monospace" font-size="14" fill="#FFFFFF" text-anchor="middle" letter-spacing="4">
      ${style?.toUpperCase() || 'STREETWEAR'} EMBLEM
    </text>
    <text x="200" y="200" font-family="sans-serif" font-size="16" font-weight="700" fill="#FFFFFF" text-anchor="middle">
      ${prompt.length > 20 ? prompt.substring(0, 18) + '...' : prompt}
    </text>
  </svg>`;

  const base64Svg = Buffer.from(svg).toString('base64');
  res.status(200).json({ imageUrl: `data:image/svg+xml;base64,${base64Svg}` });
}

// 10. CENTRALIZED EXTRAS AND PROD ERROR GAARDS
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Centralized Error Handler]:', err.stack || err);
  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    error: {
      message: err.message || 'An unexpected error occurred',
      status: statusCode,
      ...(process.env.NODE_ENV !== 'production' ? { stack: err.stack } : {})
    }
  });
});

// 11. BIND EXPRESS SERVER TO HOST & GRACEFUL SHUTDOWN
let serverListener: any = null;

async function startServer() {
  console.log("[RAILWAY_INIT] Running automatic database migrations on startup...");
  try {
    await migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle'), migrationsSchema: 'public' });
    console.log("[RAILWAY_INIT] Automatic migrations completed successfully.");
  } catch (err: any) {
    console.error("[RAILWAY_INIT_ERROR] Programmatic migration run failed or skipped:", err.message || err);
  }

  await seedDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      fs.readFile(indexPath, 'utf8', (err, html) => {
        if (err) return res.sendFile(indexPath);
        let modifiedHtml = html;
        res.setHeader('Content-Type', 'text/html');
        res.send(modifiedHtml);
      });
    });
  }

  serverListener = app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`PrintCraft Studio live on port ${PORT}`);
    console.log(`Bound to host 0.0.0.0 for Cloud container ingress`);
    console.log(`Environment: ${process.env.NODE_ENV || 'production'}`);
    console.log(`=========================================`);
  });
}

if (process.env.VERCEL !== '1') {
  startServer();
}

// Graceful Terminations signal listeners
const performGracefulShutdown = (signal: string) => {
  console.log(`[SHUTDOWN] Received ${signal}. Starting soft-close of active pool sockets...`);
  if (serverListener) {
    serverListener.close(() => {
      console.log('[SHUTDOWN] Active HTTP socket pools drained. Terminating process cleanly.');
      process.exit(0);
    });

    // Enforce hard-close after 10s timeout limit
    setTimeout(() => {
      console.error('[SHUTDOWN] Force terminating process after socket drain timeout.');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => performGracefulShutdown('SIGTERM'));
process.on('SIGINT', () => performGracefulShutdown('SIGINT'));
