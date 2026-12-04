import { useEffect, useState } from 'react';

const sizes = {
  small: 'h-7 w-7 text-sm',
  large: 'h-14 w-14 text-2xl',
};

const UserAvatar = ({ user, size = 'small' }) => {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || 'U';
  const sizeClass = sizes[size] || sizes.small;

  useEffect(() => {
    setImageUnavailable(false);
  }, [user?.avatar]);

  if (user?.avatar && !imageUnavailable) {
    return (
      <img
        src={user.avatar}
        alt=""
        onError={() => setImageUnavailable(true)}
        className={`${sizeClass} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${sizeClass} grid shrink-0 place-items-center rounded-full bg-beige font-bold text-brown`}
    >
      {initial}
    </span>
  );
};

export default UserAvatar;
