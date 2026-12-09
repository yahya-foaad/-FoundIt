
import { createContext, useContext, useMemo, useState } from "react";
import initialUsers from "../data/users.js";

const AdminUsersOperatorContext = createContext();

const API_URL = "YOUR_ADMIN_USERS_API_ENDPOINT";

const AdminUsersOperatorProvider = ({ children }) => {
  const [users, setUsers] = useState(() =>
    initialUsers.map((user) => ({
      ...user,
      status: user.status ?? "active",
    })),
  );

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Helper to handle API responses
  /*
  const handleResponse = async (res) => {
    const result = await res.json();

    if (!res.ok) {
      throw new Error(result.message || "Something went wrong");
    }

    return result;
  };
  */

  // 1. GET ALL USERS
  const getAllUsers = async () => {
    /*
    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
      });

      const result = await handleResponse(res);

      // Backend: result.data.users
      setUsers(result.data.users);

      return result.data.users;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
    */

    return users;
  };

  // 2. GET SINGLE USER DETAILS
  // 2. GET SINGLE USER DETAILS
const getSingleUserDetail = (id) => {
  /*
  const res = await fetch(`${API_URL}/${id}`, {
    method: "GET",
    credentials: "include",
  });

  const result = await handleResponse(res);

  // Backend: result.data.user
  return result.data.user;
  */

  return users.find((user) => user.id === id) ?? null;
};
  // 3. PATCH USER ROLE
  const updateUserRole = async (id, role) => {
    /*
    const res = await fetch(`${API_URL}/${id}/role`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role }),
    });

    const result = await handleResponse(res);

    // Backend response expected: result.data
    const updatedUser = result.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, ...updatedUser } : user
      )
    );

    return updatedUser;
    */

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, role } : user,
      ),
    );

    return { id, role };
  };

  // 4. PATCH USER STATUS
  const toggleUserStatus = async (id, status) => {
    /*
    const res = await fetch(`${API_URL}/${id}/status`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    const result = await handleResponse(res);

    // Backend response expected: result.data
    const updatedUser = result.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, ...updatedUser } : user
      )
    );

    return updatedUser;
    */

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, status } : user,
      ),
    );

    return { id, status };
  };

  // 5. DELETE USER
  const deleteUser = async (id) => {
    /*
    const res = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    const result = await handleResponse(res);

    setUsers((prevUsers) =>
      prevUsers.filter((user) => user.id !== id)
    );

    return result.data;
    */

    setUsers((prevUsers) =>
      prevUsers.filter((user) => user.id !== id),
    );

    return true;
  };

  // USERS STATISTICS
  const stats = useMemo(
    () => ({
      totalUsers: users.length,
      adminUsers: users.filter((user) => user.role === "admin").length,
      normalUsers: users.filter((user) => user.role === "user").length,
      activeUsers: users.filter((user) => user.status === "active").length,
      inactiveUsers: users.filter((user) => user.status === "inactive").length,
    }),
    [users],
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
