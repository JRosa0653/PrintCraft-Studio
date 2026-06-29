/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { seedDatabase } from './seed.ts';

console.log("[CLI_SEED] Starting database seeding...");
seedDatabase()
  .then(() => {
    console.log("[CLI_SEED] Seeding finished. Exiting.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[CLI_SEED_ERROR] Seeding failed:", err);
    process.exit(1);
  });
