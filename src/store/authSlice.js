import { createSlice } from '@reduxjs/toolkit';

localStorage.removeItem('odw_user');
localStorage.removeItem('odw_token');

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    initialized: false,
    mutationId: 0,
  },
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user;
      state.initialized = true;
      state.mutationId += 1;
    },
    updateUser: (state, action) => {
      if (state.user) state.user = { ...state.user, ...action.payload };
    },
    setAuthInitialized: (state) => {
      state.initialized = true;
    },
    logout: (state) => {
      state.user = null;
      state.initialized = true;
      state.mutationId += 1;
    },
  },
});

export const {
  setCredentials,
  updateUser,
  setAuthInitialized,
  logout,
} = authSlice.actions;
export default authSlice.reducer;
