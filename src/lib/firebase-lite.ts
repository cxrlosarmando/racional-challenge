import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore/lite";

const firebaseConfig = {
  apiKey: "AIzaSyArGiRgGd2MfE65_9sjE2QX49gt1sP0GmA",
  authDomain: "racional-exam.firebaseapp.com",
  projectId: "racional-exam",
  storageBucket: "racional-exam.appspot.com",
  messagingSenderId: "669314004725",
  appId: "1:669314004725:web:48bd14a97d7db43c91f7bc",
};

// Named "lite" to avoid conflict with the realtime firebase/firestore instance
const app =
  getApps().find((a) => a.name === "lite") ??
  initializeApp(firebaseConfig, "lite");

export const dbLite = getFirestore(app);
