import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  LogOut,
  Receipt,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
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

  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [savingPw, setSavingPw] = useState(false);
  const [preferredCurrency, setPreferredCurrency] = useState("USD");

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await apiRequest("/users/me", {
        method: "PATCH",
        body: JSON.stringify(profileForm),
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
    setSavingPw(true);
    try {
      await apiRequest("/auth/change-password", {
        method: "POST",
        body: JSON.stringify(pwForm),
      });
      setPwForm({ currentPassword: "", newPassword: "" });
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
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#EAECF0] bg-gradient-to-r from-[#F7F8FA] to-white p-6 shadow-[0_6px_24px_rgba(48,36,58,0.03)]">
          <div className="flex items-center gap-4">
            <span className="grid size-16 shrink-0 place-items-center rounded-[12px] bg-[#E52D43] text-2xl font-bold text-white shadow-xs">
              {(user?.fullName || "U").charAt(0).toUpperCase()}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-[#191919] sm:text-2xl">
                  {user?.fullName || (isKm ? "គណនីរបស់ខ្ញុំ" : "My Profile")}
                </h1>
                <span className="rounded-full bg-[#FFF0F1] px-3 py-0.5 text-[11px] font-semibold text-[#C91F35]">
                  {user?.role === "ADMIN" ? "Admin" : "Customer"}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#667085]">{user?.email}</p>
              <p className="mt-1 text-[11px] font-medium text-[#C91F35]">
                {isKm ? "សមាជិកតាំងពី" : "Member since"}{" "}
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-5 py-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut size={14} /> {isKm ? "ចាកចេញ" : "Sign Out"}
          </button>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          {/* Left: Personal Details */}
          <form
            onSubmit={handleSaveProfile}
            className="space-y-5 rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-[0_6px_24px_rgba(48,36,58,0.03)] lg:col-span-7"
          >
            <div className="flex items-center gap-2.5 border-b border-[#EAECF0] pb-4">
              <span className="grid size-9 place-items-center rounded-xl bg-[#FFF0F1] text-[#C91F35]">
                <User size={17} />
              </span>
              <div>
                <h2 className="text-base font-semibold text-[#191919]">
                  {isKm ? "ព័ត៌មានផ្ទាល់ខ្លួន" : "Personal Details"}
                </h2>
                <p className="text-xs text-[#667085]">
                  {isKm ? "កែសម្រួលឈ្មោះ និងលេខទូរស័ព្ទ" : "Update your name and contact number"}
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {isKm ? "ឈ្មោះពេញ" : "Full Name"}
                </label>
                <input
                  type="text"
                  required
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#E52D43] focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {isKm ? "លេខទូរស័ព្ទ" : "Phone Number"}
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+855 12 345 678"
                  className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#E52D43] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-[#344054]">
                {isKm ? "អ៊ីមែល" : "Email Address"}
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA] px-3.5 py-2.5 text-sm text-[#667085]"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex items-center gap-2 rounded-full bg-[#E52D43] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
            >
              <CheckCircle2 size={15} />{" "}
              {savingProfile ? "Saving..." : isKm ? "រក្សាទុក" : "Save Profile"}
            </button>
          </form>

          {/* Right: Preferences & Security */}
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-[0_6px_24px_rgba(48,36,58,0.03)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAECF0] pb-4">
                <div>
                  <p className="text-sm font-semibold text-[#191919]">
                    {isKm ? "ភាសាប្រព័ន្ធ" : "Interface Language"}
                  </p>
                  <p className="text-xs text-[#667085]">English / ខ្មែរ</p>
                </div>
                <div className="inline-flex rounded-full border border-[#EAECF0] bg-[#F7F8FA] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setLanguage("en")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      language === "en" ? "bg-[#C91F35] text-white shadow-xs" : "text-[#667085]"
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage("km")}
                    className={`rounded-full px-3.5 py-1.5 transition ${
                      language === "km" ? "bg-[#C91F35] text-white shadow-xs" : "text-[#667085]"
                    }`}
                  >
                    ខ្មែរ
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#191919]">
                    {isKm ? "រូបិយប័ណ្ណលំនាំដើម" : "Preferred Currency"}
                  </p>
                  <p className="text-xs text-[#667085]">USD ($) or KHR (៛)</p>
                </div>
                <select
                  value={preferredCurrency}
                  onChange={(e) => {
                    setPreferredCurrency(e.target.value);
                    onToast?.(`Preferred currency set to ${e.target.value}.`);
                  }}
                  className="rounded-full border border-[#EAECF0] bg-[#F7F8FA] px-4 py-2 text-xs font-semibold text-[#191919] outline-none focus:border-[#E52D43]"
                >
                  <option value="USD">USD ($)</option>
                  <option value="KHR">KHR (៛)</option>
                </select>
              </div>
            </div>

            <form
              onSubmit={handleChangePassword}
              className="space-y-4 rounded-3xl border border-[#EAECF0] bg-white p-6 shadow-[0_6px_24px_rgba(48,36,58,0.03)]"
            >
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-[#FFF0F1] text-[#C91F35]">
                  <KeyRound size={16} />
                </span>
                <h2 className="text-base font-semibold text-[#191919]">
                  {isKm ? "ផ្លាស់ប្តូរពាក្យសម្ងាត់" : "Change Password"}
                </h2>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {isKm ? "ពាក្យសម្ងាត់បច្ចុប្បន្ន" : "Current Password"}
                </label>
                <input
                  type="password"
                  required
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#E52D43] focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">
                  {isKm ? "ពាក្យសម្ងាត់ថ្មី" : "New Password"}
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                  className="mt-1.5 w-full rounded-xl border border-[#EAECF0] bg-[#F7F8FA]/50 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#E52D43] focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={savingPw}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E52D43] px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:brightness-105 disabled:opacity-60"
              >
                <CheckCircle2 size={15} />
                {savingPw
                  ? "Updating..."
                  : isKm
                    ? "ធ្វើបច្ចុប្បន្នភាពពាក្យសម្ងាត់"
                    : "Update Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

export default CustomerAccountViews;
