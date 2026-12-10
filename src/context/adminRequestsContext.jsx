
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import initialRequests from "../data/adminitems.json";

const AdminRequestsContext = createContext();

const AdminRequestsProvider = ({ children }) => {
  const [requests, setRequests] = useState(initialRequests);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get all requests from backend (enable when API is ready)
  // const getAllRequests = async () => {
  //   try {
  //     setIsLoading(true);
  //     setError(null);
  //
  //     // const res = await fetch("/api/v1/admin/fake-items");
  //     // const data = await res.json();
  //     // setRequests(data.data);
  //
  //     console.log("get requests done");
  //   } catch (e) {
  //     setError(e.message);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // useEffect(() => {
  //   getAllRequests();
  // }, []);

  // Get a single request
  const getSingleRequestDetail = (requestId) => {
    return requests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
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
        stats,
        isLoading,
        error,
        // getAllRequests,
      }}
    >
      {children}
    </AdminRequestsContext.Provider>
  );
};

export default AdminRequestsProvider;

export const useAdminRequests = () => useContext(AdminRequestsContext);
