/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db } from './index.ts';
import { products, reviews, users } from './schema.ts';
import { PRODUCTS, REVIEWS } from '../data.ts';
import { eq } from 'drizzle-orm';

export async function seedDatabase() {
  try {
    console.log("[SEED] Checking if database requires seeding...");

    // Check if products exist
    const existingProducts = await db.select().from(products).limit(1);
    if (existingProducts.length === 0) {
      console.log("[SEED] Inserting initial products into PostgreSQL...");
      for (const prod of PRODUCTS) {
        await db.insert(products).values({
          id: prod.id,
          name: prod.name,
          description: prod.description,
          category: prod.category,
          price: prod.price,
          rating: prod.rating || 5.0,
          reviewsCount: prod.reviewsCount || 0,
          images: prod.images,
          colors: prod.colors,
          sizes: prod.sizes,
          material: prod.material,
          isBestSeller: prod.isBestSeller || false,
          isNewArrival: prod.isNewArrival || false,
        });
      }
      console.log("[SEED] Products seeded successfully.");
    } else {
      console.log("[SEED] Products table already populated. Skipping product seed.");
    }

    // Check if reviews exist
    const existingReviews = await db.select().from(reviews).limit(1);
    if (existingReviews.length === 0) {
      console.log("[SEED] Inserting initial reviews into PostgreSQL...");
      // Link seed reviews to the first product "prod-1"
      for (const rev of REVIEWS) {
        await db.insert(reviews).values({
          id: rev.id,
          productId: "prod-1",
          userName: rev.userName,
          rating: rev.rating,
          comment: rev.comment,
          date: rev.date,
          verified: rev.verified ?? true,
          avatar: rev.avatar || null,
          helpfulVotes: rev.helpfulVotes || 0,
        });
      }
      console.log("[SEED] Reviews seeded successfully.");
    } else {
      console.log("[SEED] Reviews table already populated. Skipping review seed.");
    }

    // Check if default admin exists
    const defaultAdminUid = "admin-uid-default";
    const existingAdmin = await db.select().from(users).where(eq(users.uid, defaultAdminUid)).limit(1);
    if (existingAdmin.length === 0) {
      console.log("[SEED] Inserting default Admin account...");
      await db.insert(users).values({
        uid: defaultAdminUid,
        email: "admin@printcraft.com",
        displayName: "PrintCraft Admin",
        isAdmin: true,
      });
      console.log("[SEED] Admin account seeded.");
    }

    console.log("[SEED] Seeding check complete.");
  } catch (error) {
    console.error("[SEED_ERROR] Error seeding PostgreSQL database:", error);
  }
}
