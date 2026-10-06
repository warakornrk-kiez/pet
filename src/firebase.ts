// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCdtEKO4S8Zw8O1mMjbw3TzoB_xW7tpOJk",
  authDomain: "pet-register-8b8c2.firebaseapp.com",
  projectId: "pet-register-8b8c2",
  storageBucket: "pet-register-8b8c2.firebasestorage.app",
  messagingSenderId: "986614489046",
  appId: "1:986614489046:web:72b1f4c28015bb23540e77",
  measurementId: "G-16Q3QGWFJM"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Analytics conditionally for browser environments
export let analytics: any = null;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => {
    // Analytics not supported in current environment
  });
}

export default app;
