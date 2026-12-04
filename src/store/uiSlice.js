import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    language: localStorage.getItem('odw_lang') || 'en',
    notifications: [],
    unreadNotificationCount: 0,
    notificationUserId: null,
  },
  reducers: {
    pushToast: (state, action) => {
      state.toasts.push({ id: Date.now() + Math.random(), ...action.payload });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    setLanguage: (state, action) => {
      state.language = action.payload;
      localStorage.setItem('odw_lang', action.payload);
    },
    setNotifications: (state, action) => {
      const payload = Array.isArray(action.payload) ? { items: action.payload } : action.payload || {};
      state.notifications = payload.items || [];
      state.unreadNotificationCount = Number.isFinite(payload.unread)
        ? payload.unread
        : state.notifications.filter((item) => !item.isRead).length;
    },
    prependNotification: (state, action) => {
      if (state.notifications.some((item) => item._id === action.payload._id)) return;
      state.notifications = [action.payload, ...state.notifications].slice(0, 40);
      if (!action.payload.isRead) state.unreadNotificationCount += 1;
    },
    markNotificationRead: (state, action) => {
      state.notifications = state.notifications.map((item) => {
        if (item._id !== action.payload || item.isRead) return item;
        state.unreadNotificationCount = Math.max(0, state.unreadNotificationCount - 1);
        return { ...item, isRead: true };
      });
    },
    markAllNotificationsRead: (state) => {
      state.notifications = state.notifications.map((item) => ({ ...item, isRead: true }));
      state.unreadNotificationCount = 0;
    },
    removeNotification: (state, action) => {
      const notification = state.notifications.find((item) => item._id === action.payload);
      if (notification && !notification.isRead) {
        state.unreadNotificationCount = Math.max(0, state.unreadNotificationCount - 1);
      }
      state.notifications = state.notifications.filter((item) => item._id !== action.payload);
    },
  },
  extraReducers: (builder) => {
    builder.addCase('auth/setCredentials', (state, action) => {
      const userId = String(action.payload.user.id || action.payload.user._id || '');
      if (state.notificationUserId && state.notificationUserId !== userId) {
        state.notifications = [];
        state.unreadNotificationCount = 0;
      }
      state.notificationUserId = userId || null;
    });
    builder.addCase('auth/logout', (state) => {
      state.notifications = [];
      state.unreadNotificationCount = 0;
      state.notificationUserId = null;
    });
  },
});

export const {
  pushToast,
  removeToast,
  setLanguage,
  setNotifications,
  prependNotification,
  markNotificationRead,
  markAllNotificationsRead,
  removeNotification,
} = uiSlice.actions;
export default uiSlice.reducer;
