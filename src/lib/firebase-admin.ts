/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const apps = getApps();
const app = apps.length === 0
  ? initializeApp({ projectId: firebaseConfig.projectId })
  : apps[0];

export const adminAuth = getAuth(app);
export default app;
