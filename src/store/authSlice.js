import { createSlice } from '@reduxjs/toolkit';

const storedUser = localStorage.getItem('odw_user');
const parsedUser = storedUser ? JSON.parse(storedUser) : null;
const initialUser = parsedUser && ['seller', 'delivery'].includes(parsedUser.role)
  ? { ...parsedUser, role: 'customer' }
  : parsedUser;

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    token: localStorage.getItem('odw_token'),
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('odw_user', JSON.stringify(action.payload.user));
      localStorage.setItem('odw_token', action.payload.token);
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('odw_user', JSON.stringify(state.user));
    },
    logout: (state) => {
      state.user = null;
      state.token = null;
      localStorage.removeItem('odw_user');
      localStorage.removeItem('odw_token');
    },
  },
});

export const { setCredentials, updateUser, logout } = authSlice.actions;
export default authSlice.reducer;
