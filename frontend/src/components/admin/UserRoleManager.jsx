import {
  CheckCircle2,
  KeyRound,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";

const PERMISSION_MATRIX = [
  { capability: "Admin Control Center (/admin)", admin: true, customer: false },
  { capability: "User Management & Role Assignment", admin: true, customer: false },
  { capability: "Customer Directory & Account Status", admin: true, customer: false },
  { capability: "Template Management (Create / Edit)", admin: true, customer: false },
  { capability: "Payment Verification & Status", admin: true, customer: false },
  { capability: "Platform Settings & Audit Logs", admin: true, customer: false },
  { capability: "Customer Workspace (/dashboard)", admin: true, customer: true },
  { capability: "Create & Publish Own Events (/i/:slug)", admin: true, customer: true },
  { capability: "Manage Own Guests, RSVPs & Budget", admin: true, customer: true },
];

function UserRoleManager({
  mode = "users",
  users = [],
  customRoles = [],
  currentUserId,
  onCreateUser,
  onChangeRole,
  onToggleStatus,
  onDeleteUser,
  onSaveCustomRoles,
  onOpenUsersTab,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "CUSTOMER",
  });
  const [roleForm, setRoleForm] = useState({
    name: "",
    description: "",
    permissions: ["Customer Workspace (/dashboard)"],
  });

  const adminCount = useMemo(() => users.filter((u) => u.role === "ADMIN").length, [users]);
  const customerCount = useMemo(() => users.filter((u) => u.role === "CUSTOMER").length, [users]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !u.isActive) return false;
      if (statusFilter === "SUSPENDED" && u.isActive) return false;
      if (q) {
        return (
          u.fullName.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.phone || "").toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await onCreateUser?.(form);
      if (ok) {
        setShowCreateModal(false);
        setForm({ fullName: "", email: "", phone: "", password: "", role: "CUSTOMER" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRolePermission = (cap) => {
    setRoleForm((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(cap)
        ? prev.permissions.filter((p) => p !== cap)
        : [...prev.permissions, cap],
    }));
  };

  const handleCreateRoleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = roleForm.name.trim();
    if (!cleanName) return;
    setSubmitting(true);
    try {
      const next = [
        ...customRoles,
        {
          id: `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
          name: cleanName,
          description: roleForm.description.trim() || "Custom platform role",
          permissions: roleForm.permissions,
        },
      ];
      const ok = await onSaveCustomRoles?.(next);
      if (ok) {
        setShowRoleModal(false);
        setRoleForm({
          name: "",
          description: "",
          permissions: ["Customer Workspace (/dashboard)"],
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCustomRole = async (roleId) => {
    const next = customRoles.filter((r) => r.id !== roleId);
    await onSaveCustomRoles?.(next);
  };

  if (mode === "roles") {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#302544]">Roles &amp; Permissions</h2>
            <p className="text-xs text-[#9589A8]">
              Platform access levels enforced by AdminRoute, ProtectedRoute, and backend authorization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E4D9EE] bg-[#FAF7FD] px-4 py-2 text-xs font-semibold text-[#302544] transition hover:border-[#8F78A8] hover:bg-[#F3EDF8]"
            >
              <Plus size={14} /> Add Role
            </button>
            <button
              type="button"
              onClick={onOpenUsersTab}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.24)] transition hover:brightness-105"
            >
              <Users size={14} /> Manage User Roles
            </button>
          </div>
        </div>

        {/* Role Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#EAE4F1] bg-[#FAF7FD] p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#8F78A8] to-[#76539A] text-white">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#302544]">Administrator (ADMIN)</h3>
                  <p className="text-xs text-[#7A6F8E]">Full platform control &amp; user management</p>
                </div>
              </div>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#76539A] shadow-2xs">
                {adminCount} {adminCount === 1 ? "user" : "users"}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE4F1] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-[#F3EDF8] text-[#76539A]">
                  <Shield size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#302544]">Customer (CUSTOMER)</h3>
                  <p className="text-xs text-[#7A6F8E]">Personal event &amp; invitation workspace</p>
                </div>
              </div>
              <span className="rounded-full bg-[#F3EDF8] px-3 py-1 text-xs font-bold text-[#76539A]">
                {customerCount} {customerCount === 1 ? "user" : "users"}
              </span>
            </div>
          </div>
        </div>

        {/* Custom Roles Added by Admin */}
        {customRoles.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {customRoles.map((role) => (
              <div
                key={role.id}
                className="flex items-start justify-between gap-3 rounded-2xl border border-[#EAE4F1] bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#F3EDF8] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#76539A]">
                      Custom Role
                    </span>
                    <h3 className="text-sm font-bold text-[#302544]">{role.name}</h3>
                  </div>
                  <p className="mt-1 text-xs text-[#7A6F8E]">{role.description}</p>
                  <p className="mt-2 text-[11px] font-medium text-[#9589A8]">
                    {role.permissions?.length || 0} permissions enabled
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomRole(role.id)}
                  title="Remove custom role"
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Permission Matrix */}
        <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1] bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAE4F1] bg-[#F7F4FA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
                <th className="px-5 py-3.5">Capability / Module</th>
                <th className="px-5 py-3.5 text-center">ADMIN</th>
                <th className="px-5 py-3.5 text-center">CUSTOMER</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAE4F1]">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-[#F7F4FA]/40">
                  <td className="px-5 py-3.5 font-medium text-[#302544]">{row.capability}</td>
                  <td className="px-5 py-3.5 text-center">
                    {row.admin ? (
                      <CheckCircle2 size={16} className="mx-auto text-emerald-600" />
                    ) : (
                      <span className="text-xs text-[#C5BBD2]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    {row.customer ? (
                      <CheckCircle2 size={16} className="mx-auto text-emerald-600" />
                    ) : (
                      <span className="text-xs text-[#C5BBD2]">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {/* Create Custom Role Modal */}
        {showRoleModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
            onClick={() => setShowRoleModal(false)}
          >
            <div
              className="w-full max-w-lg rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-xl bg-[#F3EDF8] text-[#76539A]">
                    <KeyRound size={16} />
                  </span>
                  <h3 className="text-base font-semibold text-[#302544]">Add New Role</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="grid size-8 place-items-center rounded-full border border-[#EAE4F1] text-[#302544]"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleCreateRoleSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Role Name</label>
                  <input
                    type="text"
                    required
                    value={roleForm.name}
                    onChange={(e) => setRoleForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Moderator, Support Staff"
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Description</label>
                  <input
                    type="text"
                    value={roleForm.description}
                    onChange={(e) => setRoleForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="What this role can manage"
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Permissions</label>
                  <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-xl border border-[#EAE4F1] p-3">
                    {PERMISSION_MATRIX.map((item) => (
                      <label key={item.capability} className="flex items-center gap-2.5 text-xs text-[#302544]">
                        <input
                          type="checkbox"
                          checked={roleForm.permissions.includes(item.capability)}
                          onChange={() => toggleRolePermission(item.capability)}
                          className="accent-[#76539A]"
                        />
                        <span>{item.capability}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105 disabled:opacity-60"
                >
                  {submitting ? "Saving..." : "Save Role"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#302544]">User Management</h2>
          <p className="text-xs text-[#9589A8]">
            {filteredUsers.length} accounts · {adminCount} admins, {customerCount} customers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9589A8]"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="rounded-xl border border-[#EAE4F1] bg-[#F7F4FA]/60 py-2 pl-9 pr-3.5 text-xs text-[#302544] outline-none focus:border-[#8B79B9] focus:bg-white"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544] outline-none focus:border-[#8B79B9]"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="CUSTOMER">Customer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#EAE4F1] bg-white px-3 py-2 text-xs font-medium text-[#302544] outline-none focus:border-[#8B79B9]"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>

          <button
            type="button"
            onClick={() => setShowCreateModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_16px_rgba(118,83,154,0.24)] transition hover:brightness-105"
          >
            <Plus size={14} /> Add User
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#EAE4F1] bg-white">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#EAE4F1] bg-[#F7F4FA]/70 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9589A8]">
              <th className="px-4 py-3.5">User</th>
              <th className="px-4 py-3.5">Email</th>
              <th className="px-4 py-3.5">Role</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Events</th>
              <th className="px-4 py-3.5">Joined</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4F1]">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-sm text-[#9589A8]">
                  No matching users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const isSelf = u.id === currentUserId;
                return (
                  <tr key={u.id} className="transition hover:bg-[#F7F4FA]/40">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[#302544]">
                        {u.fullName}{" "}
                        {isSelf && (
                          <span className="ml-1 rounded-full bg-[#F3EDF8] px-2 py-0.5 text-[10px] font-semibold text-[#76539A]">
                            You
                          </span>
                        )}
                      </p>
                      {u.phone && <p className="text-xs text-[#9589A8]">{u.phone}</p>}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#7A6F8E]">{u.email}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={u.role}
                        disabled={isSelf}
                        onChange={(e) => onChangeRole?.(u, e.target.value)}
                        aria-label={`Role for ${u.fullName}`}
                        className={`rounded-full border px-3 py-1 text-xs font-semibold outline-none ${
                          u.role === "ADMIN"
                            ? "border-[#D8C9EA] bg-[#F3EDF8] text-[#76539A]"
                            : "border-[#EAE4F1] bg-[#F7F4FA] text-[#5A4B66]"
                        } disabled:opacity-70`}
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="CUSTOMER">CUSTOMER</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          u.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {u.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#302544]">
                      {u._count?.events || 0}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#9589A8]">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => onToggleStatus?.(u)}
                          title={u.isActive ? "Suspend account" : "Activate account"}
                          className={`rounded-lg border p-1.5 disabled:opacity-40 ${
                            u.isActive
                              ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                              : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                          }`}
                        >
                          {u.isActive ? <UserX size={14} /> : <UserCheck size={14} />}
                        </button>
                        {u.role !== "ADMIN" && (
                          <button
                            type="button"
                            onClick={() => onDeleteUser?.(u)}
                            title="Delete customer"
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302544]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EAE4F1] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-8 place-items-center rounded-xl bg-[#F3EDF8] text-[#76539A]">
                  <KeyRound size={16} />
                </span>
                <h3 className="text-base font-semibold text-[#302544]">Create User Account</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="grid size-8 place-items-center rounded-full border border-[#EAE4F1] text-[#302544]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Sokha Chan"
                  className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="user@evorainvite.com"
                  className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Phone (optional)</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+855 12 345 678"
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#5A4B66]">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-[#EAE4F1] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#8F78A8]"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5A4B66]">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Minimum 6 characters"
                  className="mt-1 w-full rounded-xl border border-[#EAE4F1] px-3.5 py-2.5 text-sm outline-none focus:border-[#8F78A8]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 w-full rounded-full bg-gradient-to-r from-[#8F78A8] to-[#76539A] py-2.5 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(118,83,154,0.28)] transition hover:brightness-105 disabled:opacity-60"
              >
                {submitting ? "Creating..." : "Create User"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserRoleManager;
