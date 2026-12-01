import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { getSharedServiceWorkerUrl, isFirebaseWebConfigured, vapidPublicKey } from '../services/firebaseConfig';
import { getMessagingClient, isFcmBrowserSupported } from '../services/firebaseMessaging';

const AdminFcmContext = createContext(null);

const deviceType = () => (/android/i.test(navigator.userAgent) ? 'android_chrome' : 'web');

export const AdminFcmProvider = ({ children }) => {
  const [permission, setPermission] = useState(() => window.Notification?.permission || 'unsupported');
  const [supported, setSupported] = useState(false);
  const [configured, setConfigured] = useState(isFirebaseWebConfigured());
  const [registered, setRegistered] = useState(false);
  const [deviceCount, setDeviceCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const messagingRef = useRef(null);
  const messagingSdkRef = useRef(null);
  const currentFidRef = useRef(null);
  const registrationWaiter = useRef(null);
  const removalPromises = useRef(new Map());

  const removeDeviceOnServer = useCallback((fcmToken) => {
    if (!fcmToken) return Promise.resolve();
    const existing = removalPromises.current.get(fcmToken);
    if (existing) return existing;
    const removal = api.delete('/admin/fcm/devices', { data: { fcmToken } })
      .then(() => {
        if (currentFidRef.current === fcmToken) {
          currentFidRef.current = null;
          setRegistered(false);
          window.__odwFcmRegistered = false;
        }
        return api.get('/admin/fcm/status');
      })
      .then((response) => setDeviceCount(response.data.data.deviceCount))
      .finally(() => removalPromises.current.delete(fcmToken));
    removalPromises.current.set(fcmToken, removal);
    return removal;
  }, []);

  const syncDevice = useCallback(async (fcmToken) => {
    try {
      const previousFid = currentFidRef.current;
      await api.post('/admin/fcm/devices', { fcmToken, deviceType: deviceType() });
      currentFidRef.current = fcmToken;
      setRegistered(true);
      window.__odwFcmRegistered = true;
      setMessage('This device is registered for order alerts.');
      setError('');
      if (previousFid && previousFid !== fcmToken) await removeDeviceOnServer(previousFid);
      const response = await api.get('/admin/fcm/status');
      setDeviceCount(response.data.data.deviceCount);
      registrationWaiter.current?.resolve();
    } catch (syncError) {
      setError(syncError.message);
      registrationWaiter.current?.reject(syncError);
      throw syncError;
    }
  }, [removeDeviceOnServer]);

  useEffect(() => {
    let active = true;
    let unsubscribeMessage;
    let unsubscribeRegistered;
    let unsubscribeUnregistered;

    const initialize = async () => {
      try {
        const statusResponse = await api.get('/admin/fcm/status');
        if (!active) return;
        setConfigured(statusResponse.data.data.configured && isFirebaseWebConfigured());
        setDeviceCount(statusResponse.data.data.deviceCount);

        if (!('Notification' in window)) {
          setPermission('unsupported');
          return;
        }

        const browserSupported = await isFcmBrowserSupported();
        if (!active) return;
        setSupported(browserSupported);
        if (!browserSupported || !statusResponse.data.data.configured || !isFirebaseWebConfigured()) return;

        const client = await getMessagingClient();
        if (!active) return;
        const { messaging, sdk } = client;
        messagingRef.current = messaging;
        messagingSdkRef.current = sdk;
        setSupported(true);
        unsubscribeRegistered = sdk.onRegistered(messaging, (fcmToken) => {
          syncDevice(fcmToken).catch((syncError) => {
            console.error('FCM device registration failed:', syncError.message);
          });
        });
        unsubscribeUnregistered = sdk.onUnregistered(messaging, (fcmToken) => {
          removeDeviceOnServer(fcmToken).catch((removeError) => {
            setError(removeError.message);
          });
        });
        unsubscribeMessage = sdk.onMessage(messaging, (payload) => {
          const data = payload.data || {};
          const title = data.title || payload.notification?.title || 'OWL DEE WAY update';
          if (window.Notification?.permission !== 'granted') return;
          const notification = new window.Notification(title, {
            body: data.body || payload.notification?.body || 'You have a new order update.',
            icon: '/favicon.ico',
            tag: data.tag || (data.orderId ? `order-${data.orderId}` : undefined),
            data: { url: data.url || '/admin' },
          });
          notification.onclick = () => {
            window.focus();
            window.location.assign(notification.data.url);
            notification.close();
          };
        });

        if (window.Notification.permission === 'granted') {
          const serviceWorkerRegistration = await navigator.serviceWorker.register(getSharedServiceWorkerUrl());
          await sdk.register(messaging, { vapidKey: vapidPublicKey, serviceWorkerRegistration });
        }
      } catch (initializeError) {
        if (active) {
          setError(initializeError.message);
          setSupported(false);
        }
      }
    };

    initialize();
    return () => {
      active = false;
      unsubscribeMessage?.();
      unsubscribeRegistered?.();
      unsubscribeUnregistered?.();
      if (registrationWaiter.current?.timer) clearTimeout(registrationWaiter.current.timer);
    };
  }, [removeDeviceOnServer, syncDevice]);

  const enable = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      if (!isFirebaseWebConfigured()) throw new Error('Firebase web configuration is incomplete. See the FCM setup guide.');
      if (!('Notification' in window)) throw new Error('This browser does not support web notifications.');
      const statusResponse = await api.get('/admin/fcm/status');
      if (!statusResponse.data.data.configured) {
        throw new Error('Firebase Admin credentials are not configured on the backend.');
      }
      const nextPermission = window.Notification.permission === 'default'
        ? await window.Notification.requestPermission()
        : window.Notification.permission;
      setPermission(nextPermission);
      if (nextPermission !== 'granted') {
        throw new Error('Notification permission was denied. Allow notifications in browser settings and try again.');
      }

      const client = messagingRef.current
        ? { messaging: messagingRef.current, sdk: messagingSdkRef.current }
        : await getMessagingClient();
      const { messaging, sdk } = client;
      messagingRef.current = messaging;
      messagingSdkRef.current = sdk;
      setSupported(true);
      const serviceWorkerRegistration = await navigator.serviceWorker.register(getSharedServiceWorkerUrl());
      const registeredPromise = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          registrationWaiter.current = null;
          reject(new Error('Firebase registration timed out. Check the Firebase configuration and try again.'));
        }, 20000);
        registrationWaiter.current = {
          resolve: () => {
            clearTimeout(timer);
            registrationWaiter.current = null;
            resolve();
          },
          reject: (registrationError) => {
            clearTimeout(timer);
            registrationWaiter.current = null;
            reject(registrationError);
          },
          timer,
        };
      });
      try {
        await sdk.register(messaging, { vapidKey: vapidPublicKey, serviceWorkerRegistration });
        await registeredPromise;
      } catch (registrationError) {
        if (registrationWaiter.current?.timer) clearTimeout(registrationWaiter.current.timer);
        registrationWaiter.current = null;
        throw registrationError;
      }
    } catch (enableError) {
      setError(enableError.message);
    } finally {
      setBusy(false);
    }
  };

  const disable = async () => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const currentFid = currentFidRef.current;
      if (messagingRef.current && messagingSdkRef.current) {
        await messagingSdkRef.current.unregister(messagingRef.current);
      }
      if (currentFid) await removeDeviceOnServer(currentFid);
      setRegistered(false);
      currentFidRef.current = null;
      window.__odwFcmRegistered = false;
      setMessage('Push notifications are disabled on this device.');
    } catch (disableError) {
      setError(disableError.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminFcmContext.Provider
      value={{
        permission,
        supported,
        configured,
        registered,
        deviceCount,
        busy,
        error,
        message,
        enable,
        disable,
        clearMessages: () => {
          setError('');
          setMessage('');
        },
      }}
    >
      {children}
    </AdminFcmContext.Provider>
  );
};

export const useAdminFcm = () => {
  const context = useContext(AdminFcmContext);
  if (!context) throw new Error('useAdminFcm must be used within AdminFcmProvider.');
  return context;
};
