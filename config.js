// config.js — A.S FF TopUp কনফিগারেশন (নতুন কী/টোকেন পেলে শুধু এই ফাইল বদলাবে)
const APP_CONFIG = {
  // 1. JSONBin
  JSONBIN_BIN_ID: "6b2d230220bef432c74359ca",
  JSONBIN_API_KEY: "$2a$10$Kt6/QPdDPS8a0/3nR8VXpe6RZtJmPToWvAC7Hz5JelA3L4XSzpiue",

  // 2. Admin Access
  ADMIN_EMAIL: "mdassadikislambd123@gmail.com",
  ADMIN_PASSWORD: "/like bd 6817246793",

  // 3. Telegram Bots
  TELEGRAM_BOT_TOKEN: "9120055505:AAGyHogKJiRLQoOlHGiQSzdCGEStXDWLPIc",
  TELEGRAM_CHAT_ID: "7283303333",
  VERIFICATION_BOT_TOKEN: "9071888979:AAE4nSUZQy1-NY1S1eY59XEMmnNrtsWj3rUxPxkicS",
  VERIFICATION_CHANNEL: "@asfftopup",

  // 4. Branding & Payment Defaults
  LOGO_URL: "https://i.postimg.cc/pTzSZY5j/image-35a7e2c0.jpg",
  DEFAULT_BKASH: "01820313593",
  DEFAULT_ROCKET: "01820313593",
  DEFAULT_NOTICE: "মা-বাবার অনুমতি ছাড়া টপ-আপ করবেন না। ৩০ সেকেন্ডে অটো ডেলিভারি ও Telegram HelpLine চালু আছে।",

  // 5. Local Storage Keys
  SESSION_KEY: "as_ff_topup_session_v16",
  LOCAL_BACKUP_KEY: "as_ff_topup_backup_v16"
};

// 6. Firebase Config (optional / rules আলাদাভাবে সেট করবে)
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyCE-FEVFOaGRaDHSk-Wz9v5q3D5Ma6weFA",
  authDomain: "as-ff-topup.firebaseapp.com",
  projectId: "as-ff-topup",
  storageBucket: "as-ff-topup.firebasestorage.app",
  messagingSenderId: "22387329816",
  appId: "1:22387329816:web:0a61675d74cade0d7fac6d"
};
