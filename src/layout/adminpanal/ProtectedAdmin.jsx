import { useAuth } from "../../pages/auth/AuthContext";
import Page404 from "./../user/Page404";

const ProtectedAdmin = ({ children }) => {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return <Page404 />;
  }

  return children;
};

export default ProtectedAdmin;
