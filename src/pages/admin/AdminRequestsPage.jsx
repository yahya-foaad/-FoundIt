import React, { useState } from "react";
import { useAdminReports } from "../../context/adminReportsContext.jsx";

const STATUS = {
  pending: { label: "قيد المراجعة", className: "badge-warning" },
  approved: { label: "تمت الموافقة", className: "badge-success" },
  rejected: { label: "مرفوض", className: "badge-error" },
};

const StatusBadge = ({ status }) => {
  const { label, className } = STATUS[status] || STATUS.pending;
  return (
    <span className={`badge whitespace-nowrap ${className}`}>{label}</span>
  );
};

const ItemInfo = ({ report }) => (
  <div className="flex items-center gap-3">
    <div className="avatar">
      <div className="mask mask-squircle h-12 w-12">
        <img src={report.img} alt={report.name} />
      </div>
    </div>
    <div className="font-bold">{report.name}</div>
  </div>
);

const Actions = ({ report, onRequestAction, className = "" }) => {
  const isPending = report.status !== "approved" && report.status !== "rejected";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button type="button" className="btn btn-ghost btn-xs md:btn-sm">
        التفاصيل
      </button>
      {isPending && (
        <>
          <button
            type="button"
            onClick={() => onRequestAction(report, "approved")}
            className="btn btn-success btn-xs md:btn-sm text-white"
          >
            موافقة
          </button>
          <button
            type="button"
            onClick={() => onRequestAction(report, "rejected")}
            className="btn btn-error btn-xs md:btn-sm text-white"
          >
            رفض
          </button>
        </>
      )}
    </div>
  );
};

const ReportsTable = () => {
  const { reports, setReports, isLoading, error } = useAdminReports();
  const [pendingAction, setPendingAction] = useState(null);

  const handleOpenActionModal = (report, status) => {
    setPendingAction({ report, status });
  };

  const handleCloseActionModal = () => {
    setPendingAction(null);
  };

  const handleConfirmAction = () => {
    if (!pendingAction) return;
    const { report, status } = pendingAction;

    setReports((prevReports) =>
      prevReports.map((item) =>
        item.id === report.id ? { ...item, status } : item
      )
    );
    setPendingAction(null);
   
  };

  return (
    <main
      dir="rtl"
      lang="ar"
      data-theme="light"
      className="min-h-screen space-y-6 bg-slate-50 p-4 font-['Cairo',sans-serif] sm:p-6"
    >
      <header className="text-start">
        <h1 className="text-2xl font-bold text-slate-900">إدارة البلاغات</h1>
        <p className="mt-1 text-sm text-slate-600">
          مراجعة طلبات نشر المعثورات واتخاذ الإجراءات المناسبة
        </p>
      </header>


      {/* DaisyUI Confirmation Modal */}
      {pendingAction && (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-report-action-title"
        >
          <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
            <h3
              id="confirm-report-action-title"
              className="text-lg font-bold text-slate-900"
            >
              {pendingAction.status === "approved"
                ? "تأكيد الموافقة على البلاغ"
                : "تأكيد رفض البلاغ"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              هل أنت متأكد من{" "}
              {pendingAction.status === "approved" ? "الموافقة على" : "رفض"} بلاغ{" "}
              <span className="font-bold text-slate-900">
                {pendingAction.report.name}
              </span>
              ؟ لا يمكن التراجع عن هذا الإجراء.
            </p>

            <div className="modal-action mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCloseActionModal}
              >
                إلغاء
              </button>
              <button
                type="button"
                className={`btn text-white ${
                  pendingAction.status === "approved"
                    ? "btn-success"
                    : "btn-error"
                }`}
                onClick={handleConfirmAction}
              >
                {pendingAction.status === "approved"
                  ? "نعم، وافق على البلاغ"
                  : "نعم، ارفض البلاغ"}
              </button>
            </div>
          </div>
          <div className="modal-backdrop" onClick={handleCloseActionModal} />
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-12">
          <span className="loading loading-spinner loading-lg text-primary" />
        </div>
      ) : (
        <>
          {/* Mobile: cards */}
          <div className="grid gap-4 md:hidden">
            {reports.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
                لا توجد بلاغات حالياً
              </p>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className="card border border-slate-200 bg-white shadow-sm"
                >
                  <div className="card-body gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <ItemInfo report={report} />
                      <StatusBadge status={report.status} />
                    </div>

                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="opacity-60">العاثر: </span>
                        <span className="font-medium">{report.finder}</span>
                      </p>
                      <p>
                        <span className="opacity-60">المكان: </span>
                        {report.place}
                        <span className="badge badge-ghost badge-sm mr-2">
                          {report.spot}
                        </span>
                      </p>
                      <p>
                        <span className="opacity-60">التاريخ: </span>
                        {report.date}
                      </p>
                    </div>

                    <div className="card-actions">
                      <Actions
                        report={report}
                        onRequestAction={handleOpenActionModal}
                        className="w-full [&>button]:flex-1"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Tablet / desktop: table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
            <table className="table table-zebra w-full border-collapse">
              <thead className="border-b border-slate-200 bg-slate-100/80 text-slate-700">
                <tr>
                  <th className="border-e border-slate-200">الاسم</th>
                  <th className="border-e border-slate-200">العاثر</th>
                  <th className="border-e border-slate-200">مكان العثور</th>
                  <th className="hidden border-e border-slate-200 lg:table-cell">
                    تاريخ العثور
                  </th>
                  <th className="border-e border-slate-200">الحالة</th>
                  <th>الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center opacity-60">
                      لا توجد بلاغات حالياً
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50">
                      <td className="border-e border-slate-200">
                        <ItemInfo report={report} />
                      </td>
                      <td className="border-e border-slate-200 font-medium whitespace-nowrap">
                        {report.finder}
                      </td>
                      <td className="border-e border-slate-200">
                        {report.place}
                        <br />
                        
                      </td>
                      <td className="hidden border-e border-slate-200 whitespace-nowrap lg:table-cell">
                        {report.date}
                      </td>
                      <td className="border-e border-slate-200">
                        <StatusBadge status={report.status} />
                      </td>
                      <td>
                        <Actions
                          report={report}
                          onRequestAction={handleOpenActionModal}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </main>
  );
};

export default ReportsTable;