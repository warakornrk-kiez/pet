// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { initializeFirestore } from "firebase/firestore";
import { getAuth, signInAnonymously } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC5mJgJoO7mzc9h8uqvE4o7p6tILKN-tOE",
  authDomain: "pet2regis.firebaseapp.com",
  projectId: "pet2regis",
  storageBucket: "pet2regis.firebasestorage.app",
  messagingSenderId: "190872321435",
  appId: "1:190872321435:web:87838a85d6378cd574b53e",
  measurementId: "G-WXLYXFTT25"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore with auto-detect long polling to prevent hanging
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});

// Initialize Auth and attempt anonymous sign-in if enabled in console
export const auth = getAuth(app);
if (typeof window !== "undefined") {
  signInAnonymously(auth).catch((err) => {
    // If anonymous auth is not yet enabled in Firebase Console, continue without blocking
    console.info("Firebase Auth notice:", err?.message || err);
  });
}

// Initialize Analytics conditionally for browser environments
export let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {});
}

export default app;
