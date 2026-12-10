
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

  const getSingleRequestDetail = (requestId) => {
    return requests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  const getSingleMyRequestDetail = (requestId) => {
    return myRequests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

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

export const useUserRequests = () => useContext(UserRequestsContext);
