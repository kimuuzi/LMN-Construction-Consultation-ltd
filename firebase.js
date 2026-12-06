
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDILoyxh062bjAapvR41EwX_ok8JoiHAsk",
  authDomain: "lmn-construction-portfolio.firebaseapp.com",
  projectId: "lmn-construction-portfolio",
  storageBucket: "lmn-construction-portfolio.firebasestorage.app",
  messagingSenderId: "147086418770",
  appId: "1:147086418770:web:fa9651f34e9df8588f108b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
