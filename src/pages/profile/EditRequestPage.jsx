
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useUserRequests } from "../../context/userRequestsContext.jsx";
import { useAuth } from "../auth/AuthContext";

// TEMPORARY POSTMAN USER ID
const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/v1/fake-items`;
const ErrorMsg = ({ show, text }) =>
  show ? <p className="text-red-500 text-xs mt-1">{text}</p> : null;

export default function EditRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { myRequests, setMyRequests } = useUserRequests();
const { token } = useAuth();

  const initial = myRequests.find(
    (request) => String(request._id || request.id) === String(id)
  );

  const [form, setForm] = useState({
    name: "",
    location: "",
    place: "",
    date: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [images, setImages] = useState([]);
  const [deletedImages, setDeletedImages] = useState([]);

  const previewUrls = useRef([]);

  // LOAD ITEM DATA
  useEffect(() => {
    if (!initial) return;

    setForm({
      name: initial.name || "",
      location: initial.location || "",
      place: initial.place || "",
      date: initial.date
        ? new Date(initial.date).toISOString().slice(0, 10)
        : "",
    });

    setImages(
      initial.image?.map((img) => ({
        url: img.imgUrl,
        img_id: img.img_id,
        existing: true,
      })) || []
    );

    setDeletedImages([]);
  }, [initial]);

  // CLEAN UP LOCAL IMAGE PREVIEWS
  useEffect(() => {
    return () => {
      previewUrls.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, []);

  if (!initial) {
    return (
      <div className="text-center py-10">
        <p>الطلب غير موجود</p>

        <button
          className="btn mt-4"
          onClick={() => navigate("/profile/MyRequestsPage")}
        >
          العودة إلى طلباتي
        </button>
      </div>
    );
  }

  // HANDLE TEXT INPUTS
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
  };

  // ADD NEW IMAGES
  const handleImages = (e) => {
    const files = Array.from(e.target.files);

    const newImages = files.map((file) => {
      const url = URL.createObjectURL(file);

      previewUrls.current.push(url);

      return {
        file,
        url,
        img_id: "",
        existing: false,
      };
    });

    setImages((prev) => [...prev, ...newImages]);

    if (newImages.length > 0 && errors.images) {
      setErrors((prev) => ({
        ...prev,
        images: false,
      }));
    }

    e.target.value = "";
  };

  // REMOVE IMAGE
  const removeImage = (index) => {
    const removed = images[index];

    // Track existing Cloudinary images
    if (removed.existing && removed.img_id) {
      setDeletedImages((prev) => [
        ...prev,
        removed.img_id,
      ]);
    }

    // Clean up new local image previews
    if (removed.file) {
      URL.revokeObjectURL(removed.url);

      previewUrls.current = previewUrls.current.filter(
        (url) => url !== removed.url
      );
    }

    setImages((prev) =>
      prev.filter((_, i) => i !== index)
    );

    if (images.length > 1 && errors.images) {
      setErrors((prev) => ({
        ...prev,
        images: false,
      }));
    }
  };

  // VALIDATE FORM
  const validate = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = true;
    if (!form.location.trim()) newErrors.location = true;
    if (!form.date) newErrors.date = true;
    if (images.length === 0) newErrors.images = true;

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // UPDATE ITEM THROUGH BACKEND
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setLoading(true);

      const formData = new FormData();

      // TEXT FIELDS
      formData.append("name", form.name.trim());
      formData.append("location", form.location.trim());
      formData.append("place", form.place.trim());
      formData.append("date", form.date);

      // DELETED CLOUDINARY IMAGE IDs
      formData.append(
        "deletedImages",
        JSON.stringify(deletedImages)
      );

      // ONLY UPLOAD NEW IMAGES
      images.forEach((img) => {
        if (img.file) {
          formData.append("image", img.file);
        }
      });

     if (!token) {
  throw new Error("Please login again.");
}

const response = await fetch(`${API_URL}/${id}`, {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${token}`,
  },
  body: formData,
});

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update item"
        );
      }

      const updatedItem = result.data.item;

      // UPDATE CONTEXT
      setMyRequests((prev) =>
        prev.map((request) =>
          String(request._id || request.id) === String(id)
            ? updatedItem
            : request
        )
      );

      alert("تم حفظ التعديلات بنجاح!");

      navigate("/profile/MyRequestsPage");
    } catch (error) {
      console.error("Update item error:", error);

      alert(
        error.message || "حدث خطأ أثناء تعديل الطلب"
      );
    } finally {
      setLoading(false);
    }
  };

  // CANCEL
  const handleCancel = () => {
    navigate(-1);
  };

  // DELETE ITEM
  const handleDelete = async () => {
    if (!window.confirm("هل أنت متأكد من حذف الطلب؟")) return;

    try {
      setLoading(true);

      if (!token) {
  throw new Error("Please login again.");
}

const response = await fetch(`${API_URL}/${id}`, {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to delete item"
        );
      }

      setMyRequests((prev) =>
        prev.filter(
          (request) =>
            String(request._id || request.id) !== String(id)
        )
      );

      alert("تم حذف الطلب بنجاح!");

      navigate("/profile/MyRequestsPage");
    } catch (error) {
      console.error("Delete item error:", error);

      alert(
        error.message || "حدث خطأ أثناء حذف الطلب"
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (name, extra = "") =>
    `w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:ring-2 ${extra} ${
      errors[name]
        ? "border-red-500 bg-red-50 focus:ring-red-200"
        : "border-gray-200 focus:ring-gray-300"
    }`;

  return (
    <div
      className="min-h-screen bg-gray-50 py-10 px-4 sm:px-6 lg:px-8"
      dir="rtl"
    >
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-100">

        <div className="flex items-center gap-3 mb-8 border-b pb-4">
          <span className="text-3xl">✏️</span>

          <h1 className="text-2xl font-bold text-gray-800">
            تعديل الطلب
          </h1>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
          noValidate
        >

          {/* ITEM NAME */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              اسم الحاجة
            </label>

            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="مثال: محفظة، مفاتيح، موبايل..."
              className={inputClass("name")}
            />

            <ErrorMsg
              show={errors.name}
              text="لازم تكتب اسم الحاجة"
            />
          </div>

          {/* LOCATION */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              المكان 📍
            </label>

            <input
              type="text"
              name="location"
              value={form.location}
              onChange={handleChange}
              placeholder="اكتب اسم المكان أو المنطقة"
              className={inputClass("location")}
            />

            <ErrorMsg
              show={errors.location}
              text="لازم تكتب المكان"
            />
          </div>

          {/* SPECIFIC PLACE */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              مكان العثور بالتحديد
            </label>

            <input
              type="text"
              name="place"
              value={form.place}
              onChange={handleChange}
              placeholder="مثال: المكتبة المركزية"
              className={inputClass("place")}
            />
          </div>

          {/* DATE */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              تاريخ العثور 📅
            </label>

            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              className={inputClass("date", "text-gray-500")}
            />

            <ErrorMsg
              show={errors.date}
              text="لازم تختار التاريخ"
            />
          </div>

          {/* IMAGES */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              صور للحاجة 📷 (يمكنك إضافة أكثر من صورة)
            </label>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImages}
              className={`${inputClass("images", "cursor-pointer")} ${
                errors.images ? "" : "bg-gray-50/50"
              }`}
            />

            <ErrorMsg
              show={errors.images}
              text="لازم تسيب صورة واحدة على الأقل"
            />

            {images.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                {images.map((img, index) => (
                  <div
                    key={img.url}
                    className="relative group rounded-xl overflow-hidden border border-gray-200 aspect-square"
                  >
                    <img
                      src={img.url}
                      alt={`صورة ${index + 1}`}
                      className="w-full h-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-2 left-2 w-7 h-7 flex items-center justify-center bg-red-500 text-white rounded-full text-sm shadow hover:bg-red-600"
                      aria-label="حذف الصورة"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex items-center justify-between gap-4 pt-4 border-t">

            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-gray-900 text-white rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm disabled:opacity-50"
              >
                {loading ? "جاري الحفظ..." : "حفظ التعديلات"}
              </button>

              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="px-6 py-3 bg-gray-100 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-200 transition-colors"
              >
                إلغاء
              </button>
            </div>

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="px-6 py-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors"
            >
              حذف الطلب
            </button>

          </div>
        </form>
      </div>
    </div>
  );
}
