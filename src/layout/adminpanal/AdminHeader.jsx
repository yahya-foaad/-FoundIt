import { useAuth } from "../../pages/auth/AuthContext"; // adjust path if needed
import { useNavigate } from "react-router-dom";

export default function AdminHeader() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <Navbar
      maxWidth="lg"
      position="sticky"
      brand={
        <NavLink to="/admin" className="transition-opacity hover:opacity-90">
          <AuraCard />
        </NavLink>
      }
      items={adminLinks}
      rightContent={
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-error btn-outline btn-sm md:btn-md w-full font-['Cairo'] text-red-400 hover:text-white md:w-auto"
        >
          تسجيل الخروج
        </button>
      }
    />
  );
}