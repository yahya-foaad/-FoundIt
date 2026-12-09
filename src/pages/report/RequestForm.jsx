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
  const { user } = useAuth();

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

    const userId = user?.id || user?._id;

    if (!userId) {
      setServerError("بيانات المستخدم غير مكتملة، سجل الدخول مرة أخرى.");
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
    formData.append("userId", userId);

    // الصور باسم image حسب Multer في الـ Backend
    selectedImages.forEach((img) => {
      formData.append("image", img.file);
    });

    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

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
    <div
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
      className="min-h-screen bg-base-200 py-10 px-4 sm:px-6 lg:px-8"
      dir="rtl">
      <div className="max-w-2xl mx-auto bg-base-100 text-base-content p-8 rounded-2xl shadow-sm border border-base-300">
        <div className="flex items-center gap-3 mb-8 border-b border-base-300 pb-4">
=======
      className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8"
      dir="rtl"
    >
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8 border-b pb-4">
>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
          <span className="text-3xl">🔍</span>
          <h1 className="text-2xl font-bold text-base-content">بلاغ جديد</h1>
        </div>

        {/* Server Messages */}
        {serverError && (
          <div className="mb-5 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
            {serverError}
          </div>
        )}

        {success && (
          <div className="mb-5 p-3 rounded-xl bg-green-50 text-green-700 text-sm">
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
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
              placeholder="اكتب أي علامة مميزة (لون، خدش، مكان محدد جوه...)"
              className={inputClass("description", "resize-none")}></textarea>
=======
              placeholder="اكتب أي علامة مميزة أو تفاصيل عن الحاجة..."
              className={inputClass("description", "resize-none")}
            />

>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
            <ErrorMsg name="description" text="لازم تكتب وصف الحاجة" />
          </div>

          {/* المكان */}
          <div className="space-y-2">
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
            <label className="block text-sm font-medium text-base-content">
              لقيتها فين ؟؟ 📍
=======
            <label className="block text-sm font-medium text-gray-700">
              لقيتها فين؟ 📍
>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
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
                  className={inputClass("date", "text-gray-500")}
                />

                <ErrorMsg name="date" text="لازم تختار التاريخ" />
              </div>

              <div>
                <input
                  type="time"
                  name="time"
                  value={form.time}
                  onChange={handleChange}
                  className={inputClass("time", "text-gray-500")}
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
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
              className={`${inputClass("images", "cursor-pointer")} ${
                errors.images ? "" : "bg-base-100"
              }`}
=======
              disabled={selectedImages.length >= 10}
              className={`${inputClass("images", "cursor-pointer")} bg-gray-50/50`}
>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
            />

            <p className="text-xs text-gray-500">
              يمكنك رفع 10 صور كحد أقصى، بصيغة JPG أو PNG. (
              {selectedImages.length}/10)
            </p>

            <ErrorMsg name="images" text="لازم ترفع صورة واحدة على الأقل" />

            {selectedImages.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {selectedImages.map((img, index) => (
                  <div
                    key={img.url}
                    className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-square">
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
          <div className="flex items-center gap-4 pt-4 border-t">
            <button
              type="submit"
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
              className="px-6 py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm">
              تأكيد ونشر البلاغ
=======
              disabled={loading}
              className="px-6 py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? "جاري نشر البلاغ..." : "تأكيد ونشر البلاغ"}
>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
            </button>

            <button
              type="button"
              onClick={handleCancel}
<<<<<<< HEAD:src/pages/report/ReportFormPage.jsx
              className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors">
=======
              disabled={loading}
              className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors disabled:opacity-50"
            >
>>>>>>> 9f6bf6f (Update RequestForm and App):src/pages/report/RequestForm.jsx
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
