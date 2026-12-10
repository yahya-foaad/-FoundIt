
import React, { useRef ,useState } from "react";
import { useAdminRequests } from "../../context/adminRequestsContext.jsx";

const STATUS = {
  review: { label: "قيد المراجعة", className: "badge-warning" },
  approved: { label: "تمت الموافقة", className: "badge-success" },
  rejected: { label: "مرفوض", className: "badge-error" },
};

const StatusBadge = ({ status }) => {
  const { label, className } = STATUS[status] || STATUS.review;

  return (
    <span className={`badge whitespace-nowrap ${className}`}>
      {label}
    </span>
  );
};

const ItemInfo = ({ request }) => (
  <div className="flex items-center gap-3">
    <div className="avatar">
      <div className="mask mask-squircle h-12 w-12">
        <img
          src={request.image?.[0]?.imgUrl || ""}
          alt={request.name}
        />
      </div>
    </div>
    <div className="font-bold">{request.name}</div>
  </div>
);

const Actions = ({
  request,
  onRequestAction,
  onShowDetails,
  className = "",
}) => {  const isPending = request.status === "review";

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
  type="button"
  onClick={() => onShowDetails(request)}
  className="btn btn-ghost btn-xs md:btn-sm"
>
  التفاصيل
</button>

      {isPending && (
        <>
          <button
            type="button"
            onClick={() => onRequestAction(request, "approved")}
            className="btn btn-success btn-xs md:btn-sm text-white"
          >
            موافقة
          </button>

          <button
            type="button"
            onClick={() => onRequestAction(request, "rejected")}
            className="btn btn-error btn-xs md:btn-sm text-white"
          >
            رفض
          </button>
        </>
      )}
    </div>
  );
};
const formatDate = (date) => {
  if (!date) return "";

  return new Date(date).toLocaleDateString("ar-EG-u-nu-latn", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
};
const RequestsTable = () => {
 const {
  requests = [],
  getSingleRequestDetail,
  updateRequestStatus,
  isLoading,
  error,
} = useAdminRequests();

  const [pendingAction, setPendingAction] = useState(null);
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  const detailsRef = useRef(null);

  // Get selected request from context
  const selectedRequest = selectedRequestId
    ? getSingleRequestDetail(selectedRequestId)
    : null;

  // Open details modal
  const handleOpenDetails = (request) => {
    setSelectedRequestId(request._id || request.id);
    detailsRef.current?.showModal();
  };
  const handleOpenActionModal = (request, status) => {
    setPendingAction({ request, status });
  };

  const handleCloseActionModal = () => {
    setPendingAction(null);
  };

 const handleConfirmAction = async () => {
  if (!pendingAction) return;

  const { request, status } = pendingAction;

  try {
    await updateRequestStatus(
      request._id || request.id,
      status
    );

    setPendingAction(null);
  } catch (error) {
    console.error("Update request status error:", error);
    alert(error.message || "حدث خطأ أثناء تحديث حالة الطلب");
  }
};

  return (
    <main
      dir="rtl"
      lang="ar"
      data-theme="light"
      className="min-h-screen space-y-6 bg-slate-50 p-4 font-['Cairo',sans-serif] sm:p-6"
    >
      <header className="text-start">
        <h1 className="text-2xl font-bold text-slate-900">
          إدارة الطلبات
        </h1>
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
          aria-labelledby="confirm-request-action-title"
        >
          <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
            <h3
              id="confirm-request-action-title"
              className="text-lg font-bold text-slate-900"
            >
              {pendingAction.status === "approved"
                ? "تأكيد الموافقة على الطلب"
                : "تأكيد رفض الطلب"}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              هل أنت متأكد من{" "}
              {pendingAction.status === "approved" ? "الموافقة على" : "رفض"}{" "}
              طلب{" "}
              <span className="font-bold text-slate-900">
                {pendingAction.request.name}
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
                  ? "نعم، وافق على الطلب"
                  : "نعم، ارفض الطلب"}
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={handleCloseActionModal}
          />
        </div>
      )}
{/* Request Details Modal */}
<dialog
  ref={detailsRef}
  className="modal"
  aria-labelledby="request-details-title"
>
  <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
    {selectedRequest && (
      <>
        {/* Item Image and Name */}
        <div className="flex items-center gap-4">
          {selectedRequest.image?.[0]?.imgUrl ? (
            <div className="avatar">
              <div className="w-16 rounded-full">
                <img
                  src={selectedRequest.image[0].imgUrl}
                  alt={selectedRequest.name}
                  className="h-16 w-16 rounded-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="avatar avatar-placeholder">
              <div className="w-16 rounded-full bg-indigo-100 text-indigo-700">
                <span className="text-2xl font-bold">
                  {selectedRequest.name?.charAt(0)}
                </span>
              </div>
            </div>
          )}

          <div className="min-w-0">
            <h3
              id="request-details-title"
              className="truncate text-lg font-bold text-slate-900"
            >
              {selectedRequest.name}
            </h3>

            <StatusBadge status={selectedRequest.status} />
          </div>
        </div>

        {/* Request Information */}
        <dl className="mt-4 divide-y divide-slate-200">
          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">
              العاثر
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {selectedRequest.user?.name || "غير معروف"}
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">
              مكان العثور
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {selectedRequest.place || "—"}
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">
              الموقع بالتفصيل
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {selectedRequest.location || "—"}
            </dd>
          </div>

          <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-slate-500">
              تاريخ العثور
            </dt>
            <dd className="text-sm font-medium text-slate-900">
              {selectedRequest.date
                ? new Date(selectedRequest.date).toLocaleDateString(
                    "ar-EG",
                    {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      timeZone: "UTC",
                    }
                  )
                : "—"}
            </dd>
          </div>
        </dl>
      </>
    )}

    <div className="modal-action">
      <form method="dialog">
        <button className="btn">إغلاق</button>
      </form>
    </div>
  </div>

  {/* Click outside to close */}
  <form method="dialog" className="modal-backdrop">
    <button aria-label="إغلاق">إغلاق</button>
  </form>
</dialog>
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
            {requests.length === 0 ? (
              <p className="rounded-2xl border border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
                لا توجد طلبات حالياً
              </p>
            ) : (
              requests.map((request) => (
                <div
                  key={request._id || request.id}
                  className="card border border-slate-200 bg-white shadow-sm"
                >
                  <div className="card-body gap-3 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <ItemInfo request={request} />
                      <StatusBadge status={request.status} />
                    </div>

                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="opacity-60">العاثر: </span>
                        <span className="font-medium">
                          {request.user?.name || "غير معروف"}
                        </span>
                      </p>

                      <p>
                        <span className="opacity-60">المكان: </span>
                        {request.place}
                        <span className="badge badge-ghost badge-sm mr-2">
                          {request.location}
                        </span>
                      </p>

                      <p>
                        <span className="opacity-60">التاريخ: </span>
                        {formatDate(request.date)}
                      </p>
                    </div>

                    <div className="card-actions">
                      <Actions
                        request={request}
                        onShowDetails={handleOpenDetails}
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
                {requests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center opacity-60">
                      لا توجد طلبات حالياً
                    </td>
                  </tr>
                ) : (
                  requests.map((request) => (
                    <tr
                      key={request._id || request.id}
                      className="hover:bg-slate-50"
                    >
                      <td className="border-e border-slate-200">
                        <ItemInfo request={request} />
                      </td>

                      <td className="border-e border-slate-200 font-medium whitespace-nowrap">
                        {request.user?.name || "غير معروف"}
                      </td>

                      <td className="border-e border-slate-200">
                        {request.place}
                        <br />
                      </td>

                      <td className="hidden border-e border-slate-200 whitespace-nowrap lg:table-cell">
                        {formatDate(request.date)}
                      </td>

                      <td className="border-e border-slate-200">
                        <StatusBadge status={request.status} />
                      </td>

                      <td>
                        <Actions
                          request={request}
                          onShowDetails={handleOpenDetails}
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

export default RequestsTable;
