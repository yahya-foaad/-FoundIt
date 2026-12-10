
import { Route, Routes, Navigate } from "react-router-dom";
import { Avatar } from "@heroui/react";
import MyRequestsPage from "./MyRequestsPage.jsx";
import SettingsPage from "./SettingsPage";
import EditRequestPage from "./EditRequestPage.jsx";
// import { useAuth } from "../auth/AuthContext";
// import { useEffect, useState } from "react";

const ProfilePage = () => {
  // const { user, login } = useAuth();
  // const [profile, setProfile] = useState(user);

  /*
  // BACKEND VERSION: فك التعليق عند توصيل الباك إند

  const API_URL = `${
    import.meta.env.VITE_API_URL || "http://localhost:5000"
  }/api/v1/profile`;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(API_URL, {
          method: "GET",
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
          ...user,
          ...fetchedUser,
        });
      } catch (err) {
        console.error("Profile fetch error:", err);
      }
    };

    fetchProfile();
  }, []);
  */

  return (
    <>
      {/* Fixed header card */}
      <div
        dir="rtl"
        className="max-w-md mx-auto px-4 py-6 flex flex-col items-center text-center"
      >
        <Avatar className="size-28 shadow-lg ring-4 ring-background">
          <Avatar.Fallback className="bg-gradient-to-br from-sky-400 to-indigo-600 text-4xl font-bold text-white">
            س.أ
          </Avatar.Fallback>

          {/* Backend avatar:
          <Avatar.Image src={profile?.image} alt={profile?.name || "Profile"} />
          */}
        </Avatar>

        <h2 className="mt-4 text-3xl font-extrabold">سارة أحمد</h2>
        {/* <h2 className="mt-4 text-3xl font-extrabold">{profile?.name}</h2> */}

        <span className="mt-2 rounded-full bg-sky-500/15 px-4 py-1 text-sm font-medium text-sky-600">
          🎓 كلية الهندسة
        </span>
        {/* <span className="mt-2 rounded-full bg-sky-500/15 px-4 py-1 text-sm font-medium text-sky-600">
          🎓 {profile?.faculty}
        </span> */}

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

          <span dir="ltr">sara.ahmed@campus.edu</span>
          {/* <span dir="ltr">{profile?.email}</span> */}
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
