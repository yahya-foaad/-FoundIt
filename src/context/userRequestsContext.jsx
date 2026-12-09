
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import initialRequests from "../data/adminitems.json";

const UserRequestsContext = createContext();
const currentUserId = "6b2000000000000000000001";
const UserRequestsProvider = ({ children }) => {
  const [requests, setRequests] = useState(initialRequests);
  const [myRequests, setMyRequests] = useState(() =>
  initialRequests.filter(
    (request) =>
      String(request.user?._id) === String(currentUserId)
  ));
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get all approved requests from backend (enable when API is ready)
  // const getAllRequests = async () => {
  //   try {
  //     setIsLoading(true);
  //     setError(null);
  //
  //     // const res = await fetch("/api/v1/fake-items");
  //     // const data = await res.json();
  //     // setRequests(data.data.items);
  //
  //     console.log("get all requests done");
  //   } catch (e) {
  //     setError(e.message);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Get a single request
  const getSingleRequestDetail = (requestId) => {
    return requests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  // Get the logged-in user's requests (all statuses)
  // const getMyRequests = async () => {
  //   try {
  //     setIsLoading(true);
  //     setError(null);
  //
  //     // const res = await fetch("/api/v1/fake-items/my-items");
  //     // const data = await res.json();
  //     // setMyRequests(data.data.items);
  //
  //     console.log("get my requests done");
  //   } catch (e) {
  //     setError(e.message);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Get a single request belonging to the logged-in user
  const getSingleMyRequestDetail = (requestId) => {
    return myRequests.find(
      (request) =>
        String(request._id || request.id) === String(requestId)
    );
  };

  // Update a request belonging to the logged-in user
  // const updateMyRequest = async (requestId, updatedData) => {
  //   try {
  //     setIsLoading(true);
  //     setError(null);
  //
  //     // const res = await fetch(`/api/v1/fake-items/${requestId}`, {
  //     //   method: "PUT",
  //     //   headers: { "Content-Type": "application/json" },
  //     //   body: JSON.stringify(updatedData),
  //     // });
  //
  //     // const data = await res.json();
  //
  //     // Update local state after successful response
  //     // setMyRequests((prevRequests) =>
  //     //   prevRequests.map((request) =>
  //     //     String(request._id || request.id) === String(requestId)
  //     //       ? data.data
  //     //       : request
  //     //   )
  //     // );
  //
  //     console.log("request updated");
  //   } catch (e) {
  //     setError(e.message);
  //   } finally {
  //     setIsLoading(false);
  //   }
  // };

  // Calculate statistics for the user's requests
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
        // getAllRequests,
        // getMyRequests,
        // updateMyRequest,
      }}
    >
      {children}
    </UserRequestsContext.Provider>
  );
};

export default UserRequestsProvider;

export const useUserRequests = () => useContext(UserRequestsContext);
