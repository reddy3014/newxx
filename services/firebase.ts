import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBrqRPdNFDWT_qtUyBSfwU3EunskuB-8P0",
  authDomain: "eduspend-2bbfa.firebaseapp.com",
  projectId: "eduspend-2bbfa",
  storageBucket: "eduspend-2bbfa.firebasestorage.app",
  messagingSenderId: "540247873998",
  appId: "1:540247873998:web:9e5794952e3dc30ce2339f",
  measurementId: "G-GSW44YQFM3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();