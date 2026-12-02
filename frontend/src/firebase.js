import { initializeApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

// Loaded lazily (dynamic import) so a missing Firebase config can never break the rest of the app.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export async function signInWithGoogle() {
  if (!firebaseConfig.apiKey) {
    throw new Error('Google sign-in is not configured: set VITE_FIREBASE_API_KEY in client/.env');
  }
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const result = await signInWithPopup(getAuth(app), new GoogleAuthProvider());
  return result.user.getIdToken();
}
