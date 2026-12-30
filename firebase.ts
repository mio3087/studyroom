import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Public client config. Data is protected by Firestore Security Rules,
// not by hiding these values.
const firebaseConfig = {
  apiKey: "AIzaSyDfwp44CL4zvCKz-BS0FjUb5Muts3lHSQ4",
  authDomain: "global-study-room.firebaseapp.com",
  projectId: "global-study-room",
  storageBucket: "global-study-room.firebasestorage.app",
  messagingSenderId: "628004113840",
  appId: "1:628004113840:web:a648debf0f7f9bc40b5a75",
  measurementId: "G-0NRCNBGTN4",
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
