import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { io } from 'socket.io-client';
import { prependNotification, pushToast } from '../store/uiSlice';

let socket;

const playAlert = () => {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 880;
  gain.gain.value = 0.05;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.18);
};

const useSocket = () => {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();

  useEffect(() => {
    if (!user) return undefined;
    socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      transports: ['websocket', 'polling'],
    });
    socket.emit('join', { userId: user.id, role: user.role });

    socket.on('notification', (payload) => {
      dispatch(prependNotification(payload));
      if (!(user.role === 'admin' && window.__odwFcmRegistered && payload.data?.event)) {
        dispatch(pushToast({ type: 'success', message: payload.title }));
      }
    });

    socket.on('new-order', (payload) => {
      if (payload.playSound) playAlert();
      if (!(user.role === 'admin' && window.__odwFcmRegistered && payload.event)) {
        dispatch(pushToast({ type: 'success', message: payload.title }));
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user, dispatch]);
};

export default useSocket;
