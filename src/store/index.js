import { configureStore } from '@reduxjs/toolkit';
import auth from './authSlice';
import cart from './cartSlice';
import location from './locationSlice';
import ui from './uiSlice';

export const store = configureStore({
  reducer: { auth, cart, location, ui },
});
