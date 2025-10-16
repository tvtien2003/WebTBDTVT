// src/firebase.ts
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Cấu hình Firebase mới
const firebaseConfig = {
  apiKey: "AIzaSyDoXPCrdoy5w2zERe6GxrghkO5Frb2ZN8M",
  authDomain: "dataproducts-cdda3.firebaseapp.com",
  projectId: "dataproducts-cdda3",
  storageBucket: "dataproducts-cdda3.firebasestorage.app",
  messagingSenderId: "623243060859",
  appId: "1:623243060859:web:5846d6caeac5c2e89664de",
  measurementId: "G-SNJSSJXG2P"
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);

// Khởi tạo các service
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = getAnalytics(app);

export default app;
