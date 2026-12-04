import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Check, ExternalLink, Trash2 } from 'lucide-react';
import api from '../services/api';
import useSocket from '../hooks/useSocket';
import {
  markAllNotificationsRead,
  markNotificationRead,
  pushToast,
  removeNotification,
  setNotifications,
} from '../store/uiSlice';

const NotificationBell = ({ dark = false }) => {
  useSocket();
  const user = useSelector((state) => state.auth.user);
  const notifications = useSelector((state) => state.ui.notifications);
  const unreadCount = useSelector((state) => state.ui.unreadNotificationCount);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const triggerRef = useRef(null);
  const popupRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const closeIfOutside = (event) => {
      if (!popupRef.current?.contains(event.target)) setOpen(false);
    };
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', closeIfOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  useEffect(() => {
    let active = true;
    api.get('/notifications')
      .then((response) => {
        if (active) dispatch(setNotifications(response.data.data));
      })
      .catch((error) => {
        if (active) dispatch(pushToast({ message: `Could not load notifications: ${error.message}` }));
      });
    return () => { active = false; };
  }, [dispatch]);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    dispatch(markNotificationRead(id));
  };

  const openNotification = async (notification) => {
    try {
      if (!notification.isRead) await markRead(notification._id);
      setOpen(false);
      const target = notification.data?.url;
      if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) {
        navigate(target);
      }
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    }
  };

  const markAllRead = async () => {
    setLoading(true);
    try {
      await api.patch('/notifications/read-all');
      dispatch(markAllNotificationsRead());
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    } finally {
      setLoading(false);
    }
  };

  const remove = async (event, id) => {
    event.stopPropagation();
    try {
      await api.delete(`/notifications/${id}`);
      dispatch(removeNotification(id));
    } catch (error) {
      dispatch(pushToast({ message: error.message }));
    }
  };

  if (!user) return null;

  return (
    <div ref={popupRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        className={`relative grid h-9 w-9 place-items-center rounded-full transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          dark ? 'text-white/85 hover:bg-white/10 focus-visible:outline-white' : 'text-brown hover:bg-cream focus-visible:outline-brown'
        }`}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={open}
        aria-controls="notification-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <Bell size={19} aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[9px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <section
          id="notification-menu"
          aria-label="Notifications"
          className="absolute right-0 top-full z-[60] mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-[#e9e6ed] bg-white text-[#211b27] shadow-xl sm:w-96"
        >
          <header className="flex items-center justify-between gap-3 border-b border-[#f0eef3] px-4 py-3">
            <div>
              <h2 className="text-sm font-semibold">Notifications</h2>
              <p className="text-[11px] text-[#817b88]">{unreadCount} unread</p>
            </div>
            <button
              type="button"
              onClick={markAllRead}
              disabled={loading || unreadCount === 0}
              className="text-xs font-semibold text-[#795a27] hover:underline disabled:opacity-40"
            >
              Mark all read
            </button>
          </header>
          <div className="max-h-[min(65vh,420px)] overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="px-4 py-8 text-center text-sm text-[#817b88]">You’re all caught up.</p>
            ) : (
              <ul className="divide-y divide-[#f1eff4]">
                {notifications.slice(0, 40).map((notification) => (
                  <li key={notification._id} className={notification.isRead ? '' : 'bg-[#fffaf0]'}>
                    <button
                      type="button"
                      className="w-full px-4 py-3 text-left transition hover:bg-[#f8f6fa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#795a27]"
                      onClick={() => openNotification(notification)}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold">{notification.title}</span>
                          <span className="mt-1 block text-xs leading-5 text-[#6f6877]">
                            {notification.body || notification.message}
                          </span>
                          <time className="mt-1.5 block text-[10px] text-[#9a95a0]" dateTime={notification.createdAt}>
                            {new Date(notification.createdAt).toLocaleString()}
                          </time>
                        </span>
                        {notification.data?.url && <ExternalLink size={14} className="mt-0.5 shrink-0 text-[#9a6b27]" aria-hidden="true" />}
                      </span>
                    </button>
                    <div className="flex justify-end gap-3 px-4 pb-2">
                      {!notification.isRead && (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#795a27] hover:underline"
                          onClick={async () => {
                            try { await markRead(notification._id); } catch (error) { dispatch(pushToast({ message: error.message })); }
                          }}
                        >
                          <Check size={12} /> Mark as read
                        </button>
                      )}
                      <button
                        type="button"
                        aria-label="Delete notification"
                        className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#817b88] hover:text-red-700"
                        onClick={(event) => remove(event, notification._id)}
                      >
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {user.role === 'admin' && (
            <Link
              to="/admin/notifications"
              onClick={() => setOpen(false)}
              className="block border-t border-[#f0eef3] px-4 py-3 text-center text-xs font-semibold text-[#795a27] hover:bg-[#fbf7ed]"
            >
              View notification history
            </Link>
          )}
        </section>
      )}
    </div>
  );
};

export default NotificationBell;
