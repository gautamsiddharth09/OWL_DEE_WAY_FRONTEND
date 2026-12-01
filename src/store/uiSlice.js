import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [],
    language: localStorage.getItem('odw_lang') || 'en',
    notifications: [],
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
      state.notifications = action.payload;
    },
    prependNotification: (state, action) => {
      state.notifications = [action.payload, ...state.notifications].slice(0, 40);
    },
  },
});

export const { pushToast, removeToast, setLanguage, setNotifications, prependNotification } = uiSlice.actions;
export default uiSlice.reducer;
