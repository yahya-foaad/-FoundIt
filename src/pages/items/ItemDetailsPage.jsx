
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useUserRequests } from "../../context/userRequestsContext";
import { formatDate } from "../../components/formatDate";
import {
  FiHome,
  FiBox,
  FiMapPin,
  FiCalendar,
  FiFlag,
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
  FiX,
} from "react-icons/fi";
import { FaHandshake } from "react-icons/fa";
import { useAuth } from "../auth/AuthContext";
export default function ItemDetailsPage() {
  const { id } = useParams();
  const { requests: items } = useUserRequests();
const { token } = useAuth();
  const [claimed, setClaimed] = useState(false);
  const [reported, setReported] = useState(false);
  const [reportText, setReportText] = useState("");
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [imgIndex, setImgIndex] = useState(0);

  const item = items.find(
    (i) =>
      String(i._id || i.id) === String(id) &&
      i.status === "approved",
  );

  if (!item) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-base-200 px-4 py-16 text-center"
      >
        <h1 className="text-2xl font-extrabold text-base-content">
          الغرض ده مش موجود
        </h1>
        <p className="mt-2 text-base-content/70">
          يمكن اتحذف أو لسه مش متوافق عليه.
        </p>
        <Link to="/items" className="mt-5 inline-block font-bold text-primary">
          رجوع لصفحة الأغراض
        </Link>
      </div>
    );
    
  }

  // FakeItem image is an array of objects: [{ imgUrl, img_id }]
  const images = item.image?.map((img) => img.imgUrl).filter(Boolean) || [];

const name = item.name?.trim();

  const details = [
    { label: "مكان العثور", value: item.location, icon: <FiMapPin /> },
    { label: "المكان بالتحديد", value: item.place, icon: <FiBox /> },
    {
      label: "تاريخ العثور",
      value: formatDate(item.date),
      icon: <FiCalendar />,
    },
  ].filter((d) => d.value);

  
const handleReport = async () => {
  if (!reportText.trim()) return;

  if (!token) {
    alert("Please login again.");
    return;
  }

  try {
    const itemId = item._id || item.id;

    const API_URL = (
      import.meta.env.VITE_API_URL || "http://localhost:5000"
    ).replace(/\/$/, "");

    const response = await fetch(
      `${API_URL}/api/v1/fake-items/${itemId}/report`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          description: reportText.trim(),
        }),
      },
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Failed to submit report");
    }

    setReported(true);
    setReportText("");
    setIsReportOpen(false);

  } catch (error) {
    console.error("Report submission error:", error);
    alert(error.message || "حدث خطأ أثناء إرسال البلاغ");
  }
};


  const closeReport = () => {
    setReportText("");
    setIsReportOpen(false);
  };

  return (
    <div dir="rtl" className="min-h-screen bg-base-200 px-4 py-6">
      <div className="mx-auto max-w-6xl">

        {/* مسار التنقل */}
        <nav className="flex items-center gap-2 text-sm text-base-content/70">
          <Link to="/" className="text-primary">
            <FiHome className="text-lg" />
          </Link>
          <FiChevronLeft className="text-xs" />
          <Link to="/items" className="hover:text-primary">
            الأغراض المعثور عليها
          </Link>
          <FiChevronLeft className="text-xs" />
          <span className="font-bold text-base-content">
            تفاصيل الغرض
          </span>
        </nav>

        <h1 className="mt-3 mb-5 text-3xl font-extrabold text-base-content">
          تفاصيل الغرض
        </h1>

        <div className="grid gap-6 rounded-3xl border border-base-300 bg-base-100 p-5 shadow-sm lg:grid-cols-2 lg:p-6">

          {/* الصور */}
          <div>
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={images[imgIndex] || ""}
                alt={name}
                className="h-72 w-full object-cover sm:h-96"
              />

              {images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setImgIndex((imgIndex + 1) % images.length)
                    }
                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-base-100/90 text-base-content shadow"
                  >
                    <FiChevronLeft />
                  </button>

                  <button
                    onClick={() =>
                      setImgIndex(
                        (imgIndex - 1 + images.length) % images.length,
                      )
                    }
                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-base-100/90 text-base-content shadow"
                  >
                    <FiChevronRight />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 grid grid-cols-4 gap-3">
              {images.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  onClick={() => setImgIndex(i)}
                  className={`h-16 w-full cursor-pointer rounded-xl border-2 object-cover ${
                    i === imgIndex
                      ? "border-primary"
                      : "border-transparent"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* البيانات */}
          <div className="flex flex-col">

            <h2 className="mt-3 text-3xl font-extrabold text-primary">
              {name}
            </h2>

            <ul className="mt-5 divide-y divide-base-300 rounded-2xl bg-base-200 px-4">
              {details.map((d) => (
                <li
                  key={d.label}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <span className="flex items-center gap-2 font-bold text-base-content">
                    <span className="text-lg text-primary">{d.icon}</span>
                    {d.label}
                  </span>
                  <span className="text-base-content/70">{d.value}</span>
                </li>
              ))}
            </ul>

            {/* Actions */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => setClaimed(true)}
                disabled={claimed}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3 font-bold text-white shadow hover:opacity-90 disabled:opacity-60"
              >
                <FaHandshake className="text-xl" />
                {claimed ? "تم عرض التعليمات" : "المطالبة بالغرض"}
              </button>

              {claimed && (
                <div
                  className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
                  onClick={() => setClaimed(false)}
                >
                  <div
                    dir="rtl"
                    className="w-full max-w-sm rounded-2xl border border-base-300 bg-base-100 p-6 text-center shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <FaHandshake className="text-3xl" />
                    </div>

                    <h3 className="mt-4 text-xl font-extrabold text-base-content">
                      المطالبة بالغرض
                    </h3>

                    <p className="mt-3 text-base leading-8 text-base-content/70">
                      الرجاء التوجه لمكتب الأمن
                    </p>

                    <button
                      onClick={() => setClaimed(false)}
                      className="btn btn-primary mt-6 w-full"
                    >
                      حسناً
                    </button>
                  </div>
                </div>
              )}

              <button
                onClick={() => setIsReportOpen(true)}
                disabled={reported}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-base-300 bg-base-100 py-3 font-bold text-base-content hover:bg-base-200 disabled:opacity-60"
              >
                <FiFlag />
                {reported ? "البلاغ اتسجل" : "الإبلاغ عن مشكلة"}
              </button>
            </div>

            <Link
              to="/items"
              className="mt-4 flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              <FiArrowRight />
              رجوع لصفحة الأغراض
            </Link>
          </div>
        </div>
      </div>

      {/* Report Issue Modal */}
      {isReportOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
          onClick={closeReport}
        >
          <div
            dir="rtl"
            className="w-full max-w-lg rounded-2xl border border-base-300 bg-base-100 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-extrabold text-base-content">
                الإبلاغ عن مشكلة
              </h3>

              <button
                onClick={closeReport}
                className="btn btn-circle btn-ghost btn-sm"
                aria-label="إغلاق"
              >
                <FiX className="text-lg" />
              </button>
            </div>

            <p className="mt-2 text-sm leading-6 text-base-content/60">
              يرجى وصف المشكلة التي واجهتك بخصوص هذا الغرض.
            </p>

            {/* Textarea */}
            <div className="mt-5">
              <label className="mb-2 block text-sm font-bold text-base-content">
                وصف المشكلة
              </label>

              <textarea
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
                placeholder="اكتب تفاصيل المشكلة هنا..."
                className="textarea textarea-bordered min-h-36 w-full bg-base-200 text-base-content focus:border-primary"
                maxLength={1000}
              />

              <div className="mt-1 text-left text-xs text-base-content/50">
                {reportText.length}/1000
              </div>
            </div>

            {/* Modal Buttons */}
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleReport}
                disabled={!reportText.trim()}
                className="btn btn-primary flex-1"
              >
                <FiFlag />
                تأكيد الإبلاغ
              </button>

              <button
                onClick={closeReport}
                className="btn btn-ghost flex-1 border border-base-300"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
