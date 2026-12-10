import React, { useState, useEffect } from "react";
import { useAuth } from "../auth/AuthContext";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/v1/fake-items`;

const initialForm = {
  itemName: "",
  description: "",
  location: "",
  date: "",
  time: "",
};

export default function ReportFormPage() {
  const { token, logout } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [selectedImages, setSelectedImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");

  // تنظيف روابط الصور عند إغلاق الصفحة
  useEffect(() => {
    return () => {
      selectedImages.forEach((img) => URL.revokeObjectURL(img.url));
    };
  }, [selectedImages]);

  // تغيير البيانات
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: false,
      }));
    }

    setServerError("");
  };

  // اختيار الصور
  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    const remainingSlots = 10 - selectedImages.length;

    if (files.length > remainingSlots) {
      setServerError("يمكنك رفع 10 صور كحد أقصى");
    }

    const allowedFiles = files
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);

    const newImages = allowedFiles.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => [...prev, ...newImages]);

    if (newImages.length > 0) {
      setErrors((prev) => ({
        ...prev,
        images: false,
      }));
    }

    e.target.value = "";
  };

  // حذف صورة
  const removeImage = (index) => {
    setSelectedImages((prev) => {
      URL.revokeObjectURL(prev[index].url);

      return prev.filter((_, i) => i !== index);
    });
  };

  // التحقق من البيانات
  const validate = () => {
    const newErrors = {};

    if (!form.itemName.trim()) newErrors.itemName = true;
    if (!form.description.trim()) newErrors.description = true;
    if (!form.location.trim()) newErrors.location = true;
    if (!form.date) newErrors.date = true;
    if (!form.time) newErrors.time = true;

    if (selectedImages.length === 0) {
      newErrors.images = true;
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // إرسال البيانات للـ Backend
  const handleSubmit = async (e) => {
    e.preventDefault();

    setServerError("");
    setSuccess("");

    if (!validate()) return;

    if (!token) {
      setServerError("لازم تسجل دخول الأول.");
      return;
    }

    const formData = new FormData();

    // البيانات النصية حسب الـ Backend
    formData.append("name", form.itemName.trim());
    formData.append("place", form.description.trim());
    formData.append("location", form.location.trim());
    formData.append(
      "date",
      new Date(`${form.date}T${form.time}`).toISOString(),
    );

    // الصور باسم image حسب Multer في الـ Backend
    selectedImages.forEach((img) => {
      formData.append("image", img.file);
    });

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

const response = await fetch(API_URL, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});
      const result = await response.json();

      // التوكن منتهي أو غلط: سجل خروج عشان المستخدم يدخل من جديد
      if (response.status === 401) {
        logout();
        throw new Error("انتهت الجلسة، سجل الدخول مرة تانية.");
      }

      if (!response.ok) {
        throw new Error(result.message || "حدث خطأ أثناء نشر البلاغ");
      }

      setSuccess(
        "تم إرسال البلاغ بنجاح! البلاغ الآن في انتظار مراجعة الإدارة.",
      );

      // تنظيف الصور
      selectedImages.forEach((img) => URL.revokeObjectURL(img.url));

      setForm(initialForm);
      setSelectedImages([]);
      setErrors({});
    } catch (error) {
      console.error("Create item error:", error);
      setServerError(error.message || "تعذر الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  };

  // إلغاء الفورم
  const handleCancel = () => {
    selectedImages.forEach((img) => URL.revokeObjectURL(img.url));

    setForm(initialForm);
    setSelectedImages([]);
    setErrors({});
    setServerError("");
    setSuccess("");
  };

  const inputClass = (name, extra = "") =>
    `w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 ${extra} ${
      errors[name]
        ? "border-error bg-error/10 focus:ring-error/30"
        : "border-base-300 bg-base-100 focus:ring-primary/30"
    }`;

  const ErrorMsg = ({ name, text }) =>
    errors[name] ? <p className="text-error text-xs mt-1">{text}</p> : null;

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8" dir="rtl">
      <div className="theme-card max-w-2xl mx-auto p-8 rounded-2xl shadow-sm border border-base-content/10">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 border-b border-base-content/10 pb-4">
          <span className="text-3xl">🔍</span>
          <h1 className="text-2xl font-bold text-base-content">بلاغ جديد</h1>
        </div>

        {/* Server Messages */}
        {serverError && (
          <div className="mb-5 p-3 rounded-xl border border-red-500/30 bg-red-500/10 text-red-500 text-sm">
            {serverError}
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 rounded-xl border border-green-500/30 bg-green-500/10 text-green-500 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* اسم الحاجة */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-base-content">
              اسم الحاجة اللي لقيتها
            </label>

            <input
              type="text"
              name="itemName"
              value={form.itemName}
              onChange={handleChange}
              placeholder="مثال: محفظة سوداء، مفاتيح عربية، موبايل..."
              className={inputClass("itemName")}
            />

            <ErrorMsg name="itemName" text="لازم تكتب اسم الحاجة" />
          </div>

          {/* الوصف */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-base-content">
              تفاصيل ووصف الحاجة 📝
            </label>

            <textarea
              rows="3"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="اكتب أي علامة مميزة أو تفاصيل عن الحاجة..."
              className={inputClass("description", "resize-none")}
            />

            <ErrorMsg name="description" text="لازم تكتب وصف الحاجة" />
          </div>

          {/* المكان */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-base-content">
              لقيتها فين؟ 📍
            </label>

            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="اكتب اسم المكان أو المنطقة"
              className={inputClass("location")}
            />

            <ErrorMsg name="location" text="لازم تكتب المكان" />
          </div>

          {/* التاريخ والوقت */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-base-content">
              لقيتها امتى؟ (التاريخ والوقت) 📅
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className={inputClass("date", "text-base-content/70")}
                />

                <ErrorMsg name="date" text="لازم تختار التاريخ" />
              </div>

              <div>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  className={inputClass("time", "text-base-content/70")}
                />

                <ErrorMsg name="time" text="لازم تختار الوقت" />
              </div>
            </div>
          </div>

          {/* الصور */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-base-content">
              صور للحاجة 📷 (يمكنك اختيار أكثر من صورة)
            </label>

            <input
              type="file"
              multiple
              accept="image/jpeg,image/png"
              onChange={handleImages}
              disabled={selectedImages.length >= 10}
              className={inputClass("images", "cursor-pointer")}
            />

            <p className="text-xs text-theme-muted">
              يمكنك رفع 10 صور كحد أقصى، بصيغة JPG أو PNG. (
              {selectedImages.length}/10)
            </p>

            <ErrorMsg name="images" text="لازم ترفع صورة واحدة على الأقل" />

            {selectedImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {selectedImages.map((img, index) => (
                  <div
                    key={img.url}
                    className="relative group rounded-xl overflow-hidden border border-base-content/15 aspect-square">
                    <img
                      src={img.url}
                      alt={`صورة ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      disabled={loading}
                      className="absolute top-2 left-2 w-7 h-7 flex items-center justify-center bg-red-500 text-white rounded-full text-sm shadow hover:bg-red-600"
                      aria-label="حذف الصورة">
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex items-center gap-4 pt-4 border-t border-base-content/10">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-primary text-primary-content rounded-xl text-sm font-medium hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50">
              {loading ? "جاري نشر البلاغ..." : "تأكيد ونشر البلاغ"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="px-6 py-3 bg-base-content/10 text-base-content rounded-xl text-sm font-medium hover:bg-base-content/20 transition-colors disabled:opacity-50">
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
