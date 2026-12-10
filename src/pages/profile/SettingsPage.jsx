
import { useAuth } from "../auth/AuthContext";

const API_URL = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/v1/profile/settings`;
const SettingsPage = () => {
  const { user, token,login } = useAuth();

  const handleSave = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = data.get("name").trim();
    const email = data.get("email").trim().toLowerCase();
    const phone = data.get("phone").trim();
    const faculty = data.get("faculty").trim();
    const password = data.get("newPassword");
    const confirmPassword = data.get("confirmPassword");
    const avatar = data.get("avatar");

    // Name validation
    if (!name) {
      alert("الاسم لا يمكن أن يكون فارغاً");
      return;
    }

    // Email validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      alert("البريد الإلكتروني غير صحيح");
      return;
    }

    // Phone validation (same format as backend)
    const cleanPhone = phone.replace(/^(\+20|0020)/, "0");

    if (phone && !/^01[0125]\d{8}$/.test(cleanPhone)) {
      alert("رقم الهاتف غير صحيح");
      return;
    }

    // Password validation
    if (password || confirmPassword) {
      if (password.length < 8) {
        alert("كلمة المرور يجب ألا تقل عن 8 أحرف");
        return;
      }

      if (password !== confirmPassword) {
        alert("كلمتا المرور غير متطابقتين");
        return;
      }
    }

    // Avatar validation
    if (avatar && avatar.size > 0) {
      if (avatar.size > 2 * 1024 * 1024) {
        alert("حجم الصورة أكبر من 2 ميجابايت");
        return;
      }

      if (!["image/jpeg", "image/png"].includes(avatar.type)) {
        alert("يجب اختيار صورة بصيغة JPG أو PNG");
        return;
      }
    }

    // Build FormData
    const body = new FormData();

    body.append("name", name);
    body.append("email", email);

    // Your backend currently rejects an empty phone number.
    if (phone) body.append("phone", phone);

    body.append("faculty", faculty);

    if (password) {
      body.append("password", password);
    }

    if (avatar && avatar.size > 0) {
      body.append("avatar", avatar);
    }

    try {
      if (!token) {
  throw new Error("Please login again.");
}
      const res = await fetch(API_URL, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body,
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Update failed");
      }

      // Update AuthContext with the returned user
      login({
        ...user,
        ...result.data.user,
        token
      });

      alert("تم الحفظ بنجاح");
    } catch (err) {
      console.error(err);
      alert(err.message || "حدث خطأ، حاول مرة أخرى");
    }
  };

  return (
    <form
      onSubmit={handleSave}
      dir="rtl"
      className="card glass w-full max-w-2xl mx-auto p-6 text-right"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Name */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">الاسم</legend>
          <input
            name="name"
            defaultValue={user?.name}
            type="text"
            required
            className="input w-full text-base-content"
            placeholder="سارة احمد"
          />
        </fieldset>

        {/* Email */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">
            البريد الإلكتروني
          </legend>
          <input
            name="email"
            defaultValue={user?.email}
            type="email"
            required
            className="input w-full text-base-content"
            placeholder="sara.ahmed@campus.edu"
          />
        </fieldset>

        {/* Phone Number */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">
            رقم الهاتف
          </legend>
          <input
            name="phone"
            defaultValue={user?.phone}
            type="tel"
            className="input w-full text-base-content"
            placeholder="0123456789"
          />
        </fieldset>

        {/* Faculty */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">الكلية</legend>
          <input
            name="faculty"
            defaultValue={user?.faculty}
            type="text"
            className="input w-full text-base-content"
            placeholder="كلية الهندسة"
          />
        </fieldset>

        {/* Password */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">
            كلمة المرور
          </legend>
          <input
            name="newPassword"
            type="password"
            autoComplete="new-password"
            className="input w-full text-base-content"
            placeholder="••••••••"
          />
        </fieldset>

        {/* Confirm Password */}
        <fieldset className="fieldset">
          <legend className="fieldset-legend text-lg opacity-90">
            تأكيد كلمة المرور
          </legend>
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="input w-full text-base-content"
            placeholder="••••••••"
          />
        </fieldset>

        {/* File Upload */}
        <div className="md:col-span-2 mt-2">
          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend text-lg opacity-70">
              اختر ملفاً (صورة شخصية)
            </legend>
            <input
              name="avatar"
              type="file"
              accept="image/jpeg,image/png"
              className="file-input w-full"
            />
            <label className="label">الحد الأقصى للحجم 2 ميجابايت</label>
          </fieldset>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex justify-center items-center mt-6">
        <button type="submit" className="btn btn-neutral px-8">
          حفظ
        </button>
      </div>
    </form>
  );
};

export default SettingsPage;
