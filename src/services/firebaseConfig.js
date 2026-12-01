export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID,
};

export const vapidPublicKey = import.meta.env.VITE_FIREBASE_VAPID_KEY;

export const isFirebaseWebConfigured = () =>
  Boolean(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.messagingSenderId &&
    firebaseConfig.appId &&
    vapidPublicKey
  );

export const getSharedServiceWorkerUrl = () => {
  const url = new URL('/sw.js', window.location.origin);
  if (isFirebaseWebConfigured()) {
    url.searchParams.set('firebaseConfig', JSON.stringify(firebaseConfig));
  }
  return `${url.pathname}${url.search}`;
};
