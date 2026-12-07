import { useRef, useState } from "react";
import {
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
import { useAdminReports } from "../../context/adminReportsContext";

/* ---------- status helpers ---------- */

const REPORT_STATUS = {
  pending: { label: "قيد المراجعة", badge: "badge-warning" },
  reviewed: { label: "تم قبول البلاغ", badge: "badge-success" },
  rejected: { label: "تم رفض البلاغ", badge: "badge-error" },
};

const getReportStatus = (status) =>
  REPORT_STATUS[status] ?? { label: "غير معروف", badge: "badge-ghost" };

const getItemStatus = (status) => {
  switch (status) {
    case "approved":
      return { label: "منشور", badge: "badge-success" };
    case "rejected":
      return { label: "معلق", badge: "badge-error" };
    case "review":
    case "pending":
      return { label: "قيد المراجعة", badge: "badge-warning" };
    default:
      return { label: status ?? "غير معروف", badge: "badge-ghost" };
  }
};

const getUserStatus = (status) => {
  switch (status) {
    case "active":
      return { label: "نشط", badge: "badge-success" };
    case "inactive":
      return { label: "محظور من النشر", badge: "badge-error" };
    default:
      return { label: status ?? "غير معروف", badge: "badge-ghost" };
  }
};

/* ---------- small building blocks ---------- */

// round avatar, falls back to the first letter when there is no picture
function UserAvatar({ src, name, size = "h-10 w-10" }) {
  if (src) {
    return (
      <div className="avatar shrink-0">
        <div className={`${size} rounded-full`}>
          <img src={src} alt={name ?? ""} />
        </div>
      </div>
    );
  }

  return (
    <div className="avatar avatar-placeholder shrink-0">
      <div className={`${size} rounded-full bg-primary/10 text-primary`}>
        <span className="font-bold">{name?.charAt(0)}</span>
      </div>
    </div>
  );
}

// square item picture, falls back to an icon
function ItemThumb({ src, name, size = "h-10 w-10" }) {
  if (src) {
    return (
      <img
        src={src}
        alt={name ?? ""}
        className={`${size} shrink-0 rounded-lg object-cover`}
      />
    );
  }

  return (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-lg bg-base-200 text-base-content/40`}
    >
      <FiBox />
    </div>
  );
}

function SectionTitle({ icon: Icon, children }) {
  return (
    <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-base-content/70">
      <Icon />
      {children}
    </h3>
  );
}
const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};
/* ---------- page ---------- */

export default function AdminReportsPage() {
  const {
    reports = [],
    stats,
    updateReportStatus,
    isLoading,
    error,
  } = useAdminReports();

  const [selectedId, setSelectedId] = useState(null);
  // which action is running: null | "reviewed" | "rejected"
  const [processing, setProcessing] = useState(null);
  const [actionError, setActionError] = useState("");
  const dialogRef = useRef(null);

  // read from the list so the modal always shows the latest status
  const selectedReport = reports.find((r) => r.id === selectedId) ?? null;

  const pendingCount = stats?.pendingReports ?? 0;
  const reviewedCount = stats?.completedReports ?? 0;

  const openDetails = (report) => {
    setActionError("");
    setSelectedId(report.id);
    dialogRef.current?.showModal();
  };

  const closeDetails = () => dialogRef.current?.close();

  // "reviewed" = accept the report and apply the action,
  // "rejected" = dismiss it without touching the user or the item
  const decide = async (status) => {
    if (!selectedReport || processing) return;

    setProcessing(status);
    setActionError("");

    try {
      await updateReportStatus(selectedReport.id, status);
      closeDetails();
    } catch (err) {
      console.error("Failed to update report:", err);
      setActionError("تعذر تنفيذ الإجراء، حاول مرة أخرى.");
    } finally {
      setProcessing(null);
    }
  };

  const errorMessage =
    typeof error === "string"
      ? error
      : error?.message || "حدث خطأ أثناء تحميل البلاغات.";

  const selectedStatus = selectedReport
    ? getReportStatus(selectedReport.status)
    : null;

  return (
    <div dir="rtl" className="min-h-screen bg-base-200 p-3 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <header className="mb-5 sm:mb-7">
          <h1 className="flex items-center gap-3 text-xl font-extrabold text-base-content sm:text-2xl">
            <FiFlag className="text-primary" />
            مراجعة البلاغات
          </h1>

          <p className="mt-2 text-sm text-base-content/60">
            مراجعة بلاغات المستخدمين واتخاذ الإجراءات المناسبة.
          </p>
        </header>

        {error && (
          <div role="alert" className="alert alert-error alert-soft mb-5">
            <FiAlertTriangle className="shrink-0" size={20} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Statistics */}
        <div className="stats stats-vertical sm:stats-horizontal mb-5 w-full border border-base-300 bg-base-100 shadow-sm sm:mb-6">
          <div className="stat">
            <div className="stat-figure text-warning">
              <FiAlertTriangle size={28} />
            </div>
            <div className="stat-title">البلاغات قيد المراجعة</div>
            <div className="stat-value text-warning">{pendingCount}</div>
          </div>

          <div className="stat">
            <div className="stat-figure text-success">
              <FiCheckCircle size={28} />
            </div>
            <div className="stat-title">البلاغات التي تمت مراجعتها</div>
            <div className="stat-value text-success">{reviewedCount}</div>
          </div>
        </div>

        {/* Reports list */}
        <section className="overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-base-300 p-4 sm:p-5">
            <h2 className="font-bold text-base-content">قائمة البلاغات</h2>

            <span className="badge badge-primary badge-soft">
              {reports.length} بلاغ
            </span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-base-content/60">
              <span className="loading loading-spinner loading-md" />
              جارٍ تحميل البلاغات...
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-base-content/50">
              <FiInbox size={36} />
              لا توجد بلاغات حالياً.
            </div>
          ) : (
            <>
              {/* Desktop / tablet: table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="table">
                  <thead>
                    <tr className="text-base-content/60">
                      <th>مقدم البلاغ</th>
                      <th>الغرض المُبلغ عنه</th>
                      <th>المستخدم المُبلغ عنه</th>
                      <th>التاريخ</th>
                      <th>الحالة</th>
                      <th>التفاصيل</th>
                    </tr>
                  </thead>

                  <tbody>
                    {reports.map((report) => {
                      const statusInfo = getReportStatus(report.status);

                      return (
                        <tr key={report.id} className="hover:bg-base-200/50">
                          <td>
                            <div className="flex items-center gap-3">
                              <UserAvatar
                                src={report.reporter?.avatar?.imgUrl}
                                name={report.reporter?.name ?? "محذوف"}
                              />
                              <div className="min-w-0">
                                <div className="font-bold text-base-content">
                                  {report.reporter?.name ?? "محذوف"}
                                </div>
                                <div
                                  dir="ltr"
                                  className="max-w-52 truncate text-end text-xs text-base-content/50"
                                >
                                  {report.reporter?.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td>
                            <div className="flex items-center gap-3">
                              <ItemThumb
                                src={report.item?.image_url}
                                name={report.item?.name ?? "محذوف"}
                              />
                              <span className="font-semibold text-base-content">
                                {report.item?.name ?? "محذوف"}
                              </span>
                            </div>
                          </td>

                          <td className="font-semibold text-base-content">
                            {report.founder?.name ?? "محذوف"}
                          </td>

                          <td className="whitespace-nowrap text-sm text-base-content/70">
                            {formatDate(report.createdAt)}
                          </td>

                          <td>
                            <span
                              className={`badge badge-soft whitespace-nowrap ${statusInfo.badge}`}
                            >
                              {statusInfo.label}
                            </span>
                          </td>

                          <td>
                            <button
                              type="button"
                              onClick={() => openDetails(report)}
                              className="btn btn-soft btn-primary btn-sm gap-2"
                            >
                              <FiEye />
                              عرض البلاغ
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile: one card per report */}
              <ul className="space-y-3 p-3 md:hidden">
                {reports.map((report) => {
                  const statusInfo = getReportStatus(report.status);

                  return (
                    <li
                      key={report.id}
                      className="space-y-4 rounded-xl border border-base-300 bg-base-100 p-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`badge badge-soft ${statusInfo.badge}`}
                        >
                          {statusInfo.label}
                        </span>
                        <span className="text-xs text-base-content/60">
                          {formatDate(report.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <UserAvatar
                          src={report.reporter?.avatar?.imgUrl}
                          name={report.reporter?.name ?? "محذوف"}
                          size="h-11 w-11"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-base-content/50">
                            مقدم البلاغ
                          </p>
                          <p className="truncate font-bold text-base-content">
                            {report.reporter?.name ?? "محذوف"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <ItemThumb
                          src={report.item?.image_url}
                          name={report.item?.name ?? "محذوف"}
                          size="h-11 w-11"
                        />
                        <div className="min-w-0">
                          <p className="text-xs text-base-content/50">
                            الغرض المُبلغ عنه
                          </p>
                          <p className="truncate font-semibold text-base-content">
                            {report.item?.name ?? "محذوف"}
                          </p>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-base-content/50">
                          المستخدم المُبلغ عنه
                        </p>
                        <p className="font-semibold text-base-content">
                          {report.founder?.name ?? "محذوف"}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => openDetails(report)}
                        className="btn btn-soft btn-primary btn-block"
                      >
                        <FiEye />
                        عرض البلاغ
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      </div>

      {/* Report details: bottom sheet on phones, centered modal from sm up */}
      <dialog
        ref={dialogRef}
        className="modal modal-bottom sm:modal-middle"
        aria-labelledby="report-modal-title"
      >
        <div className="modal-box flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden p-0">
          {selectedReport && (
            <>
              {/* Header */}
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-base-300 p-4 sm:p-5">
                <div className="min-w-0">
                  <h2
                    id="report-modal-title"
                    className="text-lg font-extrabold text-base-content sm:text-xl"
                  >
                    تفاصيل البلاغ
                  </h2>

                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={`badge badge-soft ${selectedStatus.badge}`}>
                      {selectedStatus.label}
                    </span>
                    {selectedReport.createdAt  && (
                      <span className="text-xs text-base-content/60">
                        {formatDate(selectedReport.createdAt)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeDetails}
                  className="btn btn-circle btn-ghost btn-sm"
                  aria-label="إغلاق"
                >
                  <FiX size={20} />
                </button>
              </div>

              {/* Body (scrolls, header and buttons stay in view) */}
              <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
                {/* Reporter */}
                <div className="rounded-xl bg-base-200 p-4">
                  <SectionTitle icon={FiFlag}>مقدم البلاغ</SectionTitle>

                  <div className="flex items-center gap-3">
                    <UserAvatar
                      src={selectedReport.reporter?.avatar?.imgUrl}
                      name={selectedReport.reporter?.name ?? "محذوف"}
                      size="h-11 w-11"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-bold text-base-content">
                        {selectedReport.reporter?.name ?? "محذوف"}
                      </p>
                      <p
                        dir="ltr"
                        className="truncate text-end text-sm text-base-content/50"
                      >
                        {selectedReport.reporter?.email}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <SectionTitle icon={FiAlertTriangle}>وصف المشكلة</SectionTitle>

                  <div className="min-h-24 whitespace-pre-wrap break-words rounded-xl border border-base-300 bg-base-200 p-4 text-sm leading-8 text-base-content">
                    {selectedReport.description}
                  </div>
                </div>

                {/* Item */}
                <div>
                  <SectionTitle icon={FiBox}>الغرض المُبلغ عنه</SectionTitle>

                  <div className="flex items-center gap-3 rounded-xl border border-base-300 p-3">
                    <ItemThumb
                      src={selectedReport.item?.image_url}
                      name={selectedReport.item?.name ?? "محذوف"}
                      size="h-16 w-16"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold text-base-content">
                        {selectedReport.item?.name ?? "محذوف"}
                      </p>
                      <span
                        className={`badge badge-soft badge-sm mt-2 ${
                          getItemStatus(selectedReport.item?.status).badge
                        }`}
                      >
                        {getItemStatus(selectedReport.item?.status).label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Reported user */}
                <div>
                  <SectionTitle icon={FiUser}>المستخدم المُبلغ عنه</SectionTitle>

                  <div className="rounded-xl border border-base-300 p-4">
                    <p className="font-bold text-base-content">
                      {selectedReport.founder?.name ?? "محذوف"}
                    </p>
                    <p
                      dir="ltr"
                      className="truncate text-end text-sm text-base-content/50"
                    >
                      {selectedReport.founder?.email}
                    </p>
                    <span
                      className={`badge badge-soft badge-sm mt-2 ${
                        getUserStatus(selectedReport.founder?.status).badge
                      }`}
                    >
                      {getUserStatus(selectedReport.founder?.status).label}
                    </span>
                  </div>
                </div>

                {/* Decision information */}
                {selectedReport.status === "pending" ? (
                  <div role="alert" className="alert alert-soft alert-warning items-start">
                    <FiShield className="mt-1 shrink-0" size={20} />
                    <div>
                      <h4 className="font-bold">الإجراء الإداري</h4>
                      <p className="mt-1 text-sm leading-7">
                        عند قبول البلاغ، سيتم حظر المستخدم من النشر، وسيتم
                        تعليق المنشور المرتبط بالبلاغ.
                      </p>
                    </div>
                  </div>
                ) : selectedReport.status === "reviewed" ? (
                  <div role="alert" className="alert alert-soft alert-success items-start">
                    <FiCheckCircle className="mt-1 shrink-0" size={20} />
                    <div>
                      <h4 className="font-bold">تم قبول البلاغ</h4>
                      <p className="mt-1 text-sm leading-7">
                        تم حظر المستخدم من النشر وتعليق المنشور.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div role="alert" className="alert alert-soft alert-error items-start">
                    <FiX className="mt-1 shrink-0" size={20} />
                    <div>
                      <h4 className="font-bold">تم رفض البلاغ</h4>
                      <p className="mt-1 text-sm leading-7">
                        تم رفض البلاغ، ولم يتم تطبيق أي إجراء على المستخدم أو
                        المنشور.
                      </p>
                    </div>
                  </div>
                )}

                {actionError && (
                  <div role="alert" className="alert alert-error">
                    <FiAlertTriangle className="shrink-0" size={20} />
                    <span>{actionError}</span>
                  </div>
                )}
              </div>

              {/* Footer: stacked and full width on phones, one row from sm up */}
              <div className="flex shrink-0 flex-col gap-2 border-t border-base-300 bg-base-100 p-4 sm:flex-row sm:p-5">
                {selectedReport.status === "pending" && (
                  <>
                    {/* Accept: bans the user and suspends the item */}
                    <button
                      type="button"
                      onClick={() => decide("reviewed")}
                      disabled={Boolean(processing)}
                      className="btn btn-error w-full sm:flex-1"
                    >
                      {processing === "reviewed" ? (
                        <span className="loading loading-spinner loading-sm" />
                      ) : (
                        <FiCheckCircle />
                      )}
                      تأكيد البلاغ واتخاذ الإجراء
                    </button>

                    {/* Dismiss: no action on the user or the item */}
                    <button
                      type="button"
                      onClick={() => decide("rejected")}
                      disabled={Boolean(processing)}
                      className="btn btn-outline w-full sm:flex-1"
                    >
                      {processing === "rejected" ? (
                        <span className="loading loading-spinner loading-sm" />
                      ) : (
                        <FiX />
                      )}
                      رفض البلاغ
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={closeDetails}
                  className="btn btn-ghost w-full sm:flex-1"
                >
                  إغلاق
                </button>
              </div>
            </>
          )}
        </div>

        {/* click outside the box to close */}
        <form method="dialog" className="modal-backdrop">
          <button aria-label="إغلاق">إغلاق</button>
        </form>
      </dialog>
    </div>
  );
}