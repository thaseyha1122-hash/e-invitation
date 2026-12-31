import {
  CalendarDays,
  Camera,
  CheckCircle2,
  Coins,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  Receipt,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useLanguage } from "../../contexts/LanguageContext";
import { apiRequest } from "../../services/api";

const statusStyle = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-rose-50 text-rose-700",
  REFUNDED: "bg-slate-100 text-slate-700",
};

function CustomerAccountViews({ mode, payments = [], onToast, onError }) {
  const { user, refreshUser, logout } = useAuth();
  const { language, setLanguage } = useLanguage();
  const isKm = language === "km";

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || "",
    phone: user?.phone || "",
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const avatarInputRef = useRef(null);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      onError?.(
        isKm
          ? "សូមជ្រើសរើសរូបភាព JPEG, PNG, WEBP ឬ GIF។"
          : "Only JPEG, PNG, WEBP, or GIF images are allowed."
      );
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onError?.(
        isKm
          ? "ទំហំរូបភាពត្រូវតែតូចជាង 5 MB។"
          : "Profile image must be smaller than 5 MB."
      );
      return;
    }

    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      await apiRequest("/users/me/avatar", {
        method: "POST",
        body: fd,
      });
      await refreshUser?.();
      onToast?.(isKm ? "បានប្តូររូបភាពគណនី។" : "Profile photo updated.");
    } catch (err) {
      onError?.(err.message || (isKm ? "មិនអាចប្តូររូបភាពបានទេ។" : "Failed to upload profile photo."));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);
  const [preferredCurrency, setPreferredCurrency] = useState("USD");

  useEffect(() => {
    setProfileForm({
      fullName: user?.fullName || "",
      phone: user?.phone || "",
    });
  }, [user?.fullName, user?.phone]);

  const isProfileDirty =
    profileForm.fullName.trim() !== (user?.fullName || "").trim() ||
    profileForm.phone.trim() !== (user?.phone || "").trim();

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) return;
    setSavingProfile(true);
    try {
      await apiRequest("/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          fullName: profileForm.fullName.trim(),
          phone: profileForm.phone.trim(),
        }),
      });
      await refreshUser();
      onToast?.(isKm ? "បានរក្សាទុកព័ត៌មានគណនី។" : "Profile updated.");
    } catch (err) {
      onError?.(err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (pwForm.newPassword.length < 6) {
      setPwError(
        isKm ? "ពាក្យសម្ងាត់ថ្មីត្រូវមានយ៉ាងតិច 6 តួអក្សរ។" : "New password must be at least 6 characters."
      );
      return;
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError(
        isKm ? "ពាក្យសម្ងាត់ថ្មី និងការបញ្ជាក់មិនត្រូវគ្នាទេ។" : "New password and confirmation do not match."
      );
      return;
    }
    setSavingPw(true);
    try {
      await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      onToast?.(isKm ? "បានផ្លាស់ប្តូរពាក្យសម្ងាត់។" : "Password updated successfully.");
    } catch (err) {
      onError?.(err.message || "Failed to change password");
    } finally {
      setSavingPw(false);
    }
  };

  if (mode === "payments") {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#191919]">
            {isKm ? "ការទូទាត់របស់ខ្ញុំ" : "My Payments"}
          </h1>
          <p className="mt-1 text-sm text-[#667085]">
            {isKm
              ? "ប្រវត្តិប្រតិបត្តិការ និងស្ថានភាពកញ្ចប់សេវាកម្មរបស់អ្នក។"
              : "View your transaction history, package receipts, and verification status."}
          </p>
        </div>

        <div className="overflow-x-auto rounded-3xl border border-[#EAECF0] bg-white">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F7F8FA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
                <th className="px-5 py-3.5">Reference</th>
                <th className="px-5 py-3.5">Event / Description</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">Method</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Date</th>
                <th className="px-5 py-3.5 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#667085]">
                    <CreditCard size={24} className="mx-auto mb-2 text-[#EAECF0]" />
                    {isKm ? "មិនទាន់មានប្រតិបត្តិការទូទាត់នៅឡើយទេ។" : "No payment records yet."}
                  </td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7F8FA]/40">
                    <td className="px-5 py-3.5 font-mono text-xs text-[#191919]">
                      {p.transactionRef || p.id.slice(0, 8)}
                    </td>
                    <td className="px-5 py-3.5 text-[#191919]">
                      {p.event?.title || p.description || "Invitation Package"}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-[#191919]">
                      {p.currency === "KHR"
                        ? `${Number(p.amount).toLocaleString()} KHR`
                        : `$${Number(p.amount).toFixed(2)}`}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#667085]">{p.method || "Manual"}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          statusStyle[p.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#667085]">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedPayment(p)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-3 py-1.5 text-xs font-semibold text-[#191919] hover:border-[#E52D43]"
                      >
                        <Receipt size={13} /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {selectedPayment && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
            onClick={() => setSelectedPayment(null)}
          >
            <div
              className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <h3 className="text-base font-semibold text-[#191919]">Payment Receipt</h3>
                <button
                  type="button"
                  onClick={() => setSelectedPayment(null)}
                  className="grid size-8 place-items-center rounded-full border border-[#EAECF0]"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="space-y-3 rounded-[12px] bg-[#F7F8FA] p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#667085]">Reference</span>
                  <span className="font-mono font-semibold text-[#191919]">
                    {selectedPayment.transactionRef || selectedPayment.id.slice(0, 8)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Amount</span>
                  <span className="font-bold text-[#191919]">
                    {selectedPayment.currency === "KHR"
                      ? `${Number(selectedPayment.amount).toLocaleString()} KHR`
                      : `$${Number(selectedPayment.amount).toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Status</span>
                  <span className="font-semibold text-[#191919]">{selectedPayment.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#667085]">Date</span>
                  <span className="text-[#191919]">
                    {new Date(selectedPayment.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (mode === "profile" || mode === "settings") {
    const displayName = (user?.fullName || (isKm ? "គណនីរបស់ខ្ញុំ" : "My Profile"))
      .replace(/\b\w/g, (c) => c.toUpperCase());
    const avatarInitial = (user?.fullName || user?.email || "U").charAt(0).toUpperCase();
    const memberSince = user?.createdAt
      ? new Date(user.createdAt).toLocaleDateString(isKm ? "km-KH" : "en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })
      : "—";

    const labelCls = isKm
      ? "text-[14px] font-semibold leading-relaxed text-[#344054]"
      : "text-xs font-semibold text-[#344054]";
    const hintCls = isKm
      ? "text-[13.5px] leading-relaxed text-[#667085]"
      : "text-xs text-[#667085]";
    const cardTitleCls = isKm
      ? "text-[16px] font-bold leading-snug text-[#191919] sm:text-[17px]"
      : "text-sm font-bold text-[#191919] sm:text-base";
    const btnTextCls = isKm ? "text-[14px]" : "text-xs";

    return (
      <div className="space-y-4">
        {/* Compact Account Summary Header */}
        <div className="flex items-center gap-3.5 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
          <div className="relative shrink-0">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleAvatarChange}
              className="hidden"
            />
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={displayName}
                className="size-14 rounded-full object-cover ring-4 ring-[#FFF0F1]"
              />
            ) : (
              <span className="grid size-14 place-items-center rounded-full bg-[#BE123C] text-xl font-bold text-white ring-4 ring-[#FFF0F1]">
                {avatarInitial}
              </span>
            )}
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => avatarInputRef.current?.click()}
              aria-label={isKm ? "ប្តូររូបភាពគណនី" : "Upload profile photo"}
              title={isKm ? "ប្តូររូបភាពគណនី" : "Upload profile photo"}
              className="absolute -bottom-0.5 -right-0.5 grid size-6 place-items-center rounded-full border-2 border-white bg-[#191919] text-white shadow-sm transition hover:bg-[#E52D43] disabled:opacity-60"
            >
              {uploadingAvatar ? (
                <Loader2 size={11} className="animate-spin" />
              ) : (
                <Camera size={11} />
              )}
            </button>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className={`truncate font-bold tracking-tight text-[#191919] ${
                  isKm ? "text-xl leading-snug sm:text-2xl" : "text-lg sm:text-xl"
                }`}
              >
                {displayName}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full bg-[#FFF0F1] px-2.5 py-0.5 font-semibold text-[#BE123C] ${
                  isKm ? "text-[13px] leading-snug" : "text-[11px]"
                }`}
              >
                <ShieldCheck size={13} />
                {user?.role === "ADMIN"
                  ? isKm
                    ? "អ្នកគ្រប់គ្រង"
                    : "Admin"
                  : isKm
                    ? "អតិថិជន"
                    : "Customer"}
              </span>
            </div>
            <div
              className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[#667085] ${
                isKm ? "text-[13.5px] leading-relaxed" : "text-xs"
              }`}
            >
              {user?.username && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F8FA] px-2 py-0.5 text-[11px] font-semibold text-[#344054] ring-1 ring-[#EAECF0]">
                  @{user.username}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 truncate">
                <Mail size={13} className="shrink-0 text-[#98A2B3]" />
                {user?.email || "—"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays size={13} className="shrink-0 text-[#98A2B3]" />
                {isKm ? `សមាជិកតាំងពី ${memberSince}` : `Member since ${memberSince}`}
              </span>
            </div>
          </div>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-12">
          {/* Left: Personal Details */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5 lg:col-span-7"
          >
            <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-3.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#FFF0F1] text-[#BE123C]">
                <User size={17} />
              </span>
              <div>
                <h2 className={cardTitleCls}>
                  {isKm ? "ព័ត៌មានផ្ទាល់ខ្លួន" : "Personal Details"}
                </h2>
                <p className={hintCls}>
                  {isKm
                    ? "កែសម្រួលឈ្មោះបង្ហាញ និងលេខទូរស័ព្ទទំនាក់ទំនងរបស់អ្នក។"
                    : "Update your display name and contact phone number."}
                </p>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className={labelCls}>
                  {isKm ? "ឈ្មោះពេញ *" : "Full Name *"}
                </label>
                <div className="relative mt-1.5">
                  <User
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                  />
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder={isKm ? "បញ្ចូលឈ្មោះពេញ" : "Your full name"}
                    className="w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
                  />
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  {isKm ? "លេខទូរស័ព្ទ" : "Phone Number"}
                </label>
                <div className="relative mt-1.5">
                  <Phone
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                  />
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+855 12 345 678"
                    className="w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2.5 pl-10 pr-3.5 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className={labelCls}>
                    {isKm ? "ឈ្មោះអ្នកប្រើ" : "Username"}
                  </label>
                  <span
                    className={`inline-flex items-center gap-1 font-medium text-[#667085] ${
                      isKm ? "text-[12.5px]" : "text-[11px]"
                    }`}
                  >
                    <Lock size={11} />
                    {isKm ? "មិនអាចកែប្រែបាន" : "Read-only"}
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#98A2B3]">
                    @
                  </span>
                  <input
                    type="text"
                    disabled
                    value={user?.username || "—"}
                    className="w-full cursor-not-allowed rounded-xl border border-[#EAECF0] bg-[#F7F8FA] py-2.5 pl-8 pr-3.5 text-sm text-[#667085]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label className={labelCls}>
                    {isKm ? "អ៊ីមែល" : "Email Address"}
                  </label>
                  <span
                    className={`inline-flex items-center gap-1 font-medium text-[#667085] ${
                      isKm ? "text-[12.5px]" : "text-[11px]"
                    }`}
                  >
                    <Lock size={11} />
                    {isKm ? "មិនអាចកែប្រែបាន" : "Read-only"}
                  </span>
                </div>
                <div className="relative mt-1.5">
                  <Mail
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#98A2B3]"
                  />
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full cursor-not-allowed rounded-xl border border-[#EAECF0] bg-[#F7F8FA] py-2.5 pl-10 pr-3.5 text-sm text-[#667085]"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#EAECF0] pt-3.5 sm:flex-row sm:items-center sm:justify-end">
              {isProfileDirty && (
                <button
                  type="button"
                  onClick={() =>
                    setProfileForm({
                      fullName: user?.fullName || "",
                      phone: user?.phone || "",
                    })
                  }
                  className={`h-11 rounded-xl border border-[#EAECF0] bg-white px-4 font-semibold text-[#344054] transition hover:bg-[#F7F8FA] sm:h-10 ${btnTextCls}`}
                >
                  {isKm ? "បោះបង់" : "Reset"}
                </button>
              )}
              <button
                type="submit"
                disabled={savingProfile || !isProfileDirty}
                className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 font-semibold text-white shadow-xs transition hover:bg-[#C91F35] disabled:cursor-not-allowed disabled:opacity-50 sm:h-10 ${btnTextCls}`}
              >
                <CheckCircle2 size={16} />
                {savingProfile
                  ? isKm
                    ? "កំពុងរក្សាទុក..."
                    : "Saving..."
                  : isKm
                    ? "រក្សាទុកការផ្លាស់ប្តូរ"
                    : "Save Changes"}
              </button>
            </div>
          </form>

          {/* Right: Preferences & Security */}
          <div className="space-y-4 lg:col-span-5">
            {/* Preferences */}
            <div className="space-y-3.5 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5">
              <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#EEF2FF] text-[#1D4ED8]">
                  <Globe size={17} />
                </span>
                <div>
                  <h2 className={cardTitleCls}>
                    {isKm ? "ការកំណត់បង្ហាញ" : "Preferences"}
                  </h2>
                  <p className={hintCls}>
                    {isKm ? "ជ្រើសរើសភាសា និងរូបិយប័ណ្ណលំនាំដើម។" : "Choose your language and currency."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Globe size={16} className="shrink-0 text-[#667085]" />
                  <p
                    className={`font-semibold text-[#191919] ${
                      isKm ? "text-[14.5px] leading-relaxed" : "text-xs sm:text-sm"
                    }`}
                  >
                    {isKm ? "ភាសាប្រព័ន្ធ" : "Language"}
                  </p>
                </div>
                <div className={`inline-flex rounded-xl border border-[#EAECF0] bg-[#F7F8FA] p-1 font-semibold ${btnTextCls}`}>
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`rounded-lg px-3.5 py-1.5 transition ${
                      language === "en"
                        ? "bg-[#E52D43] text-white shadow-xs"
                        : "text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("km")}
                    className={`rounded-lg px-3.5 py-1.5 transition ${
                      language === "km"
                        ? "bg-[#E52D43] text-white shadow-xs"
                        : "text-[#667085] hover:text-[#191919]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#EAECF0] pt-3.5">
                <div className="flex items-center gap-2">
                  <Coins size={16} className="shrink-0 text-[#667085]" />
                  <p
                    className={`font-semibold text-[#191919] ${
                      isKm ? "text-[14.5px] leading-relaxed" : "text-xs sm:text-sm"
                    }`}
                  >
                    {isKm ? "រូបិយប័ណ្ណ" : "Currency"}
                  </p>
                </div>
                <div className={`inline-flex rounded-xl border border-[#EAECF0] bg-[#F7F8FA] p-1 font-semibold ${btnTextCls}`}>
                  {["USD", "KHR"].map((cur) => (
                    <button
                      key={cur}
                      type="button"
                      onClick={() => {
                        setPreferredCurrency(cur);
                        onToast?.(
                          isKm
                            ? `បានជ្រើសរើសរូបិយប័ណ្ណ ${cur}`
                            : `Preferred currency set to ${cur}.`
                        );
                      }}
                      className={`rounded-lg px-3.5 py-1.5 transition ${
                        preferredCurrency === cur
                          ? "bg-[#E52D43] text-white shadow-xs"
                          : "text-[#667085] hover:text-[#191919]"
                      }`}
                    >
                      {cur === "USD" ? "USD ($)" : "KHR (៛)"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Security & Password */}
            <form
              onSubmit={handleChangePassword}
              className="space-y-3.5 rounded-2xl border border-[#EAECF0] bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:p-5"
            >
              <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-[#C2410C]">
                  <KeyRound size={17} />
                </span>
                <div>
                  <h2 className={cardTitleCls}>
                    {isKm ? "សុវត្ថិភាព និងពាក្យសម្ងាត់" : "Security & Password"}
                  </h2>
                  <p className={hintCls}>
                    {isKm ? "ប្រើពាក្យសម្ងាត់យ៉ាងតិច 6 តួអក្សរ។" : "Use at least 6 characters for security."}
                  </p>
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  {isKm ? "ពាក្យសម្ងាត់បច្ចុប្បន្ន" : "Current Password"}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showCurrentPw ? "text" : "password"}
                    required
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2.5 pl-3.5 pr-10 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    aria-label="Toggle current password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#344054]"
                  >
                    {showCurrentPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  {isKm ? "ពាក្យសម្ងាត់ថ្មី" : "New Password"}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showNewPw ? "text" : "password"}
                    required
                    minLength={6}
                    value={pwForm.newPassword}
                    onChange={(e) => {
                      setPwForm((f) => ({ ...f, newPassword: e.target.value }));
                      if (pwError) setPwError("");
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2.5 pl-3.5 pr-10 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    aria-label="Toggle new password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#344054]"
                  >
                    {showNewPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className={labelCls}>
                  {isKm ? "បញ្ជាក់ពាក្យសម្ងាត់ថ្មី" : "Confirm New Password"}
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showConfirmPw ? "text" : "password"}
                    required
                    minLength={6}
                    value={pwForm.confirmPassword}
                    onChange={(e) => {
                      setPwForm((f) => ({ ...f, confirmPassword: e.target.value }));
                      if (pwError) setPwError("");
                    }}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/60 py-2.5 pl-3.5 pr-10 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white focus:ring-2 focus:ring-[#E52D43]/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((v) => !v)}
                    aria-label="Toggle confirm password visibility"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#98A2B3] hover:text-[#344054]"
                  >
                    {showConfirmPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {pwError && (
                <p
                  className={`rounded-lg bg-rose-50 px-3 py-2 font-medium text-rose-600 ${
                    isKm ? "text-[13.5px] leading-relaxed" : "text-xs"
                  }`}
                >
                  {pwError}
                </p>
              )}

              <button
                type="submit"
                disabled={savingPw}
                className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#E52D43] px-5 font-semibold text-white shadow-xs transition hover:bg-[#C91F35] disabled:opacity-60 sm:h-10 ${btnTextCls}`}
              >
                <CheckCircle2 size={16} />
                {savingPw
                  ? isKm
                    ? "កំពុងផ្លាស់ប្តូរ..."
                    : "Updating..."
                  : isKm
                    ? "ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់"
                    : "Update Password"}
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Sign Out Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-100 bg-white p-4 shadow-[0_2px_10px_rgba(16,24,40,0.03)] sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <p className={cardTitleCls}>
              {isKm ? "ចាកចេញពីគណនី" : "Sign Out"}
            </p>
            <p className={hintCls}>
              {isKm
                ? "ចាកចេញពីសម័យបច្ចុប្បន្នរបស់អ្នកនៅលើឧបករណ៍នេះ។"
                : "Sign out of your current session on this device."}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className={`inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-100/70 sm:h-10 sm:w-auto ${btnTextCls}`}
          >
            <LogOut size={16} /> {isKm ? "ចាកចេញពីគណនី" : "Sign Out"}
          </button>
        </div>
      </div>
    );
  }

  return null;
}

export default CustomerAccountViews;
