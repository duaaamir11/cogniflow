// ============================================================
// firebase-config.js
// Shared Firebase initialisation — imported by every page.
// Replace these values with your own from Firebase Console
// → Project Settings → Your Apps → SDK setup and configuration
// ============================================================

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAuth }       from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getFirestore }  from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

// Your real Firebase project credentials
const firebaseConfig = {
  apiKey:            "AIzaSyCqqwqP0fj9ahNykQzlBhGB7Tkt9rTU56g",
  authDomain:        "cogniflow-dashboard.firebaseapp.com",
  projectId:         "cogniflow-dashboard",
  storageBucket:     "cogniflow-dashboard.firebasestorage.app",
  messagingSenderId: "950206007793",
  appId:             "1:950206007793:web:bb94877fac3a8efde79c50"
};

// Initialise Firebase and export the services every page needs
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
