import React, { useState } from "react";
import initialUsers from "../../data/users.js";
import StatsCards from "../../layout/adminpanal/StatsCards.jsx";

const STATS_CARD = ["totalUsers"];

const AdminUsersPage = () => {
  const [users, setUsers] = useState(() =>
    initialUsers.map((user) => ({ ...user, role: "user" }))
  );
  const [userToDelete, setUserToDelete] = useState(null);
  const [alertMessage, setAlertMessage] = useState("");
  const currentUserId = initialUsers[0]?.id ?? null; // Replace with your logged-in user's ID

  const stats = {
    totalUsers: users.length,
  };

  const handleToggleAdmin = (userId) => {
    if (userId === currentUserId) return;
    setUsers((prev) =>
      prev.map((user) =>
        user.id === userId
          ? { ...user, role: user.role === "admin" ? "user" : "admin" }
          : user
      )
    );
  };

  const handleOpenDeleteModal = (user) => {
    if (!user || user.id === currentUserId) return;
    setUserToDelete(user);
  };

  const handleCloseDeleteModal = () => {
    setUserToDelete(null);
  };

  const handleConfirmDelete = () => {
    if (!userToDelete) return;
    const deletedName = userToDelete.name;

    setUsers((prev) => prev.filter((item) => item.id !== userToDelete.id));
    setUserToDelete(null);
    setAlertMessage(`تم حذف المستخدم "${deletedName}" بنجاح.`);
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

      {/* DaisyUI Success Alert after deletion */}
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

      {/* DaisyUI Confirmation Modal */}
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

      <StatsCards
        cardKeys={STATS_CARD}
        stats={stats}
        gridClassName="grid-cols-1 sm:w-1/2 lg:w-1/4"
      />

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="table table-zebra w-full border-collapse">
          <thead className="border-b border-slate-200 bg-slate-100/80 text-slate-700">
            <tr>
              <th className="border-e border-slate-200">الاسم</th>
              <th className="border-e border-slate-200">البريد الإلكتروني</th>
              <th className="border-e border-slate-200">الهاتف</th>
              <th className="border-e border-slate-200">عدد الطلبات</th>
              <th className="border-e border-slate-200">طلبات تحت المراجعة</th>
              <th className="border-e border-slate-200 text-center">
                صلاحية المدير
              </th>
              <th className="text-center">حذف</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-6 text-center opacity-60">
                  لا يوجد مستخدمون
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="border-e border-slate-200 font-bold whitespace-nowrap">
                    {user.name}
                  </td>
                  <td
                    dir="ltr"
                    className="border-e border-slate-200 text-right"
                  >
                    {user.email}
                  </td>
                  <td
                    dir="ltr"
                    className="border-e border-slate-200 text-right whitespace-nowrap"
                  >
                    {user.phone}
                  </td>
                  <td className="border-e border-slate-200">
                    {user.ordersCount}
                  </td>
                  <td className="border-e border-slate-200">
                    <span
                      className={`badge whitespace-nowrap ${
                        user.pendingCount > 0 ? "badge-warning" : "badge-ghost"
                      }`}
                    >
                      {user.pendingCount}
                    </span>
                  </td>
                  <td className="border-e border-slate-200 text-center whitespace-nowrap">
                    <label className="toggle text-base-content">
                      <input
                        type="checkbox"
                        checked={user.role === "admin"}
                        disabled={user.id === currentUserId}
                        onChange={() => handleToggleAdmin(user.id)}
                      />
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
                    </label>
                  </td>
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