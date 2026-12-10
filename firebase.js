// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import {
  initializeAuth,
  getReactNativePersistence,
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA9Cu3D8AfCEcJOzS_PkA88eln23Q-OqZw",
  authDomain: "floorplannerapp.firebaseapp.com",
  projectId: "floorplannerapp",
  storageBucket: "floorplannerapp.firebasestorage.app",
  messagingSenderId: "46875612734",
  appId: "1:46875612734:web:e4bf1f7931ecc9e98b236f",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});
