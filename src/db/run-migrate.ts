/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './index.ts';
import path from 'path';

console.log("[CLI_MIGRATE] Starting database migrations...");
migrate(db, { migrationsFolder: path.join(process.cwd(), 'drizzle'), migrationsSchema: 'public' })
  .then(() => {
    console.log("[CLI_MIGRATE] Migrations finished successfully. Exiting.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[CLI_MIGRATE_ERROR] Migrations failed:", err);
    process.exit(1);
  });
