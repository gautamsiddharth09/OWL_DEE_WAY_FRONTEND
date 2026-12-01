import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { removeToast } from '../store/uiSlice';

const ToastStack = () => {
  const toasts = useSelector((state) => state.ui.toasts);
  const dispatch = useDispatch();

  useEffect(() => {
    toasts.forEach((toast) => {
      const timer = setTimeout(() => dispatch(removeToast(toast.id)), 2800);
      return () => clearTimeout(timer);
    });
  }, [toasts, dispatch]);

  return (
    <div className="fixed bottom-24 right-4 z-[70] flex flex-col gap-2 sm:bottom-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`rounded-btn px-4 py-3 text-sm shadow-card ${
            toast.type === 'success' ? 'bg-leaf text-white' : 'bg-brown text-white'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
};

export default ToastStack;
