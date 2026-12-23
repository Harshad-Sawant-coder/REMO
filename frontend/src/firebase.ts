
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDSSinJjEqEkiU3tNjTJ435s3HsQLB1HsU",
  authDomain: "remo-d2351.firebaseapp.com",
  projectId: "remo-d2351",
  storageBucket: "remo-d2351.firebasestorage.app",
  messagingSenderId: "616486751488",
  appId: "1:616486751488:web:b275191007b6b11ba977e5",
  measurementId: "G-NWX4R0XLJX"
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;
