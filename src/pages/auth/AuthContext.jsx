
import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  // قراءة بيانات المستخدم والتوكن عند فتح التطبيق
  const [auth, setAuth] = useState(() => {
    try {
      const storedUser = JSON.parse(localStorage.getItem("user")) || null;

      // دعم التوكن القديم لو كان متخزن داخل user
      const storedToken =
        localStorage.getItem("token") || storedUser?.token || null;

      if (storedUser?.token) {
        delete storedUser.token;
        localStorage.setItem("user", JSON.stringify(storedUser));
      }

      return {
        user: storedUser,
        token: storedToken,
      };
    } catch {
      return {
        user: null,
        token: localStorage.getItem("token") || null,
      };
    }
  });

  // تسجيل الدخول أو تحديث بيانات المستخدم
  const login = (userData, authToken = auth.token) => {
    setAuth({
      user: userData,
      token: authToken,
    });

    localStorage.setItem("user", JSON.stringify(userData));

    if (authToken) {
      localStorage.setItem("token", authToken);
    }
  };

  // تسجيل الخروج
  const logout = () => {
    setAuth({
      user: null,
      token: null,
    });

    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        login,
        logout,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
