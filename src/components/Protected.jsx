import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const Protected = ({ children, roles }) => {
  const user = useSelector((state) => state.auth.user);
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

export default Protected;
