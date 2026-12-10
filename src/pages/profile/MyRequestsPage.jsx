
import { Link } from "react-router-dom";
import { useState } from "react";
import { useUserRequests } from "../../context/userRequestsContext.jsx";

const statusMap = {
  review: { label: "قيد المراجعة", className: "badge-warning" },
  approved: { label: "تمت الموافقة", className: "badge-success" },
  rejected: { label: "مرفوض", className: "badge-error" },
};

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("ar-EG-u-nu-latn", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

const MyRequestsPage = () => {
  const {
    myRequests: requests = [],
    deleteMyRequest,
    isLoading,
  } = useUserRequests();

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleDelete = async () => {
    if (!selectedRequest || isDeleting) return;

    try {
      setIsDeleting(true);
      setDeleteError("");

      const requestId = selectedRequest._id || selectedRequest.id;

      await deleteMyRequest(requestId);

      setSelectedRequest(null);
      document.getElementById("delete_modal")?.close();
    } catch (error) {
      setDeleteError(error.message || "حدث خطأ أثناء حذف الطلب");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-5xl mx-auto px-4 py-6">
      <div className="overflow-x-auto rounded-box border border-base-200">
        <table className="table table-zebra">
          <thead>
            <tr>
              <th>الاسم</th>
              <th className="hidden sm:table-cell">مكان العثور</th>
              <th className="hidden lg:table-cell">تاريخ العثور</th>
              <th>الحالة</th>
              <th>الإجراءات</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={5} className="text-center py-6">
                  جاري تحميل الطلبات...
                </td>
              </tr>
            ) : requests.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-6 opacity-60">
                  لا توجد طلبات
                </td>
              </tr>
            ) : (
              requests.map((request) => {
                const status = statusMap[request.status];

                return (
                  <tr key={request._id || request.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">
                          <div className="mask mask-squircle h-10 w-10 md:h-12 md:w-12">
                            <img
                              src={request.image?.[0]?.imgUrl || ""}
                              alt={request.name || "الغرض"}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="font-bold">
                            {request.name || "غرض غير معروف"}
                          </div>

                          <div className="text-xs opacity-60 sm:hidden">
                            {request.location} - {request.place}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="hidden sm:table-cell">
                      {request.location}
                      <br />
                      <span className="badge badge-ghost badge-sm">
                        {request.place}
                      </span>
                    </td>

                    <td className="hidden lg:table-cell whitespace-nowrap">
                      {request.date ? formatDate(request.date) : "-"}
                    </td>

                    <td>
                      <span
                        className={`badge ${status?.className || "badge-ghost"} whitespace-nowrap`}
                      >
                        {status?.label || request.status}
                      </span>
                    </td>

                    <td>
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/items/${request._id || request.id}`}
                          className="btn btn-ghost btn-xs"
                        >
                          التفاصيل
                        </Link>

                        <Link
                          to={`/profile/requests/edit/${request._id || request.id}`}
                          className="btn btn-outline btn-xs"
                        >
                          تعديل
                        </Link>

                        <button
                          className="btn btn-error btn-outline btn-xs"
                          onClick={() => {
                            setSelectedRequest(request);
                            setDeleteError("");
                            document
                              .getElementById("delete_modal")
                              ?.showModal();
                          }}
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Delete confirmation modal */}
      <dialog id="delete_modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg">حذف الطلب</h3>

          <p className="py-4">
            هل أنت متأكد من حذف هذا الطلب؟
          </p>

          {deleteError && (
            <div className="alert alert-error mb-3">
              {deleteError}
            </div>
          )}

          <div className="modal-action">
            <form method="dialog" className="flex gap-2">
              <button className="btn" disabled={isDeleting}>
                إلغاء
              </button>

              <button
                type="button"
                className="btn btn-error text-white"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "جاري الحذف..." : "حذف"}
              </button>
            </form>
          </div>
        </div>

        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>
    </div>
  );
};

export default MyRequestsPage;