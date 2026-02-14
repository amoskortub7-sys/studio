
// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBCvvZPE7uZ7H90G26sTIXoE8Xx15bOHJY",
  authDomain: "studio-2489916673-37593.firebaseapp.com",
  projectId: "studio-2489916673-37593",
  storageBucket: "studio-2489916673-37593.firebasestorage.app",
  messagingSenderId: "192343153020",
  appId: "1:192343153020:web:02a4375a4450e3de8c6cf9"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
