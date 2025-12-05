// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  "projectId": "studio-2489916673-37593",
  "appId": "1:192343153020:web:73e62ac8fa890ba28c6cf9",
  "apiKey": "AIzaSyBCvvZPE7uZ7H90G26sTIXoE8Xx15bOHJY",
  "authDomain": "studio-2489916673-37593.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "192343153020"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const auth = getAuth(app);

export { app, db, storage, auth };
