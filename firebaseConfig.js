// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBiOkauVKMQwWIkX45aRmp_7nXgw1-ATwg",
  authDomain: "career-b924f.firebaseapp.com",
  projectId: "career-b924f",
 storageBucket:"career-b924f.firebasestorage.app"
,
  messagingSenderId: "74821139118",
  appId: "1:74821139118:web:5cb88dd813b3337ac24b3f",
  measurementId: "G-B84L6C2R55"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);