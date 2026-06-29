/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from './index.ts';
import { 
  products, 
  users, 
  savedDesigns, 
  orders, 
  orderItems, 
  wishlist, 
  reviews, 
  contactMessages,
  cartItems
} from './schema.ts';
import { eq, and, desc, or, ilike, isNull } from 'drizzle-orm';

// --- PRODUCTS QUERIES ---

export async function getAllProducts() {
  try {
    const result = await db.select().from(products);
    return result;
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to fetch products:", error);
    throw new Error("Failed to load products. Please try again later.", { cause: error });
  }
}

export async function getProductById(id: string) {
  try {
    const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to fetch product ${id}:`, error);
    throw new Error("Failed to load product details.", { cause: error });
  }
}

export async function createProduct(prod: any) {
  try {
    const result = await db.insert(products).values({
      id: prod.id || `prod-${Date.now()}`,
      name: prod.name,
      description: prod.description,
      category: prod.category,
      price: prod.price,
      rating: prod.rating || 5.0,
      reviewsCount: prod.reviewsCount || 0,
      images: prod.images || [],
      colors: prod.colors || [],
      sizes: prod.sizes || [],
      material: prod.material || '',
      isBestSeller: prod.isBestSeller || false,
      isNewArrival: prod.isNewArrival || false,
    }).returning();
    return result[0];
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to create product:", error);
    throw new Error("Failed to create new product record.", { cause: error });
  }
}

export async function updateProduct(id: string, updates: any) {
  try {
    const result = await db.update(products)
      .set(updates)
      .where(eq(products.id, id))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to update product ${id}:`, error);
    throw new Error("Failed to update product details.", { cause: error });
  }
}

export async function deleteProduct(id: string) {
  try {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to delete product ${id}:`, error);
    throw new Error("Failed to remove product from database.", { cause: error });
  }
}

// --- REVIEWS QUERIES ---

export async function getProductReviews(productId: string) {
  try {
    const result = await db.select().from(reviews)
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));
    return result;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to load reviews for ${productId}:`, error);
    throw new Error("Failed to load product reviews.", { cause: error });
  }
}

export async function createReview(rev: {
  productId: string;
  userName: string;
  rating: number;
  comment: string;
  verified?: boolean;
  avatar?: string;
}) {
  try {
    const reviewId = `rev-${Date.now()}`;
    const result = await db.insert(reviews).values({
      id: reviewId,
      productId: rev.productId,
      userName: rev.userName,
      rating: rev.rating,
      comment: rev.comment,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      verified: rev.verified !== undefined ? rev.verified : true,
      avatar: rev.avatar || null,
      helpfulVotes: 0,
    }).returning();

    // Increment review count and average rating on the product
    const productRecord = await getProductById(rev.productId);
    if (productRecord) {
      const currentCount = productRecord.reviewsCount;
      const currentRating = productRecord.rating;
      const newCount = currentCount + 1;
      const newRating = Number(((currentRating * currentCount + rev.rating) / newCount).toFixed(1));
      
      await db.update(products)
        .set({ reviewsCount: newCount, rating: newRating })
        .where(eq(products.id, rev.productId));
    }

    return result[0];
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to create product review:", error);
    throw new Error("Failed to post your review.", { cause: error });
  }
}

// --- SAVED DESIGNS QUERIES ---

export async function getUserSavedDesigns(userId: string) {
  try {
    const result = await db.select().from(savedDesigns)
      .where(eq(savedDesigns.userId, userId))
      .orderBy(desc(savedDesigns.createdAt));
    return result;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to fetch saved designs for user ${userId}:`, error);
    throw new Error("Failed to load saved designs.", { cause: error });
  }
}

export async function getSavedDesignById(id: string) {
  try {
    const result = await db.select().from(savedDesigns).where(eq(savedDesigns.id, id)).limit(1);
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to fetch saved design ${id}:`, error);
    throw new Error("Failed to locate custom design.", { cause: error });
  }
}

export async function createSavedDesign(design: {
  id: string;
  userId: string | null;
  name: string;
  garmentType: string;
  color: string;
  size: string;
  printAreas: any;
  texts: any[];
  images: any[];
  price: number;
}) {
  try {
    const result = await db.insert(savedDesigns).values({
      id: design.id,
      userId: design.userId,
      name: design.name,
      garmentType: design.garmentType,
      color: design.color,
      size: design.size,
      printAreas: design.printAreas,
      texts: design.texts,
      images: design.images,
      price: design.price,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    }).returning();
    return result[0];
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to store saved design:", error);
    throw new Error("Failed to save custom canvas design.", { cause: error });
  }
}

export async function deleteSavedDesign(id: string, userId: string) {
  try {
    const result = await db.delete(savedDesigns)
      .where(and(eq(savedDesigns.id, id), eq(savedDesigns.userId, userId)))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to delete saved design ${id} for user ${userId}:`, error);
    throw new Error("Failed to delete the saved design.", { cause: error });
  }
}

// --- WISHLIST QUERIES ---

export async function getUserWishlist(userId: string) {
  try {
    // Get product entries via direct join or query
    const results = await db.select({
      id: wishlist.id,
      productId: wishlist.productId,
      product: products
    })
    .from(wishlist)
    .innerJoin(products, eq(wishlist.productId, products.id))
    .where(eq(wishlist.userId, userId));
    
    return results.map(r => r.product);
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to load wishlist for user ${userId}:`, error);
    throw new Error("Failed to load your wishlist.", { cause: error });
  }
}

export async function toggleWishlistItem(userId: string, productId: string) {
  try {
    const existing = await db.select()
      .from(wishlist)
      .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(wishlist)
        .where(and(eq(wishlist.userId, userId), eq(wishlist.productId, productId)));
      return { active: false };
    } else {
      await db.insert(wishlist).values({
        userId,
        productId
      });
      return { active: true };
    }
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Wishlist toggle failed (User: ${userId}, Prod: ${productId}):`, error);
    throw new Error("Failed to update wishlist item.", { cause: error });
  }
}

// --- ORDERS QUERIES ---

export async function getUserOrders(userId: string) {
  try {
    const results = await db.select().from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.createdAt));

    const enrichedOrders = [];
    for (const order of results) {
      const items = await db.select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));
      
      const enrichedItems = [];
      for (const item of items) {
        let prod = null;
        if (item.productId) {
          prod = await getProductById(item.productId);
        }
        let customDesignObj = null;
        if (item.customDesignId) {
          customDesignObj = await getSavedDesignById(item.customDesignId);
        }

        enrichedItems.push({
          id: String(item.id),
          product: prod || undefined,
          customDesign: customDesignObj || undefined,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
          printingMethod: item.printingMethod,
          specialInstructions: item.specialInstructions || undefined
        });
      }

      enrichedOrders.push({
        ...order,
        items: enrichedItems
      });
    }

    return enrichedOrders;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to fetch user ${userId} orders:`, error);
    throw new Error("Failed to load your order history.", { cause: error });
  }
}

export async function getAllOrders() {
  try {
    const results = await db.select().from(orders).orderBy(desc(orders.createdAt));
    const enrichedOrders = [];

    for (const order of results) {
      const items = await db.select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      const enrichedItems = [];
      for (const item of items) {
        let prod = null;
        if (item.productId) {
          prod = await getProductById(item.productId);
        }
        let customDesignObj = null;
        if (item.customDesignId) {
          customDesignObj = await getSavedDesignById(item.customDesignId);
        }

        enrichedItems.push({
          id: String(item.id),
          product: prod || undefined,
          customDesign: customDesignObj || undefined,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
          price: item.price,
          printingMethod: item.printingMethod,
          specialInstructions: item.specialInstructions || undefined
        });
      }

      enrichedOrders.push({
        ...order,
        items: enrichedItems
      });
    }

    return enrichedOrders;
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to load all orders:", error);
    throw new Error("Failed to load store orders list.", { cause: error });
  }
}

export async function createOrder(orderData: {
  id?: string;
  userId: string | null;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
  items: any[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: string;
  status?: string;
}) {
  try {
    const orderId = orderData.id || `order-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Create SavedDesigns for any custom designs that are in-memory
    const preparedItems = [];
    for (const item of orderData.items) {
      let customDesignId: string | null = null;
      
      if (item.customDesign) {
        customDesignId = item.customDesign.id;
        // Check if design already exists in DB
        const designExists = await getSavedDesignById(customDesignId);
        if (!designExists) {
          await createSavedDesign({
            id: customDesignId,
            userId: orderData.userId,
            name: item.customDesign.name,
            garmentType: item.customDesign.garmentType,
            color: item.customDesign.color,
            size: item.customDesign.size,
            printAreas: item.customDesign.printAreas,
            texts: item.customDesign.texts,
            images: item.customDesign.images,
            price: item.customDesign.price,
          });
        }
      }

      preparedItems.push({
        productId: item.product?.id || null,
        customDesignId: customDesignId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
        printingMethod: item.printingMethod || 'DTG',
        specialInstructions: item.specialInstructions || null,
      });
    }

    // Insert order header
    const result = await db.insert(orders).values({
      id: orderId,
      userId: orderData.userId,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      customerName: orderData.customerName,
      email: orderData.email,
      phone: orderData.phone,
      address: orderData.address,
      city: orderData.city,
      zipCode: orderData.zipCode,
      country: orderData.country,
      subtotal: orderData.subtotal,
      tax: orderData.tax,
      shipping: orderData.shipping,
      discount: orderData.discount,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod,
      status: orderData.status || 'Paid',
    }).returning();

    // Insert order items
    for (const item of preparedItems) {
      await db.insert(orderItems).values({
        orderId: orderId,
        productId: item.productId,
        customDesignId: item.customDesignId,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        price: item.price,
        printingMethod: item.printingMethod,
        specialInstructions: item.specialInstructions,
      });
    }

    return { id: orderId, status: 'success' };
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Order creation failed:", error);
    throw new Error("Failed to process your checkout order.", { cause: error });
  }
}

export async function updateOrderStatus(orderId: string, status: string, trackingNumber?: string) {
  try {
    const result = await db.update(orders)
      .set({ status, trackingNumber: trackingNumber || null })
      .where(eq(orders.id, orderId))
      .returning();
    return result[0] || null;
  } catch (error) {
    console.error(`[DB_QUERY_ERROR] Failed to update order status ${orderId}:`, error);
    throw new Error("Failed to update status on the order.", { cause: error });
  }
}

// --- USER MANAGEMENT QUERIES ---

export async function getAllUsers() {
  try {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to retrieve user profiles:", error);
    throw new Error("Failed to load user list.", { cause: error });
  }
}

// --- CONTACT MESSAGES ---

export async function saveContactMessage(msg: {
  name: string;
  email: string;
  message: string;
}) {
  try {
    const result = await db.insert(contactMessages).values({
      name: msg.name,
      email: msg.email,
      message: msg.message,
    }).returning();
    return result[0];
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to save contact message:", error);
    throw new Error("Failed to send contact message.", { cause: error });
  }
}

// --- PERSISTENT CART QUERIES ---

export async function getCartItems(userId: string | null, sessionId: string | null) {
  try {
    let conditions;
    if (userId) {
      conditions = eq(cartItems.userId, userId);
    } else if (sessionId) {
      conditions = and(eq(cartItems.sessionId, sessionId), isNull(cartItems.userId));
    } else {
      return [];
    }

    const rawItems = await db.select().from(cartItems).where(conditions).orderBy(desc(cartItems.createdAt));
    
    // For each raw item, fetch product and custom design if present
    const items: any[] = [];
    for (const raw of rawItems) {
      let productObj = null;
      let customDesignObj = null;

      if (raw.productId) {
        productObj = await getProductById(raw.productId);
      }
      if (raw.customDesignId) {
        customDesignObj = await getSavedDesignById(raw.customDesignId);
      }

      items.push({
        id: raw.id,
        product: productObj || undefined,
        customDesign: customDesignObj || undefined,
        color: raw.color,
        size: raw.size,
        quantity: raw.quantity,
        price: raw.price,
        printingMethod: raw.printingMethod,
        specialInstructions: raw.specialInstructions || undefined,
      });
    }
    return items;
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to fetch cart items:", error);
    throw new Error("Failed to load cart items.", { cause: error });
  }
}

export async function mergeSessionCart(sessionId: string, userId: string) {
  try {
    const anonItems = await db.select().from(cartItems)
      .where(and(eq(cartItems.sessionId, sessionId), isNull(cartItems.userId)));
    
    for (const anon of anonItems) {
      const userExisting = await db.select().from(cartItems)
        .where(and(eq(cartItems.userId, userId), eq(cartItems.id, anon.id)))
        .limit(1);
      
      if (userExisting.length > 0) {
        await db.update(cartItems)
          .set({ quantity: userExisting[0].quantity + anon.quantity })
          .where(eq(cartItems.id, userExisting[0].id));
        
        await db.delete(cartItems).where(eq(cartItems.id, anon.id));
      } else {
        await db.update(cartItems)
          .set({ userId: userId })
          .where(eq(cartItems.id, anon.id));
      }
    }
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to merge session cart:", error);
  }
}

export async function saveCartItem(item: any, userId: string | null, sessionId: string | null) {
  try {
    const existing = await db.select().from(cartItems).where(eq(cartItems.id, item.id)).limit(1);
    
    const val = {
      id: item.id,
      userId: userId || null,
      sessionId: sessionId || null,
      productId: item.product?.id || null,
      customDesignId: item.customDesign?.id || null,
      color: item.color,
      size: item.size,
      quantity: item.quantity,
      price: item.price,
      printingMethod: item.printingMethod,
      specialInstructions: item.specialInstructions || null,
    };

    if (existing.length > 0) {
      const result = await db.update(cartItems)
        .set(val)
        .where(eq(cartItems.id, item.id))
        .returning();
      return result[0];
    } else {
      const result = await db.insert(cartItems)
        .values(val)
        .returning();
      return result[0];
    }
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to save cart item:", error);
    throw new Error("Failed to save cart item.", { cause: error });
  }
}

export async function deleteCartItem(id: string) {
  try {
    await db.delete(cartItems).where(eq(cartItems.id, id));
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to delete cart item:", error);
    throw new Error("Failed to delete cart item.", { cause: error });
  }
}

export async function clearCart(userId: string | null, sessionId: string | null) {
  try {
    let conditions;
    if (userId) {
      conditions = eq(cartItems.userId, userId);
    } else if (sessionId) {
      conditions = and(eq(cartItems.sessionId, sessionId), isNull(cartItems.userId));
    } else {
      return;
    }
    await db.delete(cartItems).where(conditions);
  } catch (error) {
    console.error("[DB_QUERY_ERROR] Failed to clear cart:", error);
    throw new Error("Failed to clear cart.", { cause: error });
  }
}
