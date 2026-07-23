// Firebase config for anniversary push notifications.
// Public/safe to commit — these identify the project, they are not secrets.
// Fill in after creating the Firebase project (console.firebase.google.com):
//   Project settings → General → Your apps → Web app → SDK setup and configuration
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDnorgCjyHLB0UH9p8-fhCV_mb23GQE5Yc",
  authDomain: "westsus-portal.firebaseapp.com",
  projectId: "westsus-portal",
  storageBucket: "westsus-portal.firebasestorage.app",
  messagingSenderId: "596399040266",
  appId: "1:596399040266:web:921500e44c858f1ed3fcf3",
};

// Project settings → Cloud Messaging → Web configuration → Web Push certificates → Generate key pair
const FIREBASE_VAPID_KEY = "BMSQfdfQVueUUKb8SPADjTGWIze7-sAR4VLj5Pi7jMlp6PU6CUl9dMNPUIz4rUaCWpWaWzVScNa5F3nNlxX8e0s";
