
import React, { useEffect, useState } from "react";
import { useAdminReports } from "../../context/adminReportsContext";import {
  FiFlag,
  FiEye,
  FiX,
  FiAlertTriangle,
  FiCheckCircle,
  FiUser,
  FiBox,
  FiShield,
  FiInbox,
} from "react-icons/fi";

const STATUS = {
  pending: {
    label: "قيد المراجعة",
    className: "bg-amber-100 text-amber-700",
  },
  reviewed: {
    label: "تم قبول البلاغ",
    className: "bg-green-100 text-green-700",
  },
  rejected: {
    label: "تم رفض البلاغ",
    className: "bg-red-100 text-red-700",
  },
};

const ITEM_STATUS = {
  approved: {
    label: "منشور",
    className: "bg-green-100 text-green-700",
  },
  rejected: {
    label: "مرفوض",
    className: "bg-red-100 text-red-700",
  },
  review: {
    label: "قيد المراجعة",
    className: "bg-amber-100 text-amber-700",
  },
};

const formatDate = (date) => {
  if (!date) return "محذوف";

  return new Date(date).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const getAvatar = (user) =>
  user?.avatar?.imgUrl || user?.image || "";

const Avatar = ({ user }) => {
  const image = getAvatar(user);

  return (
    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center shrink-0">
      {image ? (
        <img
          src={image}
          alt={user?.name || "User"}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-semibold text-gray-600">
          {user?.name?.charAt(0)?.toUpperCase() || "?"}
        </span>
      )}
    </div>
  );
};

const ItemThumb = ({ item }) => {
  const image = item?.image?.[0]?.imgUrl;

  return (
    <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center shrink-0">
      {image ? (
        <img
          src={image}
          alt={item?.name || "Item"}
          className="w-full h-full object-cover"
        />
      ) : (
        <FiBox className="text-xl text-gray-400" />
      )}
    </div>
  );
};

const ReportStatus = ({ status }) => {
  const current = STATUS[status] || STATUS.pending;

  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${current.className}`}>
      {current.label}
    </span>
  );
};

const ItemStatus = ({ status }) => {
  const current = ITEM_STATUS[status] || ITEM_STATUS.review;

  return (
    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${current.className}`}>
      {current.label}
    </span>
  );
};

const AdminReportsPage = () => {
  const {
  reports,
  stats,
  isLoading,
  error,
  getAllReports,
  updateReportStatus: updateStatus,
} = useAdminReports();
  const [selectedReport, setSelectedReport] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
  getAllReports();
}, []);
  /*
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("YOUR_API_ENDPOINT");

        if (!response.ok) {
          throw new Error("Failed to fetch reports");
        }

        const result = await response.json();

        setReports(result.data.reports);
        setStats(result.data.stats);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);
  */

 
const updateReportStatus = async (reportId, status) => {
  try {
    setProcessing(true);
    setActionError("");

    const updatedData = await updateStatus(reportId, status);

    setSelectedReport((previous) =>
      previous
        ? {
            ...previous,
            status: updatedData.status,
            item: updatedData.item
              ? { ...previous.item, ...updatedData.item }
              : previous.item,
            reportedUser: updatedData.reportedUser
              ? {
                  ...previous.reportedUser,
                  ...updatedData.reportedUser,
                }
              : previous.reportedUser,
          }
        : null
    );
  } catch (err) {
    setActionError(
      err.message || "حدث خطأ أثناء تحديث البلاغ"
    );
  } finally {
    setProcessing(false);
  }
};


  const closeModal = () => {
    setSelectedReport(null);
    setActionError("");
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen bg-gray-100 text-gray-900 p-4 md:p-6"
      style={{ colorScheme: "light", backgroundColor: "#f3f4f6", color: "#111827" }}
    >
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FiFlag className="text-blue-600" />
              إدارة البلاغات
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              مراجعة بلاغات المستخدمين وإدارة حالتها
            </p>
          </div>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">البلاغات قيد المراجعة</p>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">
                {stats.pendingReports}
              </h2>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
              <FiAlertTriangle className="text-2xl" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">البلاغات المقبولة</p>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">
                {stats.reviewedReports}
              </h2>
            </div>
            <div className="p-3 rounded-xl bg-green-50 text-green-600">
              <FiCheckCircle className="text-2xl" />
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">البلاغات المرفوضة</p>
              <h2 className="text-2xl font-bold text-gray-900 mt-1">
                {stats.rejectedReports}
              </h2>
            </div>
            <div className="p-3 rounded-xl bg-red-50 text-red-600">
              <FiX className="text-2xl" />
            </div>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 flex items-center gap-2">
            <FiAlertTriangle />
            {error}
          </div>
        )}

        {/* REPORTS CONTAINER */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-5 border-b border-gray-200 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg text-gray-900">جميع البلاغات</h2>
              <p className="text-sm text-gray-500 mt-1">
                {reports.length} بلاغ
              </p>
            </div>
            <FiFlag className="text-xl text-blue-600" />
          </div>

          {isLoading ? (
            <div className="flex justify-center p-12">
              <span className="loading loading-spinner loading-lg text-blue-600" />
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-gray-400">
              <FiInbox className="text-5xl mb-3" />
              <p className="font-semibold text-gray-500">
                لا توجد بلاغات حالياً
              </p>
            </div>
          ) : (
            <>
              {/* DESKTOP TABLE */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-right">
                  <thead className="bg-gray-50 text-gray-600 text-sm">
                    <tr>
                      <th className="p-4">المُبلّغ</th>
                      <th className="p-4">المستخدم المُبلّغ عنه</th>
                      <th className="p-4">العنصر</th>
                      <th className="p-4">تاريخ البلاغ</th>
                      <th className="p-4">الحالة</th>
                      <th className="p-4">التفاصيل</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {reports.map((report) => (
                      <tr key={report.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar user={report.reporter} />
                            <div>
                              <p className="font-semibold text-gray-900">
                                {report.reporter?.name || "محذوف"}
                              </p>
                              <p className="text-xs text-gray-500">
                                {report.reporter?.email || ""}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <Avatar user={report.reportedUser} />
                            <span className="font-medium text-gray-800">
                              {report.reportedUser?.name || "محذوف"}
                            </span>
                          </div>
                        </td>

                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <ItemThumb item={report.item} />
                            <span className="font-medium text-gray-800">
                              {report.item?.name || "محذوف"}
                            </span>
                          </div>
                        </td>

                        <td className="p-4 text-gray-600">
                          {formatDate(report.createdAt)}
                        </td>

                        <td className="p-4">
                          <ReportStatus status={report.status} />
                        </td>

                        <td className="p-4">
                          <button
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                            onClick={() => setSelectedReport(report)}
                            title="عرض التفاصيل"
                          >
                            <FiEye className="text-lg" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* MOBILE CARDS */}
              <div className="md:hidden divide-y divide-gray-200">
                {reports.map((report) => (
                  <div key={report.id} className="p-4 space-y-4">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-center gap-3">
                        <Avatar user={report.reporter} />
                        <div>
                          <p className="font-semibold text-gray-900">
                            {report.reporter?.name || "محذوف"}
                          </p>
                          <p className="text-xs text-gray-500">المُبلّغ</p>
                        </div>
                      </div>

                      <ReportStatus status={report.status} />
                    </div>

                    <div className="flex items-center gap-3">
                      <Avatar user={report.reportedUser} />
                      <div>
                        <p className="font-medium text-gray-800">
                          {report.reportedUser?.name || "محذوف"}
                        </p>
                        <p className="text-xs text-gray-500">
                          المستخدم المُبلّغ عنه
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <ItemThumb item={report.item} />
                      <div>
                        <p className="font-medium text-gray-800">
                          {report.item?.name || "محذوف"}
                        </p>
                        <p className="text-xs text-gray-500">
                          العنصر المُبلّغ عنه
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">
                        {formatDate(report.createdAt)}
                      </span>

                      <button
                        className="px-3 py-2 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 text-sm font-semibold flex items-center gap-2"
                        onClick={() => setSelectedReport(report)}
                      >
                        <FiEye />
                        عرض التفاصيل
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* DETAILS MODAL */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white text-gray-900 w-full max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">

            <div className="flex items-center justify-between p-5 border-b border-gray-200">
              <h3 className="font-bold text-lg flex items-center gap-2 text-gray-900">
                <FiFlag className="text-blue-600" />
                تفاصيل البلاغ
              </h3>

              <button
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
                onClick={closeModal}
              >
                <FiX className="text-xl" />
              </button>
            </div>

            <div className="p-5 space-y-5">

              <div>
                <p className="text-sm text-gray-500 mb-2">المُبلّغ</p>
                <div className="flex items-center gap-3">
                  <Avatar user={selectedReport.reporter} />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {selectedReport.reporter?.name || "محذوف"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedReport.reporter?.email || ""}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">
                  المستخدم المُبلّغ عنه
                </p>
                <div className="flex items-center gap-3">
                  <Avatar user={selectedReport.reportedUser} />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {selectedReport.reportedUser?.name || "محذوف"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedReport.reportedUser?.email || ""}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">
                  العنصر المُبلّغ عنه
                </p>
                <div className="flex items-center gap-3">
                  <ItemThumb item={selectedReport.item} />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {selectedReport.item?.name || "محذوف"}
                    </p>
                    <p className="text-sm text-gray-500">
                      {selectedReport.item?.location || ""}
                    </p>
                    <div className="mt-1">
                      <ItemStatus status={selectedReport.item?.status} />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">وصف البلاغ</p>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-gray-800 leading-relaxed">
                  {selectedReport.description || "لا يوجد وصف"}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">تاريخ البلاغ</p>
                  <p className="font-medium text-gray-900">
                    {formatDate(selectedReport.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">حالة البلاغ</p>
                  <ReportStatus status={selectedReport.status} />
                </div>
              </div>

              {actionError && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 flex items-center gap-2">
                  <FiAlertTriangle />
                  {actionError}
                </div>
              )}
            </div>

            <div className="p-5 border-t border-gray-200 flex flex-wrap justify-end gap-3">
              <button
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100 font-semibold"
                onClick={closeModal}
              >
                إغلاق
              </button>

              {selectedReport.status === "pending" && (
                <>
                  <button
                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 font-semibold flex items-center gap-2"
                    disabled={processing}
                    onClick={() =>
                      updateReportStatus(selectedReport.id, "rejected")
                    }
                  >
                    <FiX />
                    رفض البلاغ
                  </button>

                  <button
                    className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50 font-semibold flex items-center gap-2"
                    disabled={processing}
                    onClick={() =>
                      updateReportStatus(selectedReport.id, "reviewed")
                    }
                  >
                    <FiCheckCircle />
                    قبول البلاغ
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReportsPage;
