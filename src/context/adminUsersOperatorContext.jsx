
import { createContext, useContext, useMemo, useState } from "react";
import initialUsers from "../data/users.js";

const AdminUsersOperatorContext = createContext();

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
  // const handleResponse = async (res) => {
  //   const data = await res.json();
  //
  //   if (!res.ok) {
  //     throw new Error(data.message || "Something went wrong");
  //   }
  //
  //   return data;
  // };

  // 1. GET ALL USERS
  const getAllUsers = async () => {
    // Backend implementation:
    // const res = await fetch(API_URL, {
    //   method: "GET",
    //   credentials: "include",
    // });
    //
    // const data = await handleResponse(res);
    // setUsers(data.data.users);

    return users;
  };

  // 2. GET SINGLE USER DETAILS
  const getSingleUserDetail = (id) => {
    // Backend implementation:
    // const res = await fetch(`${API_URL}/${id}`, {
    //   method: "GET",
    //   credentials: "include",
    // });
    //
    // const data = await handleResponse(res);
    // return data.data.user;

    return users.find((user) => user.id === id) ?? null;
  };

  // 3. PATCH USER ROLE
  const updateUserRole = async (id, role) => {
    // Backend implementation:
    // const res = await fetch(`${API_URL}/${id}/role`, {
    //   method: "PATCH",
    //   credentials: "include",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ role }),
    // });
    //
    // const data = await handleResponse(res);
    // const updatedUser = data.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, role } : user,
      ),
    );

    return { id, role };
  };

  // 4. PATCH USER STATUS
  const toggleUserStatus = async (id, status) => {
    // Backend implementation:
    // const res = await fetch(`${API_URL}/${id}/status`, {
    //   method: "PATCH",
    //   credentials: "include",
    //   headers: { "Content-Type": "application/json" },
    //   body: JSON.stringify({ status }),
    // });
    //
    // const data = await handleResponse(res);
    // const updatedUser = data.data;

    setUsers((prevUsers) =>
      prevUsers.map((user) =>
        user.id === id ? { ...user, status } : user,
      ),
    );

    return { id, status };
  };

  // 5. DELETE USER
  const deleteUser = async (id) => {
    // Backend implementation:
    // const res = await fetch(`${API_URL}/${id}`, {
    //   method: "DELETE",
    //   credentials: "include",
    // });
    //
    // await handleResponse(res);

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
