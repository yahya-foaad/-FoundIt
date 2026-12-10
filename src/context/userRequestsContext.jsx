import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../pages/auth/AuthContext";

const UserRequestsContext = createContext();

const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_URL = `${BASE_URL}/api/v1/fake-items`;

const UserRequestsProvider = ({ children }) => {
  const { token } = useAuth();

  const [requests, setRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch all approved requests and the logged-in user's requests
  useEffect(() => {
    if (!token) {
      setRequests([]);
      setMyRequests([]);
      return;
    }

    const fetchRequests = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [allResponse, mineResponse] = await Promise.all([
          fetch(API_URL, { headers }),
          fetch(`${API_URL}/my-items`, { headers }),
        ]);

        const [allResult, mineResult] = await Promise.all([
          allResponse.json(),
          mineResponse.json(),
        ]);

        if (!allResponse.ok) {
          throw new Error(
            allResult.message || "Failed to fetch items"
          );
        }

        if (!mineResponse.ok) {
          throw new Error(
            mineResult.message || "Failed to fetch your items"
          );
        }

        setRequests(allResult.data?.items || []);
        setMyRequests(mineResult.data?.items || []);
      } catch (e) {
        setError(e.message);
        console.error("Fetch requests error:", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRequests();
  }, [token]);

  // Get a single request from all requests
  const getSingleRequestDetail = (requestId) => {
    return requests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  // Get a single request belonging to the logged-in user
  const getSingleMyRequestDetail = (requestId) => {
    return myRequests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  // Delete a request
  const deleteMyRequest = async (requestId) => {
    if (!token) {
      throw new Error("لازم تسجل دخول الأول.");
    }

    try {
      const response = await fetch(`${API_URL}/${requestId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete request"
        );
      }

      // Remove the deleted request from both lists
      setMyRequests((prev) =>
        prev.filter(
          (request) =>
            String(request._id || request.id) !== String(requestId)
        )
      );

      setRequests((prev) =>
        prev.filter(
          (request) =>
            String(request._id || request.id) !== String(requestId)
        )
      );

      return result;
    } catch (e) {
      console.error("Delete request error:", e);
      throw e;
    }
  };

  // Profile statistics
  const stats = useMemo(
    () => ({
      totalRequests: myRequests.length,

      reviewRequests: myRequests.filter(
        (request) => request.status === "review"
      ).length,

      approvedRequests: myRequests.filter(
        (request) => request.status === "approved"
      ).length,

      rejectedRequests: myRequests.filter(
        (request) => request.status === "rejected"
      ).length,
    }),
    [myRequests]
  );

  return (
    <UserRequestsContext.Provider
      value={{
        requests,
        setRequests,

        myRequests,
        setMyRequests,

        getSingleRequestDetail,
        getSingleMyRequestDetail,

        deleteMyRequest,

        stats,
        isLoading,
        error,
      }}
    >
      {children}
    </UserRequestsContext.Provider>
  );
};

export default UserRequestsProvider;

export const useUserRequests = () =>
  useContext(UserRequestsContext);