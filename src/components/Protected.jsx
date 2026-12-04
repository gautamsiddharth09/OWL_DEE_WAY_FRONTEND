import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

const Protected = ({ children, roles }) => {
  const { user, initialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!initialized) {
    return <div className="container-pad py-16 text-center text-sm text-ink/60" role="status">Checking your account…</div>;
  }
  if (!user) {
    const next = `${location.pathname}${location.search}${location.hash}`;
    const destination = roles?.includes('admin') ? '/admin/login' : '/login';
    return <Navigate to={`${destination}?next=${encodeURIComponent(next)}`} replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roles.includes('admin') ? '/admin/login' : '/'} replace />;
  }
  return children;
};

export default Protected;
