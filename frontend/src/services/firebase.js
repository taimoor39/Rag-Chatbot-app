import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDC6a5ldb2DLby90Eb-B38byX1Ui7olYfY',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'chatbot-1122-8efdd.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'chatbot-1122-8efdd',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'chatbot-1122-8efdd.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '233379790495',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:233379790495:web:185bd359eca8868167ecaa',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-L0YEG0PRXY',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const loginWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
export { onAuthStateChanged };
