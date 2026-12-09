import { Route, Routes, Outlet } from "react-router-dom";
import UserRequestsContext from "./../../context/userRequestsContext.jsx";
import Header from "./Header";
import LoginPage from "./../../pages/auth/LoginPage";
import SignupPage from "./../../pages/auth/SignupPage";
import ProtectedRoute from "./../adminpanal/ProtectedRoute";
import HomePage from "./../../pages/home/HomePage";
import ItemsPage from "./../../pages/items/ItemsPage";
import ItemDetailsPage from "./../../pages/items/ItemDetailsPage";
import RequestFormPage from "../../pages/report/RequestFormPage.jsx";
import EditRequestPage from "./../../pages/profile/EditRequestPage";
import ProfilePage from "./../../pages/profile/ProfilePage";
import Page404 from "./Page404";
import Footer from "./Footer";

// import NotFoundPage from "../../pages/static/NotFoundPage";
// import RequestForm from "../../pages/report/RequestForm.jsx";

export default function PublicSite() {
  return (
    <>
      <UserRequestsContext>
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
              }
            >
              <Route path="/items">
                <Route index element={<ItemsPage />} />
                <Route path=":id" element={<ItemDetailsPage />} />
              </Route>

              <Route path="/report">
                <Route index element={<RequestFormPage />} />
                <Route path="edit/:id" element={<EditRequestPage />} />
              </Route>

              

              <Route path="/profile/*" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Page404 />} />
          </Routes>
        </main>
        <Footer />
      </UserRequestsContext>
    </>
  );
}