    // firebase.js
    import { initializeApp } from "firebase/app";
    import { getFirestore } from "firebase/firestore";
    import { getStorage } from "firebase/storage";

    // Configuración de tu proyecto Firebase
    const firebaseConfig = {
    apiKey: "AIzaSyDkdPSBjFy8jkIFKW0Q1ZVfgoueHk_RTTU",
    authDomain: "la-gran-familia-9.firebaseapp.com",
    projectId: "la-gran-familia-9",
    storageBucket: "la-gran-familia-9.appspot.com", // ✅ Corregido para Storage
    messagingSenderId: "86140230985",
    appId: "1:86140230985:web:ac39e3209f673c7b238e98"
    };  

    // Inicializa Firebase
    const app = initializeApp(firebaseConfig);

    // Exporta Firestore y Storage para usar en tu app
    export const db = getFirestore(app);
    export const storage = getStorage(app);
