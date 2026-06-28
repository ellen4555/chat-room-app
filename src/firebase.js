import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDSDhD8uosTEI82QIKHEk75LvcyHCF48xQ",
  authDomain: "chat-room-app-94862.firebaseapp.com",
  projectId: "chat-room-app-94862",
  storageBucket: "chat-room-app-94862.firebasestorage.app",
  messagingSenderId: "494418211901",
  appId: "1:494418211901:web:92e2634615b8217beda654"
};
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);