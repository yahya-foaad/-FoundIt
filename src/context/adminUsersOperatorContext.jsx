
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../pages/auth/AuthContext";

const AdminUsersOperatorContext = createContext();

const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_URL = `${BASE_URL}/api/v1/admin/users`;

const AdminUsersOperatorProvider = ({ children }) => {
  const { token } = useAuth();

  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleResponse = async (res) => {
    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    return result;
  };

  // 1. GET ALL USERS
  const getAllUsers = async () => {
    if (!token) {
      throw new Error("Please login again.");
    }

    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await handleResponse(res);
      const fetchedUsers = result.data?.users || [];

      setUsers(fetchedUsers);

      return fetchedUsers;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setUsers([]);
      return;
    }

    getAllUsers().catch((err) => {
      console.error("Fetch users error:", err);
    });
  }, [token]);

  // 2. GET SINGLE USER DETAILS
  const getSingleUserDetail = (id) => {
    return users.find(
      (user) => String(user.id) === String(id)
    ) ?? null;
  };

  // 3. PATCH USER ROLE
  const updateUserRole = async (id, role) => {
    if (!token) {
      throw new Error("Please login again.");
    }

    const res = await fetch(`${API_URL}/${id}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ role }),
    });

    const result = await handleResponse(res);
    const updatedUser = result.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        String(user.id) === String(id)
          ? { ...user, ...updatedUser }
          : user
      )
    );

    return updatedUser;
  };

  // 4. PATCH USER STATUS
  const toggleUserStatus = async (id, status) => {
    if (!token) {
      throw new Error("Please login again.");
    }

    const res = await fetch(`${API_URL}/${id}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    const result = await handleResponse(res);
    const updatedUser = result.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        String(user.id) === String(id)
          ? { ...user, ...updatedUser }
          : user
      )
    );

    return updatedUser;
  };

  // 5. DELETE USER
  const deleteUser = async (id) => {
    if (!token) {
      throw new Error("Please login again.");
    }

    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await handleResponse(res);

    setUsers((prevUsers) =>
      prevUsers.filter(
        (user) => String(user.id) !== String(id)
      )
    );

    return result.data;
  };

  // USERS STATISTICS
  const stats = useMemo(
    () => ({
      totalUsers: users.length,
      adminUsers: users.filter(
        (user) => user.role === "admin"
      ).length,
      normalUsers: users.filter(
        (user) => user.role === "user"
      ).length,
      activeUsers: users.filter(
        (user) => user.status === "active"
      ).length,
      inactiveUsers: users.filter(
        (user) => user.status === "inactive"
      ).length,
    }),
    [users]
  );

  return (
    <AdminUsersOperatorContext.Provider
      value={{
        users,
        setUsers,
        stats,
        isLoading,
        error,
        getAllUsers,
        getSingleUserDetail,
        updateUserRole,
        toggleUserStatus,
        deleteUser,
      }}
    >
      {children}
    </AdminUsersOperatorContext.Provider>
  );
};

export default AdminUsersOperatorProvider;

export const useAdminUsersOperator = () =>
  useContext(AdminUsersOperatorContext);
