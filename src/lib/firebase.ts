import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD4BloEBGuK4T945zOB-IJYH4WCcrtYr8c",
  authDomain: "nadeem-enerprises.firebaseapp.com",
  projectId: "nadeem-enerprises",
  storageBucket: "nadeem-enerprises.firebasestorage.app",
  messagingSenderId: "874724089534",
  appId: "1:874724089534:web:068aa53559ef4038ed48ef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
