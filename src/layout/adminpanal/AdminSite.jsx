import { Route, Routes } from "react-router-dom";

import AdminRequestsContext from "../../context/adminRequestsContext.jsx";
import AdminUsersOperatorProvider from "../../context/adminUsersOperatorContext.jsx";

import AdminHeader from "./AdminHeader";
import AdminFooter from "./AdminFooter";

import AdminReportsPage from "../../pages/admin/AdminReportsPage.jsx";
import AdminDashboardPage from "../../pages/admin/AdminDashboardPage";
import AdminRequestsPage from "../../pages/admin/AdminRequestsPage";
import AdminUsersPage from "../../pages/admin/AdminUsersPage";
import AdminReportsProvider from "../../context/adminReportsContext.jsx";
import Page404 from "./../user/Page404";

export default function AdminSite() {
  return (
    <AdminRequestsContext>
      <AdminUsersOperatorProvider>
      <AdminReportsProvider>
        <AdminHeader />

        <main>
          <Routes>
            <Route index element={<AdminDashboardPage />} />
            <Route path="requests" element={<AdminRequestsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="*" element={<Page404 />} />
          </Routes>
        </main>

        <AdminFooter />
        </AdminReportsProvider>
      </AdminUsersOperatorProvider>
    </AdminRequestsContext>
  );
}
