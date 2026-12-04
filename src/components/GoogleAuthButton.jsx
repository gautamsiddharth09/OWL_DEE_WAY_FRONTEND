import { useEffect, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';

const GoogleAuthButton = ({ onCredential, onError }) => {
  const [buttonWidth, setButtonWidth] = useState(300);

  useEffect(() => {
    const updateWidth = () => setButtonWidth(Math.min(340, Math.max(220, window.innerWidth - 80)));
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return (
      <div className="space-y-2">
        <button type="button" className="btn-outline w-full" disabled>
          Continue with Google
        </button>
        <p className="text-center text-xs text-ink/55" role="status">
          Google sign-in requires VITE_GOOGLE_CLIENT_ID configuration.
        </p>
      </div>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={(response) => {
          if (response.credential) onCredential(response.credential);
          else onError('Google sign-in did not return a credential');
        }}
        onError={() => onError('Google sign-in failed. Please try again.')}
        theme="outline"
        shape="pill"
        size="large"
        text="continue_with"
        width={String(buttonWidth)}
      />
    </div>
  );
};

export default GoogleAuthButton;
