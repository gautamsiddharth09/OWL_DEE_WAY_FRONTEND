import { useEffect } from 'react';
import { useDispatch, useStore } from 'react-redux';
import api from '../services/api';
import { setAuthInitialized, setCredentials } from '../store/authSlice';

const AuthInitializer = () => {
  const dispatch = useDispatch();
  const store = useStore();

  useEffect(() => {
    let active = true;
    const mutationId = store.getState().auth.mutationId;
    api.get('/auth/me')
      .then((response) => {
        if (active && store.getState().auth.mutationId === mutationId) {
          dispatch(setCredentials({ user: response.data.data.user }));
        }
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          console.error('Could not restore the authentication session:', error.message);
        }
      })
      .finally(() => {
        if (active && store.getState().auth.mutationId === mutationId) {
          dispatch(setAuthInitialized());
        }
      });

    return () => {
      active = false;
    };
  }, [dispatch, store]);

  return null;
};

export default AuthInitializer;
