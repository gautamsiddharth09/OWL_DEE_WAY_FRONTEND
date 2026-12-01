import { firebaseConfig, isFirebaseWebConfigured } from './firebaseConfig';

const APP_NAME = 'owl-dee-way-fcm';

export const isFcmBrowserSupported = async () => {
  if (!('serviceWorker' in navigator) || !('Notification' in window) || !window.isSecureContext) return false;
  const { isSupported } = await import('firebase/messaging');
  return isSupported();
};

export const getMessagingClient = async () => {
  if (!isFirebaseWebConfigured()) throw new Error('Firebase web configuration is incomplete.');
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    throw new Error('Push notifications require HTTPS (localhost is supported for development).');
  }

  const [appSdk, messagingSdk] = await Promise.all([
    import('firebase/app'),
    import('firebase/messaging'),
  ]);
  if (!(await messagingSdk.isSupported())) {
    throw new Error('Firebase messaging is not supported by this browser.');
  }
  const app = appSdk.getApps().find((item) => item.name === APP_NAME)
    || appSdk.initializeApp(firebaseConfig, APP_NAME);
  return { messaging: messagingSdk.getMessaging(app), sdk: messagingSdk };
};
