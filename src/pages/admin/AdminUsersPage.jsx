
import { useRef, useState } from "react";
import { useAdminUsersOperator } from "../../context/adminUsersOperatorContext";
import StatsCards from "../../layout/adminpanal/StatsCards.jsx";
import { useAuth } from "../auth/AuthContext";
const STATS_CARD = ["totalUsers"];


const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// One label + value line inside the details modal
const InfoRow = ({ label, ltr = false, children }) => (
  <div className="flex items-start justify-between gap-4 py-3">
    <dt className="shrink-0 text-sm text-slate-500">{label}</dt>

    <dd
      dir={ltr ? "ltr" : undefined}
      className="min-w-0 break-all text-sm font-medium text-slate-900"
    >
      {children || "—"}
    </dd>
  </div>
);

const AdminUsersPage = () => {
  // CONTEXT
  const {
    users,
    stats,
    getSingleUserDetail,
    updateUserRole,
    toggleUserStatus,
    deleteUser,
  } = useAdminUsersOperator();

  const [userToDelete, setUserToDelete] = useState(null);
  const [alertMessage, setAlertMessage] = useState("");
  const [selectedUserId, setSelectedUserId] = useState(null);

  const detailsRef = useRef(null);
  const [search, setSearch] = useState("");

const { user } = useAuth();

const currentUserId = String(user?.id || user?._id || "");
  // Get the selected user from the context.
  // This ensures the modal always displays the latest user data.
  const selectedUser = selectedUserId
    ? getSingleUserDetail(selectedUserId)
    : null;

  // Filter users
  const query = search.trim().toLowerCase();

  const filteredUsers = query
    ? users.filter((user) =>
        [user.name, user.phone].some((value) =>
          String(value ?? "")
            .toLowerCase()
            .includes(query),
        ),
      )
    : users;

  // Toggle Admin Permission
  const handleToggleAdmin = async (userId) => {
    if (userId === currentUserId) return;

    const user = getSingleUserDetail(userId);

    if (!user) return;

    const newRole = user.role === "admin" ? "user" : "admin";

    try {
      await updateUserRole(userId, newRole);

      // When connected to the backend:
      // updateUserRole() in the context will send the PATCH request.
      // No additional fetch is needed here.
    } catch (error) {
      console.error("Failed to update user role:", error);
    }
  };

  // Toggle Publishing Permission
  const handleTogglePublishing = async (userId) => {
    const user = getSingleUserDetail(userId);

    if (!user) return;

    const newStatus = user.status === "active" ? "inactive" : "active";

    try {
      await toggleUserStatus(userId, newStatus);

      // When connected to the backend:
      // toggleUserStatus() in the context will send the PATCH request.
      // No additional fetch is needed here.
    } catch (error) {
      console.error("Failed to update user status:", error);
    }
  };

  // Open User Details
  const handleOpenDetails = (user) => {
    setSelectedUserId(user.id);
    detailsRef.current?.showModal();
  };

  // Open Delete Confirmation Modal
  const handleOpenDeleteModal = (user) => {
    if (!user || user.id === currentUserId) return;

    setUserToDelete(user);
  };

  const handleCloseDeleteModal = () => {
    setUserToDelete(null);
  };

  // Confirm User Deletion
  const handleConfirmDelete = async () => {
    if (!userToDelete) return;

    const deletedName = userToDelete.name;

    try {
      await deleteUser(userToDelete.id);

      setUserToDelete(null);
      setAlertMessage(`تم حذف المستخدم "${deletedName}" بنجاح.`);

      // When connected to the backend:
      // deleteUser() in the context will send the DELETE request.
      // No additional fetch is needed here.
    } catch (error) {
      console.error("Failed to delete user:", error);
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
        <h1 className="text-2xl font-bold text-slate-900">إدارة المستخدمين</h1>

        <p className="mt-1 text-sm text-slate-600">
          عرض بيانات المستخدمين المسجلين وحالة طلباتهم
        </p>
      </header>

      {/* Success Alert */}
      {alertMessage && (
        <div role="alert" className="alert alert-success shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 shrink-0 stroke-current"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>

          <span>{alertMessage}</span>

          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setAlertMessage("")}
          >
            إغلاق
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div
          className="modal modal-open"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-user-modal-title"
        >
          <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
            <h3
              id="delete-user-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              تأكيد حذف المستخدم
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              هل أنت متأكد من حذف حساب{" "}
              <span className="font-bold text-slate-900">
                {userToDelete.name}
              </span>{" "}
              ({userToDelete.email})؟ لا يمكن التراجع عن هذا الإجراء.
            </p>

            <div className="modal-action mt-6 flex items-center justify-end gap-2">
              <button
                type="button"
                className="btn btn-ghost"
                onClick={handleCloseDeleteModal}
              >
                إلغاء
              </button>

              <button
                type="button"
                className="btn btn-error"
                onClick={handleConfirmDelete}
              >
                نعم، احذف المستخدم
              </button>
            </div>
          </div>

          <div className="modal-backdrop" onClick={handleCloseDeleteModal} />
        </div>
      )}

      {/* User Details Modal */}
      <dialog
        ref={detailsRef}
        className="modal"
        aria-labelledby="user-details-title"
      >
        <div className="modal-box max-w-md border border-slate-200 bg-white text-slate-900 shadow-xl">
          {selectedUser && (
            <>
              <div className="flex items-center gap-4">
                {selectedUser.avatar?.imgUrl ? (
                  <div className="avatar">
                    <div className="w-16 rounded-full">
                      <img
                        src={selectedUser.avatar.imgUrl}
                        alt={selectedUser.name || "User"}
                        className="h-20 w-20 rounded-full object-cover"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="avatar avatar-placeholder">
                    <div className="w-16 rounded-full bg-indigo-100 text-indigo-700">
                      <span className="text-2xl font-bold">
                        {selectedUser.name?.charAt(0)}
                      </span>
                    </div>
                  </div>
                )}

                <div className="min-w-0">
                  <h3
                    id="user-details-title"
                    className="truncate text-lg font-bold text-slate-900"
                  >
                    {selectedUser.name}
                  </h3>

                  <span
                    className={`badge mt-1 ${
                      selectedUser.role === "admin"
                        ? "badge-primary"
                        : "badge-ghost"
                    }`}
                  >
                    {selectedUser.role === "admin" ? "مدير" : "مستخدم"}
                  </span>
                </div>
              </div>

              <dl className="mt-4 divide-y divide-slate-200">
                <InfoRow label="البريد الإلكتروني" ltr>
                  {selectedUser.email}
                </InfoRow>

                <InfoRow label="الهاتف" ltr>
                  {selectedUser.phone}
                </InfoRow>

                <InfoRow label="الكلية">{selectedUser.faculty}</InfoRow>

                <InfoRow label="تاريخ الانضمام">
                  {formatDate(selectedUser.createdAt)}
                </InfoRow>

                <InfoRow label="صلاحية النشر">
                  <span
                    className={`badge ${
                      selectedUser.status === "active"
                        ? "badge-success"
                        : "badge-error"
                    }`}
                  >
                    {selectedUser.status === "active"
                      ? "مسموح بالنشر"
                      : "محظور من النشر"}
                  </span>
                </InfoRow>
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

      {/* Statistics */}
      <StatsCards
        cardKeys={STATS_CARD}
        stats={stats}
        gridClassName="grid-cols-1 sm:w-1/2 lg:w-1/4"
      />

      {/* Search */}
      <label className="input w-full bg-white sm:w-80">
        <svg
          className="h-4 w-4 shrink-0 opacity-50"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="search"
          dir="auto"
          className="placeholder:text-right"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث بالاسم أو الهاتف"
          aria-label="بحث في المستخدمين"
        />
      </label>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="table table-zebra w-full border-collapse">
          <thead className="border-b border-slate-200 bg-slate-100/80 text-slate-700">
            <tr>
              <th className="border-e border-slate-200">الاسم</th>

              <th className="border-e border-slate-200">الهاتف</th>

              <th className="border-e border-slate-200 text-center">
                صلاحية المدير
              </th>

              <th className="border-e border-slate-200 text-center">
                صلاحية النشر
              </th>

              <th className="border-e border-slate-200 text-center">
                التفاصيل
              </th>

              <th className="text-center">حذف</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center opacity-60">
                  {users.length === 0
                    ? "لا يوجد مستخدمون"
                    : "لا توجد نتائج مطابقة للبحث"}
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  {/* Name */}
                  <td className="border-e border-slate-200 font-bold whitespace-nowrap">
                    {user.name}
                  </td>

                  {/* Phone */}
                  <td
                    dir="ltr"
                    className="border-e border-slate-200 text-right whitespace-nowrap"
                  >
                    {user.phone}
                  </td>

                  {/* Admin Permission Switch */}
                  <td className="border-e border-slate-200 text-center whitespace-nowrap">
                    <label
                      dir="ltr"
                      className="toggle text-base-content has-checked:border-indigo-600 has-checked:bg-indigo-500 has-disabled:opacity-50"
                    >
                      <input
                        type="checkbox"
                        aria-label={`صلاحية المدير: ${user.name}`}
                        checked={user.role === "admin"}
                        disabled={user.id === currentUserId}
                        onChange={() => handleToggleAdmin(user.id)}
                      />

                      {/* OFF icon */}
                      <svg
                        aria-label="disabled"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>

                      {/* ON icon */}
                      <svg
                        aria-label="enabled"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                      >
                        <g
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          strokeWidth="4"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path d="M20 6 9 17l-5-5"></path>
                        </g>
                      </svg>
                    </label>
                  </td>

                  {/* Publishing Permission Switch */}
                  <td className="border-e border-slate-200 text-center whitespace-nowrap">
                    <label
                      dir="ltr"
                      className="toggle text-base-content has-checked:border-indigo-600 has-checked:bg-indigo-500"
                    >
                      <input
                        type="checkbox"
                        aria-label={`صلاحية النشر: ${user.name}`}
                        checked={user.status === "active"}
                        onChange={() => handleTogglePublishing(user.id)}
                      />

                      {/* OFF icon */}
                      <svg
                        aria-label="disabled"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                      </svg>

                      {/* ON icon */}
                      <svg
                        aria-label="enabled"
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                      >
                        <g
                          strokeLinejoin="round"
                          strokeLinecap="round"
                          strokeWidth="4"
                          fill="none"
                          stroke="currentColor"
                        >
                          <path d="M20 6 9 17l-5-5"></path>
                        </g>
                      </svg>
                    </label>
                  </td>

                  {/* Details */}
                  <td className="border-e border-slate-200 text-center whitespace-nowrap">
                    <button
                      type="button"
                      className="btn btn-outline btn-sm gap-1.5 rounded-lg"
                      onClick={() => handleOpenDetails(user)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>

                      <span>عرض</span>
                    </button>
                  </td>

                  {/* Delete */}
                  <td className="text-center whitespace-nowrap">
                    <button
                      type="button"
                      className="btn btn-error btn-outline btn-sm gap-1.5 rounded-lg transition hover:bg-error hover:text-error-content"
                      disabled={user.id === currentUserId}
                      onClick={() => handleOpenDeleteModal(user)}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>

                      <span>حذف</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

export default AdminUsersPage;
