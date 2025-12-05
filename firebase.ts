import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  CollectionReference,
  DocumentData,
} from "firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth/react-native";
import {
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getStorage, ref, uploadBytes, getDownloadURL, uploadString } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDamw6OT5M8VbSN2XOR0ZQ2kORizd2-BbE",
  authDomain: "chatapp-5a295.firebaseapp.com",
  projectId: "chatapp-5a295",
  storageBucket: "chatapp-5a295.firebasestorage.app",
  messagingSenderId: "519390532996",
  appId: "1:519390532996:android:4d0914e14fcff3a6fe39d1",
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
const db = getFirestore(app);
const storage = getStorage(app);

export const messagesCollection = collection(db, "messages") as CollectionReference<DocumentData>;

export {
  auth,
  db,
  storage,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  signInAnonymously,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  signOut,
  ref,
  uploadBytes,
  uploadString,
  getDownloadURL,
};
