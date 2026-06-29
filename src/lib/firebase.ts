/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();

// Standard google pop-up authentication handler
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleAuthProvider);
    return result.user;
  } catch (error: any) {
    const code = error?.code;
    const message = error?.message;

    if (code === 'auth/popup-closed-by-user') {
      console.warn("Google Sign-In popup was closed by the user.");
      return null;
    }

    if (code === 'auth/unauthorized-domain') {
      const currentDomain = window.location.hostname;
      const instruction = `[FIREBASE_AUTH_ERROR] The domain "${currentDomain}" is not authorized in your Firebase Project Console. Please go to: Firebase Console > Authentication > Settings > Authorized Domains, and add "${currentDomain}".`;
      console.error(instruction, error);
      throw new Error(`This domain (${currentDomain}) is not authorized for Google Login in Firebase Auth. Please add it to your Firebase authorized domains list.`, { cause: error });
    }

    if (code === 'auth/operation-not-allowed') {
      const instruction = `[FIREBASE_AUTH_ERROR] Google Sign-In is not enabled in your Firebase Project Console. Please go to: Firebase Console > Authentication > Sign-in method, and enable Google.`;
      console.error(instruction, error);
      throw new Error("Google Sign-In is not enabled as a provider in your Firebase console.", { cause: error });
    }

    if (code === 'auth/popup-blocked') {
      console.warn("Google Sign-In popup was blocked by the browser.");
      throw new Error("The Sign-In popup was blocked by your browser. Please allow popups for this site.", { cause: error });
    }

    console.error("Unhandled error signing in with Google:", code, message, error);
    throw new Error(message || "An unexpected error occurred during Google Sign-In.", { cause: error });
  }
};

// Sign out handler
export const logoutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};
