import { Navigate } from "react-router-dom";
import { useAuth } from "../../pages/auth/AuthContext";

const ProtectedAdmin = ({ children }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedAdmin;