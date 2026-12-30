import {
  ArrowUpDown,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Pencil,
  Phone,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import KpiCard from "../ui/KpiCard";
import { apiRequest } from "../../services/api";
import { normalizeUsernameInput, validateUsername } from "../../utils/username";

const PERMISSION_MATRIX = [
  { capability: "Admin Control Center (/admin)", admin: true, customer: false },
  { capability: "User Management & Role Assignment", admin: true, customer: false },
  { capability: "Customer Directory & Account Status", admin: true, customer: false },
  { capability: "Template Management (Create / Edit)", admin: true, customer: false },
  { capability: "Payment Verification & Status", admin: true, customer: false },
  { capability: "Platform Settings & Audit Logs", admin: true, customer: false },
  { capability: "Customer Workspace (/dashboard)", admin: false, customer: true },
  { capability: "Create & Publish Own Events (/i/:slug)", admin: true, customer: true },
  { capability: "Manage Own Guests, RSVPs & Budget", admin: true, customer: true },
];

const PAGE_SIZE = 10;

function UserRoleManager({
  mode = "users",
  users = [],
  customRoles = [],
  currentUserId,
  onCreateUser,
  onUpdateUser,
  onChangeRole,
  onToggleStatus,
  onDeleteUser,
  onResetPassword,
  onSaveCustomRoles,
  onOpenUsersTab,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [page, setPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [detailUser, setDetailUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
  });
  const [editUsernameError, setEditUsernameError] = useState("");
  const [resetTarget, setResetTarget] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetError, setResetError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    fullName: "",
    username: "",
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
  const activeCount = useMemo(() => users.filter((u) => u.isActive).length, [users]);
  const suspendedCount = useMemo(() => users.filter((u) => !u.isActive).length, [users]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "createdAt" || field === "events" ? "desc" : "asc");
    }
    setPage(1);
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter === "ACTIVE" && !u.isActive) return false;
      if (statusFilter === "SUSPENDED" && u.isActive) return false;
      if (q) {
        return (
          (u.fullName || "").toLowerCase().includes(q) ||
          (u.username || "").toLowerCase().includes(q) ||
          (u.email || "").toLowerCase().includes(q) ||
          (u.phone || "").toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === "fullName") cmp = (a.fullName || "").localeCompare(b.fullName || "");
      else if (sortBy === "role") cmp = (a.role || "").localeCompare(b.role || "");
      else if (sortBy === "events") cmp = (a._count?.events || 0) - (b._count?.events || 0);
      else cmp = new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [users, search, roleFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openUserDetails = async (u) => {
    setDetailUser({ ...u, events: null });
    if (u.role === "CUSTOMER") {
      setDetailLoading(true);
      try {
        const res = await apiRequest(`/admin/customers/${u.id}`);
        if (res.data) {
          setDetailUser((prev) => (prev?.id === u.id ? { ...prev, ...res.data } : prev));
        }
      } catch {
        // Keep basic user record if detail fetch fails
      } finally {
        setDetailLoading(false);
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    try {
      await onDeleteUser?.(deleteTarget);
      setDeleteTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (u) => {
    setEditTarget(u);
    setEditUsernameError("");
    setEditForm({
      fullName: u.fullName || "",
      username: u.username || "",
      email: u.email || "",
      phone: u.phone || "",
    });
  };

  const handleConfirmEditUser = async (e) => {
    e.preventDefault();
    if (!editTarget) return;

    const normalizedUsername = normalizeUsernameInput(editForm.username);
    const formatError = validateUsername(normalizedUsername);
    if (formatError) {
      setEditUsernameError(formatError);
      return;
    }

    if (
      normalizedUsername &&
      users.some(
        (u) =>
          u.id !== editTarget.id &&
          (u.username || "").toLowerCase() === normalizedUsername.toLowerCase()
      )
    ) {
      setEditUsernameError("This username is already taken.");
      return;
    }

    setEditUsernameError("");
    setSubmitting(true);
    try {
      const ok = await onUpdateUser?.(editTarget, {
        fullName: editForm.fullName.trim(),
        username: normalizedUsername || null,
        email: editForm.email.trim(),
        phone: editForm.phone.trim() || null,
      });
      if (ok) setEditTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const openResetModal = (u) => {
    setResetTarget(u);
    setNewPassword("");
    setConfirmNewPassword("");
    setShowResetPassword(false);
    setResetError("");
  };

  const handleConfirmResetPassword = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetError("");
    if (newPassword.length < 6) {
      setResetError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setResetError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const ok = await onResetPassword?.(resetTarget, newPassword);
      if (ok) {
        setResetTarget(null);
        setNewPassword("");
        setConfirmNewPassword("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const ok = await onCreateUser?.(form);
      if (ok) {
        setShowCreateModal(false);
        setForm({ fullName: "", username: "", email: "", phone: "", password: "", role: "CUSTOMER" });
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
            <h2 className="text-xl font-bold text-[#191919]">Roles &amp; Permissions</h2>
            <p className="text-[13px] text-[#667085]">
              Platform access levels enforced by AdminRoute, ProtectedRoute, and backend authorization.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowRoleModal(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#EAECF0] bg-white px-4 text-[13px] font-semibold text-[#191919] transition hover:border-[#191919]"
            >
              <Plus size={15} /> Add Role
            </button>
            <button
              type="button"
              onClick={onOpenUsersTab}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-[13px] font-semibold text-white transition hover:bg-[#C91F35]"
            >
              <Users size={15} /> Manage User Roles
            </button>
          </div>
        </div>

        {/* Role Summary Cards */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-[#E52D43] text-white">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#191919]">Administrator (ADMIN)</h3>
                  <p className="text-[13px] text-[#667085]">Full platform control &amp; user management</p>
                </div>
              </div>
              <span className="rounded-md bg-[#FFF0F1] px-3 py-1 text-xs font-bold text-[#E52D43]">
                {adminCount} {adminCount === 1 ? "user" : "users"}
              </span>
            </div>
          </div>

          <div className="rounded-[12px] border border-[#EAECF0] bg-white p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-lg bg-[#F7F8FA] text-[#191919]">
                  <Shield size={18} />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-[#191919]">Customer (CUSTOMER)</h3>
                  <p className="text-[13px] text-[#667085]">Personal event &amp; invitation workspace</p>
                </div>
              </div>
              <span className="rounded-md bg-[#F7F8FA] px-3 py-1 text-xs font-bold text-[#344054]">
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
                className="flex items-start justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-white p-5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-[#FFF0F1] px-2.5 py-0.5 text-xs font-bold uppercase text-[#E52D43]">
                      Custom Role
                    </span>
                    <h3 className="text-sm font-bold text-[#191919]">{role.name}</h3>
                  </div>
                  <p className="mt-1 text-[13px] text-[#667085]">{role.description}</p>
                  <p className="mt-2 text-xs font-medium text-[#667085]">
                    {role.permissions?.length || 0} permissions enabled
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCustomRole(role.id)}
                  title="Remove custom role"
                  className="rounded-lg border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Permission Matrix */}
        <div className="overflow-x-auto rounded-[12px] border border-[#EAECF0] bg-white">
          <table className="w-full min-w-[560px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-[13px] font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="px-5 py-3.5">Capability / Module</th>
                <th className="px-5 py-3.5 text-center">ADMIN</th>
                <th className="px-5 py-3.5 text-center">CUSTOMER</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {PERMISSION_MATRIX.map((row) => (
                <tr key={row.capability} className="hover:bg-[#F7F8FA]/60">
                  <td className="px-5 py-3.5 font-medium text-[#191919]">{row.capability}</td>
                  <td className="px-5 py-3.5 text-center">
                    {row.admin ? (
                      <CheckCircle2 size={16} className="mx-auto text-emerald-600" />
                    ) : (
                      <span className="text-xs text-[#D0D5DD]">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 text-center">
                    {row.customer ? (
                      <CheckCircle2 size={16} className="mx-auto text-emerald-600" />
                    ) : (
                      <span className="text-xs text-[#D0D5DD]">—</span>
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
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
            onClick={() => setShowRoleModal(false)}
          >
            <div
              className="w-full max-w-lg rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-9 place-items-center rounded-lg bg-[#FFF0F1] text-[#E52D43]">
                    <KeyRound size={16} />
                  </span>
                  <h3 className="text-base font-bold text-[#191919]">Add New Role</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
                >
                  <X size={15} />
                </button>
              </div>

              <form onSubmit={handleCreateRoleSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Role Name</label>
                  <input
                    type="text"
                    required
                    value={roleForm.name}
                    onChange={(e) => setRoleForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Moderator, Support Staff"
                    className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#344054]">Description</label>
                  <input
                    type="text"
                    value={roleForm.description}
                    onChange={(e) => setRoleForm((f) => ({ ...f, description: e.target.value }))}
                    placeholder="What this role can manage"
                    className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#344054]">Permissions</label>
                  <div className="mt-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-[#EAECF0] p-3">
                    {PERMISSION_MATRIX.map((item) => (
                      <label key={item.capability} className="flex items-center gap-2.5 text-[13px] text-[#191919]">
                        <input
                          type="checkbox"
                          checked={roleForm.permissions.includes(item.capability)}
                          onChange={() => toggleRolePermission(item.capability)}
                          className="accent-[#E52D43]"
                        />
                        <span>{item.capability}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="h-11 w-full rounded-lg bg-[#E52D43] text-sm font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#191919]">User Management</h2>
          <p className="mt-0.5 text-sm text-[#667085]">
            Manage user accounts, role assignments, and platform access.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-4 text-sm font-semibold text-white transition hover:bg-[#C91F35]"
        >
          <Plus size={16} /> Add User
        </button>
      </div>

      {/* Real KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <KpiCard label="Total Users" value={users.length} icon={Users} bgColor="#334155" />
        <KpiCard label="Active Users" value={activeCount} icon={UserCheck} bgColor="#047857" />
        <KpiCard label="Suspended" value={suspendedCount} icon={UserX} bgColor="#BE123C" />
        <KpiCard label="Administrators" value={adminCount} icon={ShieldCheck} bgColor="#7E22CE" />
      </div>

      {/* Search & Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#EAECF0] bg-white p-4">
        <div className="relative w-full sm:w-80">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#667085]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, username, email, or phone..."
            className="h-10 w-full rounded-lg border border-[#EAECF0] bg-[#F7F8FA] pl-9 pr-3.5 text-sm text-[#191919] outline-none transition focus:border-[#E52D43] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Admin</option>
            <option value="CUSTOMER">Customer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="h-10 rounded-lg border border-[#EAECF0] bg-white px-3 text-[13px] font-medium text-[#191919] outline-none focus:border-[#E52D43]"
          >
            <option value="ALL">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="SUSPENDED">Suspended</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="overflow-hidden rounded-[12px] border border-[#EAECF0] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#EAECF0] bg-[#F7F8FA] text-xs font-semibold uppercase tracking-[0.06em] text-[#667085]">
                <th className="w-14 px-4 py-3.5 text-center">No</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("fullName")}
                    className="inline-flex items-center gap-1.5 hover:text-[#191919]"
                  >
                    <span>User</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="px-4 py-3.5">Username</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Phone</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("role")}
                    className="inline-flex items-center gap-1.5 hover:text-[#191919]"
                  >
                    <span>Role</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("events")}
                    className="inline-flex items-center gap-1.5 hover:text-[#191919]"
                  >
                    <span>Events</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => handleSort("createdAt")}
                    className="inline-flex items-center gap-1.5 hover:text-[#191919]"
                  >
                    <span>Joined</span>
                    <ArrowUpDown size={13} />
                  </button>
                </th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-5 py-12 text-center text-sm text-[#667085]">
                    No matching users found.
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u, idx) => {
                  const rowNo = (safePage - 1) * PAGE_SIZE + idx + 1;
                  const isSelf = u.id === currentUserId;
                  const initial = (u.fullName || u.email || "U").charAt(0).toUpperCase();
                  return (
                    <tr key={u.id} className="transition hover:bg-[#F7F8FA]/70">
                      <td className="px-4 py-3.5 text-center text-[13px] font-semibold text-[#667085]">
                        {rowNo}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-[#FFF0F1] text-sm font-bold text-[#E52D43]">
                            {initial}
                          </span>
                          <p className="font-semibold text-[#191919]">
                            {u.fullName}{" "}
                            {isSelf && (
                              <span className="ml-1 rounded-sm bg-[#FFF0F1] px-2 py-0.5 text-[11px] font-bold text-[#E52D43]">
                                You
                              </span>
                            )}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-medium text-[#344054]">
                        {u.username ? `@${u.username}` : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#667085]">{u.email}</td>
                      <td className="px-4 py-3.5 text-[13px] text-[#667085]">
                        {u.phone || "—"}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={u.role}
                          disabled={isSelf}
                          onChange={(e) => onChangeRole?.(u, e.target.value)}
                          aria-label={`Role for ${u.fullName}`}
                          className={`h-8 rounded-md border px-2.5 text-xs font-semibold outline-none ${
                            u.role === "ADMIN"
                              ? "border-[#E52D43]/25 bg-[#FFF0F1] text-[#E52D43]"
                              : "border-[#EAECF0] bg-[#F7F8FA] text-[#344054]"
                          } disabled:opacity-65`}
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="CUSTOMER">CUSTOMER</option>
                        </select>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                            u.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-rose-50 text-rose-700"
                          }`}
                        >
                          {u.isActive ? "Active" : "Suspended"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-semibold text-[#191919]">
                        {u._count?.events || 0}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-[#667085]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            title="Edit information"
                            aria-label={`Edit ${u.fullName}`}
                            className="rounded-lg border border-[#EAECF0] p-2 text-[#667085] transition hover:border-[#1D4ED8] hover:bg-blue-50 hover:text-[#1D4ED8]"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openUserDetails(u)}
                            title="View details"
                            className="rounded-lg border border-[#EAECF0] p-2 text-[#667085] transition hover:border-[#191919] hover:text-[#191919]"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openResetModal(u)}
                            title="Reset password"
                            className="rounded-lg border border-[#EAECF0] p-2 text-[#667085] transition hover:border-[#E52D43] hover:bg-[#FFF0F1] hover:text-[#E52D43]"
                          >
                            <KeyRound size={15} />
                          </button>
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() => onToggleStatus?.(u)}
                            title={u.isActive ? "Suspend account" : "Activate account"}
                            className={`rounded-lg border p-2 transition disabled:opacity-40 ${
                              u.isActive
                                ? "border-amber-200 text-amber-700 hover:bg-amber-50"
                                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                            }`}
                          >
                            {u.isActive ? <UserX size={15} /> : <UserCheck size={15} />}
                          </button>
                          {u.role !== "ADMIN" && !isSelf && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(u)}
                              title="Delete account"
                              className="rounded-lg border border-rose-200 p-2 text-rose-600 transition hover:bg-rose-50"
                            >
                              <Trash2 size={15} />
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

        {/* Pagination Footer */}
        {filteredUsers.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAECF0] bg-[#F7F8FA]/50 px-5 py-3 text-[13px] text-[#667085]">
            <span>
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#EAECF0] bg-white px-2.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919] disabled:opacity-40"
              >
                <ChevronLeft size={14} /> Prev
              </button>
              <span className="px-2 text-xs font-semibold text-[#191919]">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-[#EAECF0] bg-white px-2.5 text-xs font-semibold text-[#191919] transition hover:border-[#191919] disabled:opacity-40"
              >
                Next <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {detailUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setDetailUser(null)}
        >
          <div
            className="w-full max-w-lg rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EAECF0] pb-4">
              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#E52D43] text-lg font-bold text-white">
                  {(detailUser.fullName || detailUser.email || "U").charAt(0).toUpperCase()}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-[#191919]">{detailUser.fullName}</h3>
                  {detailUser.username && (
                    <p className="text-xs font-medium text-[#667085]">@{detailUser.username}</p>
                  )}
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-bold ${
                        detailUser.role === "ADMIN"
                          ? "bg-[#FFF0F1] text-[#E52D43]"
                          : "bg-[#F7F8FA] text-[#344054]"
                      }`}
                    >
                      {detailUser.role}
                    </span>
                    <span
                      className={`rounded-sm px-2 py-0.5 text-[11px] font-bold ${
                        detailUser.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {detailUser.isActive ? "Active" : "Suspended"}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailUser(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <p className="flex items-center gap-2.5 text-[#344054]">
                <Mail size={15} className="text-[#667085]" />
                <span>{detailUser.email}</span>
              </p>
              <p className="flex items-center gap-2.5 text-[#344054]">
                <Phone size={15} className="text-[#667085]" />
                <span>{detailUser.phone || "No phone provided"}</span>
              </p>
              <p className="flex items-center gap-2.5 text-[#344054]">
                <CalendarDays size={15} className="text-[#667085]" />
                <span>Joined {new Date(detailUser.createdAt).toLocaleDateString()}</span>
              </p>
            </div>

            {detailUser.role === "CUSTOMER" && (
              <div className="mt-5 border-t border-[#EAECF0] pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#667085]">
                  Events ({detailUser._count?.events || detailUser.events?.length || 0})
                </p>
                {detailLoading ? (
                  <div className="mt-3 flex items-center gap-2 text-xs text-[#667085]">
                    <Loader2 size={14} className="animate-spin" /> Loading customer events...
                  </div>
                ) : Array.isArray(detailUser.events) && detailUser.events.length > 0 ? (
                  <div className="mt-2.5 max-h-40 space-y-2 overflow-y-auto">
                    {detailUser.events.map((ev) => (
                      <div
                        key={ev.id}
                        className="flex items-center justify-between rounded-lg border border-[#EAECF0] bg-[#F7F8FA] px-3 py-2 text-[13px]"
                      >
                        <span className="truncate font-medium text-[#191919]">{ev.title}</span>
                        <span className="ml-2 shrink-0 text-xs font-semibold text-[#667085]">
                          {ev.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#667085]">No events created yet.</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setResetTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-[#FFF0F1] text-[#E52D43]">
                  <KeyRound size={16} />
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#191919]">Reset Password</h3>
                  <p className="text-xs text-[#667085]">{resetTarget.fullName} · {resetTarget.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleConfirmResetPassword} className="mt-4 space-y-3.5">
              {resetError && (
                <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {resetError}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#344054]">New Password</label>
                <div className="mt-1 flex h-11 items-center rounded-lg border border-[#EAECF0] px-3 focus-within:border-[#E52D43]">
                  <input
                    type={showResetPassword ? "text" : "password"}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full bg-transparent text-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowResetPassword((v) => !v)}
                    className="p-1 text-[#667085] hover:text-[#191919]"
                    aria-label={showResetPassword ? "Hide password" : "Show password"}
                  >
                    {showResetPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Confirm New Password</label>
                <input
                  type={showResetPassword ? "text" : "password"}
                  required
                  minLength={6}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="h-10 rounded-lg border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#191919] hover:border-[#191919]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-sm font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>Reset Password</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            className="w-full max-w-sm rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="grid size-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
              <ShieldAlert size={20} />
            </span>
            <h3 className="mt-4 text-lg font-bold text-[#191919]">Delete user account?</h3>
            <p className="mt-1.5 text-sm text-[#667085]">
              This will permanently remove <strong className="text-[#191919]">{deleteTarget.fullName}</strong> ({deleteTarget.email}) and their associated data.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="h-10 rounded-lg border border-[#EAECF0] bg-white px-4 text-sm font-semibold text-[#191919] hover:border-[#191919]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmDelete}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#E52D43] px-4 text-sm font-semibold text-white hover:bg-[#C91F35] disabled:opacity-60"
              >
                {submitting && <Loader2 size={14} className="animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-lg bg-[#FFF0F1] text-[#E52D43]">
                  <KeyRound size={16} />
                </span>
                <h3 className="text-base font-bold text-[#191919]">Create User Account</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Full Name</label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                  placeholder="Sokha Chan"
                  className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Username (optional)</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
                  placeholder="sokha.chan"
                  pattern="^[a-zA-Z0-9._-]{3,30}$"
                  title="3–30 characters: letters, numbers, dot, underscore, or hyphen"
                  className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
                <p className="mt-1 text-[11px] text-[#667085]">
                  3–30 characters (letters, numbers, ., _, -). Used for sign-in.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Email</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="user@evorainvite.com"
                  className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Phone (optional)</label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+855 12 345 678"
                    className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Role</label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                    className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] bg-white px-3 text-sm font-medium outline-none focus:border-[#E52D43]"
                  >
                    <option value="CUSTOMER">CUSTOMER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={form.password}
                  onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                  placeholder="Minimum 6 characters"
                  className="mt-1 h-11 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E52D43] text-sm font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
              >
                {submitting && <Loader2 size={15} className="animate-spin" />}
                <span>{submitting ? "Creating..." : "Create User"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Information Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setEditTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-[12px] border border-[#EAECF0] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EAECF0] pb-4">
              <div>
                <h3 className="text-base font-bold text-[#191919]">Edit User Information</h3>
                <p className="text-xs text-[#667085]">Update profile details for {editTarget.fullName}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                aria-label="Close"
                className="grid size-8 place-items-center rounded-lg border border-[#EAECF0] text-[#191919] hover:border-[#191919]"
              >
                <X size={15} />
              </button>
            </div>

            <form onSubmit={handleConfirmEditUser} className="mt-4 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#344054]">Full Name *</label>
                <input
                  type="text"
                  required
                  value={editForm.fullName}
                  onChange={(e) => setEditForm((f) => ({ ...f, fullName: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#344054]">Email *</label>
                <input
                  type="email"
                  required
                  value={editForm.email}
                  onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                  className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold text-[#344054]">Username</label>
                    {editTarget.username && (
                      <span className="truncate text-[11px] font-medium text-[#667085]">
                        Current: @{editTarget.username}
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={editForm.username}
                    onChange={(e) => {
                      const next = normalizeUsernameInput(e.target.value);
                      setEditForm((f) => ({ ...f, username: next }));
                      if (editUsernameError) setEditUsernameError("");
                    }}
                    placeholder="e.g. sokha.dara"
                    className={`mt-1 h-10 w-full rounded-lg border px-3.5 text-sm outline-none ${
                      editUsernameError
                        ? "border-rose-400 focus:border-rose-500"
                        : "border-[#EAECF0] focus:border-[#E52D43]"
                    }`}
                  />
                  {editUsernameError && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">{editUsernameError}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#344054]">Phone</label>
                  <input
                    type="tel"
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="+855 ..."
                    className="mt-1 h-10 w-full rounded-lg border border-[#EAECF0] px-3.5 text-sm outline-none focus:border-[#E52D43]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="h-10 rounded-lg border border-[#EAECF0] bg-white px-4 text-xs font-semibold text-[#344054] hover:border-[#191919]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#E52D43] px-5 text-xs font-semibold text-white transition hover:bg-[#C91F35] disabled:opacity-60"
                >
                  {submitting && <Loader2 size={14} className="animate-spin" />}
                  <span>{submitting ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserRoleManager;
