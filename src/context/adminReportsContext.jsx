
import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

import initialReports from "../data/adminReports.js";

const AdminReportsContext = createContext(null);

const AdminReportsProvider = ({ children }) => {
  const [reports, setReports] = useState(initialReports);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // const API_URL = "/api/v1/admin/reports";

  // Get all reports
  const getAllReports = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Backend implementation:
      // const response = await fetch(API_URL);
      // if (!response.ok) throw new Error("Failed to fetch reports");
      // const data = await response.json();
      // setReports(data.reports);
      // return data.reports;

      return reports;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Update report status
  const updateReportStatus = async (id, status) => {
    const validStatuses = ["pending", "reviewed", "rejected"];

    if (!validStatuses.includes(status)) {
      throw new Error("Invalid report status");
    }

    try {
      setError(null);

      // Backend implementation:
      // const response = await fetch(`${API_URL}/${id}/status`, {
      //   method: "PATCH",
      //   headers: {
      //     "Content-Type": "application/json",
      //   },
      //   body: JSON.stringify({ status }),
      // });
      //
      // if (!response.ok) {
      //   throw new Error("Failed to update report status");
      // }
      //
      // const data = await response.json();

      setReports((prevReports) =>
        prevReports.map((report) =>
          report.id === id
            ? { ...report, status }
            : report
        )
      );

      return { id, status };
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Get a single report
  const getSingleReport = (id) => {
    return reports.find((report) => report.id === id) ?? null;
  };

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

      // All reports that are no longer pending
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
