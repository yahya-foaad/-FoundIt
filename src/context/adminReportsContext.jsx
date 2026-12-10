
import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

import { useAuth } from "../pages/auth/AuthContext";

const AdminReportsContext = createContext(null);

const BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const API_URL = `${BASE_URL}/api/v1/admin/reports`;

const AdminReportsProvider = ({ children }) => {
  const { token } = useAuth();

  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get all reports
  const getAllReports = async () => {
    if (!token) {
      throw new Error("Please login again.");
    }

    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to fetch reports"
        );
      }

      const fetchedReports = result.data?.reports || [];

      setReports(fetchedReports);

      return fetchedReports;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Update report status
  const updateReportStatus = async (id, status) => {
    if (!token) {
      throw new Error("Please login again.");
    }

    if (!["reviewed", "rejected"].includes(status)) {
      throw new Error("Invalid report status");
    }

    try {
      setError(null);

      const response = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update report status"
        );
      }

      const updatedData = result.data;

      setReports((prevReports) =>
        prevReports.map((report) =>
          String(report.id || report._id) === String(id)
            ? {
                ...report,
                status: updatedData.status,
                item: updatedData.item
                  ? { ...report.item, ...updatedData.item }
                  : report.item,
                reportedUser: updatedData.reportedUser
                  ? {
                      ...report.reportedUser,
                      ...updatedData.reportedUser,
                    }
                  : report.reportedUser,
              }
            : report
        )
      );

      return updatedData;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Get a single report from the loaded reports
  const getSingleReport = (id) => {
    return (
      reports.find(
        (report) =>
          String(report.id || report._id) === String(id)
      ) || null
    );
  };

  // Statistics
  const stats = useMemo(
    () => ({
      totalReports: reports.length,

      pendingReports: reports.filter(
        (report) => report.status === "pending"
      ).length,

      reviewedReports: reports.filter(
        (report) => report.status === "reviewed"
      ).length,

      rejectedReports: reports.filter(
        (report) => report.status === "rejected"
      ).length,

      completedReports: reports.filter(
        (report) => report.status !== "pending"
      ).length,
    }),
    [reports]
  );

  return (
    <AdminReportsContext.Provider
      value={{
        reports,
        setReports,
        stats,
        isLoading,
        error,
        getAllReports,
        getSingleReport,
        updateReportStatus,
      }}
    >
      {children}
    </AdminReportsContext.Provider>
  );
};

export default AdminReportsProvider;

export const useAdminReports = () =>
  useContext(AdminReportsContext);
