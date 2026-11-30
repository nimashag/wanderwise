// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCd-1fctZlWluW178PUtVMIME_QhNLPzjA",
  authDomain: "wanderwise-453ac.firebaseapp.com",
  projectId: "wanderwise-453ac",
  storageBucket: "wanderwise-453ac.firebasestorage.app",
  messagingSenderId: "332596098782",
  appId: "1:332596098782:web:cd31ec5e7b0613ad10744f",
  measurementId: "G-W1EZ105TB6"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
//const analytics = getAnalytics(app);