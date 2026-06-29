/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    uid: string;
    email: string;
    name?: string;
    picture?: string;
    isAdmin: boolean;
  };
}

// Helper to register or sync user in PostgreSQL
export async function syncUserToDatabase(uid: string, email: string, displayName?: string, photoUrl?: string) {
  try {
    // Check if user exists first to respect existing properties like custom isAdmin roles
    const existing = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
    
    if (existing.length > 0) {
      // Keep profile synced but preserve isAdmin
      const result = await db.update(users)
        .set({
          email,
          displayName: displayName || existing[0].displayName,
          photoUrl: photoUrl || existing[0].photoUrl,
        })
        .where(eq(users.uid, uid))
        .returning();
      return result[0];
    } else {
      // Create new user. Check if this is the seeded admin email or first user to grant admin
      const isSeededAdmin = email === "admin@printcraft.com" || email === "JRosa0653@gmail.com";
      const result = await db.insert(users)
        .values({
          uid,
          email,
          displayName: displayName || null,
          photoUrl: photoUrl || null,
          isAdmin: isSeededAdmin,
        })
        .returning();
      return result[0];
    }
  } catch (error) {
    console.error("[SYNC_USER_ERROR] Error syncing user with PostgreSQL:", error);
    // Return a dummy object if DB fails so auth isn't blocked
    return { uid, email, displayName, photoUrl, isAdmin: false };
  }
}

// 1. REQUIRE AUTHENTICATION MIDDLEWARE
export const requireAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // Check if custom secure admin cookie exists first
  const adminCookie = (req as any).cookies?.admin_session;
  if (adminCookie) {
    try {
      const decoded = jwt.verify(adminCookie, process.env.JWT_SECRET || 'fallback-jwt-secret-key-12345') as any;
      if (decoded && decoded.role === 'admin') {
        req.user = {
          uid: 'custom-admin',
          email: `${decoded.username}@printcraft.com`,
          name: 'System Administrator',
          picture: undefined,
          isAdmin: true
        };
        return next();
      }
    } catch (err: any) {
      console.warn('[AUTH_ERROR] Invalid admin session cookie:', err.message || err);
      // Fall through to Firebase token validation
    }
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing or invalid authorization token' });
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    if (!decodedToken.uid || !decodedToken.email) {
      return res.status(401).json({ error: 'Unauthorized: Token payload is incomplete' });
    }

    // Sync profile with PostgreSQL
    const dbUser = await syncUserToDatabase(
      decodedToken.uid,
      decodedToken.email,
      decodedToken.name || '',
      decodedToken.picture || ''
    );

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
      picture: decodedToken.picture,
      isAdmin: dbUser ? dbUser.isAdmin : false
    };

    next();
  } catch (error: any) {
    console.error('[AUTH_ERROR] Error verifying Firebase ID token:', error.message || error);
    return res.status(401).json({ error: 'Unauthorized: Invalid token session' });
  }
};

// 2. OPTIONAL AUTHENTICATION MIDDLEWARE
export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // Check if custom secure admin cookie exists first
  const adminCookie = (req as any).cookies?.admin_session;
  if (adminCookie) {
    try {
      const decoded = jwt.verify(adminCookie, process.env.JWT_SECRET || 'fallback-jwt-secret-key-12345') as any;
      if (decoded && decoded.role === 'admin') {
        req.user = {
          uid: 'custom-admin',
          email: `${decoded.username}@printcraft.com`,
          name: 'System Administrator',
          picture: undefined,
          isAdmin: true
        };
        return next();
      }
    } catch (err) {
      // Ignore and fallback to Firebase Auth
    }
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await adminAuth.verifyIdToken(token);
    
    if (decodedToken.uid && decodedToken.email) {
      const dbUser = await syncUserToDatabase(
        decodedToken.uid,
        decodedToken.email,
        decodedToken.name || '',
        decodedToken.picture || ''
      );

      req.user = {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name,
        picture: decodedToken.picture,
        isAdmin: dbUser ? dbUser.isAdmin : false
      };
    }
  } catch (error) {
    // Ignore error for optional authentication to let guest users flow through
    console.log('[AUTH_OPTIONAL] Guest user token validation failed or skipped.');
  }
  
  next();
};


// 3. REQUIRE ADMIN ROLE MIDDLEWARE
export const requireAdmin = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // First ensure requireAuth has run
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized: Authentication required' });
  }

  if (!req.user.isAdmin) {
    return res.status(403).json({ error: 'Forbidden: Admin access only' });
  }

  next();
};
