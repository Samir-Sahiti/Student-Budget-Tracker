import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyATgfyztAEHL8G76pzW6MH0EcZl7NYAV4U",
  authDomain: "student-budget-tracker-298ff.firebaseapp.com",
  projectId: "student-budget-tracker-298ff",
  storageBucket: "student-budget-tracker-298ff.firebasestorage.app",
  messagingSenderId: "910069952768",
  appId: "1:910069952768:web:828f76b88cc0b2830d43e5",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);