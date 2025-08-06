
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth"; // Import Firebase Authentication
import { getFirestore, collection } from "firebase/firestore"; // Import Firestore (if you plan to use it)
import { getAnalytics } from "firebase/analytics"; // Optional, only needed if you're using Firebase Analytics


const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
}

export default firebaseConfig;



// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
// export const googleProvider = new GoogleAuthProvider();

// Initialize Firestore (optional, only if you're using Firestore)
const db = getFirestore(app);

// const googleProvider = new GoogleAuthProvider();

// Export auth and db so you can use them in your components
export { auth, db };




