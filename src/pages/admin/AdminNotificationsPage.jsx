import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Check, ExternalLink, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import {
  markAllNotificationsRead,
  markNotificationRead,
  pushToast,
  removeNotification,
  setNotifications,
} from '../../store/uiSlice';

const AdminNotificationsPage = () => {
  const notifications = useSelector((state) => state.ui.notifications);
  const unreadCount = useSelector((state) => state.ui.unreadNotificationCount);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    api.get('/notifications')
      .then((response) => {
        if (active) dispatch(setNotifications(response.data.data));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [dispatch]);

  const markAll = async () => {
    try {
      await api.patch('/notifications/read-all');
      dispatch(markAllNotificationsRead());
    } catch (requestError) {
      dispatch(pushToast({ message: requestError.message }));
    }
  };

  const open = async (notification) => {
    try {
      if (!notification.isRead) {
        await api.patch(`/notifications/${notification._id}/read`);
        dispatch(markNotificationRead(notification._id));
      }
      const target = notification.data?.url;
      if (typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')) navigate(target);
    } catch (requestError) {
      dispatch(pushToast({ message: requestError.message }));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      dispatch(removeNotification(id));
    } catch (requestError) {
      dispatch(pushToast({ message: requestError.message }));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#9a6b27]">Admin workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#211b27]">Notification history</h1>
          <p className="mt-1 text-sm text-[#817b88]">{unreadCount} unread notification{unreadCount === 1 ? '' : 's'}.</p>
        </div>
        <button type="button" className="btn-outline text-xs" onClick={markAll} disabled={!unreadCount}>Mark all as read</button>
      </header>
      {error && <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl border border-[#eceaf0] bg-white" role="status">Loading notifications…</div>
      ) : notifications.length ? (
        <ul className="overflow-hidden rounded-2xl border border-[#eceaf0] bg-white shadow-sm">
          {notifications.map((notification) => (
            <li key={notification._id} className={`border-b border-[#f0eef3] p-4 last:border-0 sm:p-5 ${notification.isRead ? '' : 'bg-[#fffaf0]'}`}>
              <div className="flex items-start justify-between gap-4">
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => open(notification)}>
                  <span className="flex items-center gap-2 font-semibold text-[#302a37]">
                    {notification.title}
                    {notification.data?.url && <ExternalLink size={14} className="shrink-0 text-[#9a6b27]" aria-hidden="true" />}
                  </span>
                  <span className="mt-1 block text-sm leading-6 text-[#6f6877]">{notification.body || notification.message}</span>
                  <time className="mt-2 block text-xs text-[#9a95a0]" dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </time>
                </button>
                <div className="flex shrink-0 items-center gap-2">
                  {!notification.isRead && (
                    <button type="button" aria-label="Mark as read" className="rounded-lg p-2 text-[#795a27] hover:bg-[#fbf7ed]" onClick={async () => {
                      try {
                        await api.patch(`/notifications/${notification._id}/read`);
                        dispatch(markNotificationRead(notification._id));
                      } catch (requestError) {
                        dispatch(pushToast({ message: requestError.message }));
                      }
                    }}>
                      <Check size={16} />
                    </button>
                  )}
                  <button type="button" aria-label="Delete notification" className="rounded-lg p-2 text-[#817b88] hover:bg-red-50 hover:text-red-700" onClick={() => remove(notification._id)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-[#eceaf0] bg-white p-10 text-center text-sm text-[#817b88]">There are no notifications yet.</p>
      )}
    </div>
  );
};

export default AdminNotificationsPage;
