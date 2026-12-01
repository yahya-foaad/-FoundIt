import { Route, Routes, Outlet } from "react-router-dom";
import ItemsContext from "./../../context/ItemContext";
import Header from "./Header";
import LoginPage from "./../../pages/auth/LoginPage";
import SignupPage from "./../../pages/auth/SignupPage";
import ProtectedRoute from "./../adminpanal/ProtectedRoute";
import HomePage from "./../../pages/home/HomePage";
import ItemsPage from "./../../pages/items/ItemsPage";
import ItemDetailsPage from "./../../pages/items/ItemDetailsPage";
import ReportFormPage from "./../../pages/report/ReportFormPage";
import EditFormPage from "./../../pages/profile/EditFormPage";
import ProfilePage from "./../../pages/profile/ProfilePage";
import Page404 from "./Page404";
import Footer from "./Footer";

export default function PublicSite() {
  return (
    <>
      <ItemsContext>
        <Header />
        <main>
          <Routes>
            {/* مفتوحة للكل */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/" element={<HomePage />} />
            {/* محمية: لازم تسجيل دخول */}
            <Route
              element={
                <ProtectedRoute>
                  <Outlet />
                </ProtectedRoute>
              }>
              <Route path="/items">
                <Route index element={<ItemsPage />} />
                <Route path=":id" element={<ItemDetailsPage />} />
              </Route>

              <Route path="/report">
                <Route index element={<ReportFormPage />} />
                <Route path="edit/:id" element={<EditFormPage />} />
              </Route>

              <Route path="/profile/*" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Page404 />} />
          </Routes>
        </main>
        <Footer />
      </ItemsContext>
    </>
  );
}
