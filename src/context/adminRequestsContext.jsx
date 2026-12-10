
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../pages/auth/AuthContext";

const AdminRequestsContext = createContext();

const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_URL = `${BASE_URL}/api/v1/admin/fake-items`;

const AdminRequestsProvider = ({ children }) => {
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all items for admin review
  useEffect(() => {
    if (!token) {
      setRequests([]);
      return;
    }

    const getAllRequests = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const res = await fetch(API_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await res.json();

        if (!res.ok) {
          throw new Error(
            result.message || "Failed to fetch requests"
          );
        }

        setRequests(result.data?.items || []);
      } catch (e) {
        setError(e.message);
        console.error("Fetch admin requests error:", e);
      } finally {
        setIsLoading(false);
      }
    };

    getAllRequests();
  }, [token]);

  // Get a single request
  const getSingleRequestDetail = (requestId) => {
    return requests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  // Approve or reject an item
  const updateRequestStatus = async (requestId, status) => {
    if (!token) {
      throw new Error("Please login again.");
    }

    const res = await fetch(
      `${API_URL}/${requestId}/status`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      }
    );

    const result = await res.json();

    if (!res.ok) {
      throw new Error(
        result.message || "Failed to update request status"
      );
    }

    const updatedItem = result.data.item;

    setRequests((prevRequests) =>
      prevRequests.map((item) =>
        String(item._id || item.id) === String(requestId)
          ? updatedItem
          : item
      )
    );

    return updatedItem;
  };

  // Calculate statistics
  const stats = useMemo(
    () => ({
      totalRequests: requests.length,
      pendingRequests: requests.filter(
        (request) => request.status === "review"
      ).length,
    }),
    [requests]
  );

  return (
    <AdminRequestsContext.Provider
      value={{
        requests,
        setRequests,
        getSingleRequestDetail,
        updateRequestStatus,
        stats,
        isLoading,
        error,
      }}
    >
      {children}
    </AdminRequestsContext.Provider>
  );
};

export default AdminRequestsProvider;

export const useAdminRequests = () =>
  useContext(AdminRequestsContext);
