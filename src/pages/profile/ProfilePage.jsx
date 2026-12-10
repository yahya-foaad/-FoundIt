
import { Route, Routes, Navigate } from "react-router-dom";
import { Avatar } from "@heroui/react";
import MyRequestsPage from "./MyRequestsPage.jsx";
import SettingsPage from "./SettingsPage";
import EditRequestPage from "./EditRequestPage.jsx";
import { useAuth } from "../auth/AuthContext";
import { useEffect, useState } from "react";

const ProfilePage = () => {
  const { user, token, login } = useAuth();
const [profile, setProfile] = useState(user);

useEffect(() => {
  if (!token) return;

  const fetchProfile = async () => {
    try {
      const BASE_URL = (
        import.meta.env.VITE_API_URL || "http://localhost:5000"
      ).replace(/\/$/, "");

      const res = await fetch(`${BASE_URL}/api/v1/profile`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Failed to fetch profile");
      }

      const fetchedUser = result.data.user;

      setProfile(fetchedUser);
      login({
        ...fetchedUser,
        token,
      });
    } catch (err) {
      console.error("Profile fetch error:", err);
    }
  };

  fetchProfile();
}, [token]);

  return (
    <>
      {/* Fixed header card */}
      <div
        dir="rtl"
        className="max-w-md mx-auto px-4 py-6 flex flex-col items-center text-center"
      >
        <Avatar className="size-28 shadow-lg ring-4 ring-background">
  {profile?.image && (
    <Avatar.Image
      src={profile.image}
      alt={profile?.name || "Profile"}
    />
  )}

  <Avatar.Fallback className="bg-gradient-to-br from-sky-400 to-indigo-600 text-4xl font-bold text-white">
    {profile?.name?.charAt(0) || "؟"}
  </Avatar.Fallback>
</Avatar>

       <h2 className="mt-4 text-3xl font-extrabold">
  {profile?.name || "المستخدم"}
</h2>

        <span className="mt-2 rounded-full bg-sky-500/15 px-4 py-1 text-sm font-medium text-sky-600">
  🎓 {profile?.faculty || "غير محدد"}
</span>
        
        <div className="mt-3 flex items-center gap-2 text-sm opacity-70">
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 8l9 6 9-6M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>

          <span dir="ltr">{profile?.email || ""}</span>
        </div>
      </div>

      <div className="mt-6">
        <Routes>
          <Route index element={<Navigate to="MyRequestsPage" replace />} />
          <Route path="MyRequestsPage" element={<MyRequestsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="requests/edit/:id" element={<EditRequestPage />} />
        </Routes>
      </div>
    </>
  );
};

export default ProfilePage;
