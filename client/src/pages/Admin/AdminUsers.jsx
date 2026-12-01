import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  ShieldBan,
  ShieldCheck,
  Trash2,
  MessageSquarePlus,
  FileText,
  Sparkles,
  Briefcase,
  Award,
  Mic,
  Lock,
  ArrowUpDown
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout.jsx';
import adminService from '../../services/adminService.js';
import { useAdminAuth } from '../../context/adminContexts.js';
import { AdminStatusBadge } from '../../components/admin/AdminPrimitives.jsx';

export const AdminUsers = () => {
  const [searchParams] = useSearchParams();
  const { hasPermission } = useAdminAuth();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [accountStatus, setAccountStatus] = useState('');
  const [emailVerified, setEmailVerified] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // User Detail Drawer
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [drawerLoading, setDrawerLoading] = useState(false);

  // Action Modals
  const [statusModal, setStatusModal] = useState(null); // { action: 'suspended' | 'active', user }
  const [statusReason, setStatusReason] = useState('');
  const [deletionModal, setDeletionModal] = useState(null);
  const [deletionConfirmEmail, setDeletionConfirmEmail] = useState('');
  const [deletionReason, setDeletionReason] = useState('');
  const [noteText, setNoteText] = useState('');
  const [sensitiveReason, setSensitiveReason] = useState('');
  const [sensitiveDocs, setSensitiveDocs] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminService.listUsers({
        page,
        limit: 15,
        search: search || undefined,
        accountStatus: accountStatus || undefined,
        emailVerified: emailVerified || undefined,
        sortBy,
        sortOrder
      });
      setUsers(res.data.users || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.customMessage || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [page, search, accountStatus, emailVerified, sortBy, sortOrder]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const openUserDrawer = async (id) => {
    setSelectedUserId(id);
    setDrawerLoading(true);
    setSensitiveDocs(null);
    setActionMsg('');
    try {
      const res = await adminService.getUserDetails(id);
      setUserDetails(res.data);
    } catch (err) {
      setError(err.customMessage || 'Failed to load user details');
    } finally {
      setDrawerLoading(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await adminService.exportUsersCsv({
        search: search || undefined,
        accountStatus: accountStatus || undefined,
        emailVerified: emailVerified || undefined
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'resumind-users-export.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.customMessage || 'CSV export failed');
    }
  };

  const handleSort = (col) => {
    if (sortBy === col) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(col);
      setSortOrder('desc');
    }
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    if (!statusModal) return;
    setActionBusy(true);
    setActionMsg('');
    try {
      await adminService.updateUserStatus(
        statusModal.user._id,
        statusModal.action,
        statusReason
      );
      setStatusModal(null);
      setStatusReason('');
      await fetchUsers();
      if (selectedUserId === statusModal.user._id) {
        await openUserDrawer(selectedUserId);
      }
    } catch (err) {
      setActionMsg(err.customMessage || 'Status update failed');
    } finally {
      setActionBusy(false);
    }
  };

  const handleDeletionSubmit = async (e) => {
    e.preventDefault();
    if (!deletionModal) return;
    setActionBusy(true);
    setActionMsg('');
    try {
      await adminService.requestUserDeletion(
        deletionModal._id,
        deletionConfirmEmail,
        deletionReason
      );
      setDeletionModal(null);
      setDeletionConfirmEmail('');
      setDeletionReason('');
      await fetchUsers();
      if (selectedUserId === deletionModal._id) {
        await openUserDrawer(selectedUserId);
      }
    } catch (err) {
      setActionMsg(err.customMessage || 'Deletion request failed');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !noteText.trim()) return;
    setActionBusy(true);
    try {
      const res = await adminService.addUserNote(selectedUserId, noteText);
      setUserDetails((prev) =>
        prev ? { ...prev, user: { ...prev.user, supportNotes: res.data.supportNotes } } : prev
      );
      setNoteText('');
    } catch (err) {
      setActionMsg(err.customMessage || 'Failed to add note');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSensitiveAccess = async (e) => {
    e.preventDefault();
    if (!selectedUserId || !sensitiveReason.trim()) return;
    setActionBusy(true);
    try {
      const res = await adminService.accessSensitiveDocuments(selectedUserId, sensitiveReason);
      setSensitiveDocs(res.data);
      setSensitiveReason('');
    } catch (err) {
      setActionMsg(err.customMessage || 'Sensitive access denied');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <AdminLayout
      title="User Management"
      subtitle="Search, inspect, and govern platform user accounts"
      actions={
        hasPermission('users:export') && (
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        )
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] p-4 mb-5 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by full name or email..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <select
          value={accountStatus}
          onChange={(e) => {
            setAccountStatus(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-200"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="pending_deletion">Pending Deletion</option>
        </select>

        <select
          value={emailVerified}
          onChange={(e) => {
            setEmailVerified(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs text-slate-700 dark:text-slate-200"
        >
          <option value="">All Verification</option>
          <option value="true">Verified</option>
          <option value="false">Unverified</option>
        </select>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-[#0c1120] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-900/40">
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('fullName')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    User <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">Verification</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Resumes</th>
                <th className="py-3.5 px-4">AI Analyses</th>
                <th className="py-3.5 px-4">Activities</th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('lastLoginAt')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    Last Login <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3.5 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('createdAt')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                  >
                    Registered <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={8} className="py-4 px-4">
                      <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full" />
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No users match your filters.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr
                    key={u._id}
                    onClick={() => openUserDrawer(u._id)}
                    className="hover:bg-slate-50/90 dark:hover:bg-slate-900/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-semibold flex items-center justify-center shrink-0">
                          {(u.fullName || 'U').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 dark:text-white truncate">
                            {u.fullName}
                          </p>
                          <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <AdminStatusBadge status={u.emailVerified ? 'verified' : 'unverified'} />
                    </td>
                    <td className="py-3.5 px-4">
                      <AdminStatusBadge status={u.accountStatus || 'active'} />
                    </td>
                    <td className="py-3.5 px-4 font-mono">{u.resumeUploadsCount}</td>
                    <td className="py-3.5 px-4 font-mono">{u.aiAnalysesCount}</td>
                    <td className="py-3.5 px-4 font-mono">{u.activityCount}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} users)
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide-over User Detail Drawer */}
      <AnimatePresence>
        {selectedUserId && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedUserId(null)}
              className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-2xl bg-white dark:bg-[#090d1a] border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
            >
              <div className="h-16 px-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                  User Governance Profile
                </h2>
                <button
                  type="button"
                  onClick={() => setSelectedUserId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {drawerLoading || !userDetails ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Loading user intelligence profile...
                  </div>
                ) : (
                  <>
                    {/* Personal Summary */}
                    <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0c1120] flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                            {userDetails.user.fullName}
                          </h3>
                          <AdminStatusBadge status={userDetails.user.accountStatus || 'active'} />
                          <AdminStatusBadge
                            status={userDetails.user.emailVerified ? 'verified' : 'unverified'}
                          />
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{userDetails.user.email}</p>
                        <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-slate-500">
                          <span>Registered: {new Date(userDetails.user.createdAt).toLocaleString()}</span>
                          <span>
                            Last Login:{' '}
                            {userDetails.user.lastLoginAt
                              ? new Date(userDetails.user.lastLoginAt).toLocaleString()
                              : 'Never'}
                          </span>
                          <span>Source: {userDetails.user.authSource || 'email'}</span>
                        </div>
                      </div>

                      {/* Account Actions */}
                      {hasPermission('users:manage_status') && (
                        <div className="flex flex-wrap gap-2">
                          {userDetails.user.accountStatus === 'suspended' ? (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusModal({ action: 'active', user: userDetails.user })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-500"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" /> Reactivate
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                setStatusModal({ action: 'suspended', user: userDetails.user })
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-600 text-white text-xs font-medium hover:bg-amber-500"
                            >
                              <ShieldBan className="w-3.5 h-3.5" /> Suspend
                            </button>
                          )}

                          {hasPermission('users:deletion_request') &&
                            userDetails.user.accountStatus !== 'pending_deletion' && (
                              <button
                                type="button"
                                onClick={() => setDeletionModal(userDetails.user)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-medium hover:bg-rose-500"
                              >
                                <Trash2 className="w-3.5 h-3.5" /> Request Deletion
                              </button>
                            )}
                        </div>
                      )}
                    </div>

                    {/* Career Stats Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <FileText className="w-3.5 h-3.5" /> Resumes
                        </div>
                        <p className="text-lg font-semibold mt-1">{userDetails.career.resumesCount}</p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Sparkles className="w-3.5 h-3.5" /> Avg ATS
                        </div>
                        <p className="text-lg font-semibold mt-1">
                          {userDetails.career.averageAtsScore !== null
                            ? `${userDetails.career.averageAtsScore}%`
                            : 'N/A'}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Briefcase className="w-3.5 h-3.5" /> Job Matches
                        </div>
                        <p className="text-lg font-semibold mt-1">
                          {userDetails.career.jobMatchesCount}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                          <Mic className="w-3.5 h-3.5" /> Interviews
                        </div>
                        <p className="text-lg font-semibold mt-1">
                          {userDetails.career.interviews.length}
                        </p>
                      </div>
                    </div>

                    {/* Verified Skills */}
                    {userDetails.career.verifiedSkills.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-emerald-500" /> Verified Skills
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {userDetails.career.verifiedSkills.map((skill) => (
                            <span
                              key={skill}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Internal Support Notes */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Internal Support Notes
                      </h4>
                      <form onSubmit={handleAddNote} className="flex gap-2 mb-3">
                        <input
                          type="text"
                          value={noteText}
                          onChange={(e) => setNoteText(e.target.value)}
                          placeholder="Add an internal support note..."
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
                        />
                        <button
                          type="submit"
                          disabled={actionBusy || !noteText.trim()}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium disabled:opacity-50"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" /> Add
                        </button>
                      </form>
                      <div className="space-y-2 max-h-40 overflow-y-auto">
                        {(userDetails.user.supportNotes || []).length === 0 ? (
                          <p className="text-xs text-slate-400">No support notes yet.</p>
                        ) : (
                          userDetails.user.supportNotes.map((n, idx) => (
                            <div
                              key={idx}
                              className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30 text-xs"
                            >
                              <p className="text-slate-800 dark:text-slate-200">{n.note}</p>
                              <p className="text-[10px] text-slate-400 mt-1">
                                {n.adminEmail} · {new Date(n.createdAt).toLocaleString()}
                              </p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Sensitive Document Access Gate */}
                    {hasPermission('users:sensitive_access') && (
                      <div className="p-4 rounded-2xl border border-amber-500/25 bg-amber-500/5">
                        <h4 className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5 mb-2">
                          <Lock className="w-3.5 h-3.5" /> Audited Sensitive Document Access
                        </h4>
                        {!sensitiveDocs ? (
                          <form onSubmit={handleSensitiveAccess} className="flex gap-2">
                            <input
                              type="text"
                              value={sensitiveReason}
                              onChange={(e) => setSensitiveReason(e.target.value)}
                              placeholder="Enter documented justification (min 10 chars)..."
                              className="flex-1 px-3 py-2 rounded-xl border border-amber-500/30 bg-white dark:bg-[#0c1120] text-xs"
                            />
                            <button
                              type="submit"
                              disabled={actionBusy || sensitiveReason.trim().length < 10}
                              className="px-3 py-2 rounded-xl bg-amber-600 text-white text-xs font-medium disabled:opacity-50"
                            >
                              Request Access
                            </button>
                          </form>
                        ) : (
                          <div className="space-y-2 text-xs">
                            <p className="text-emerald-600 dark:text-emerald-400 font-medium">
                              Access granted & recorded in Audit Log.
                            </p>
                            <p className="text-slate-500">
                              Resumes: {sensitiveDocs.resumes.length} | Interviews:{' '}
                              {sensitiveDocs.interviews.length}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Recent Activity Timeline */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                        Recent User Activity
                      </h4>
                      <div className="space-y-2">
                        {(userDetails.recentActivity || []).length === 0 ? (
                          <p className="text-xs text-slate-400">No recent activity recorded.</p>
                        ) : (
                          userDetails.recentActivity.map((ev) => (
                            <div
                              key={ev._id}
                              className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                            >
                              <div>
                                <span className="font-mono font-medium text-indigo-600 dark:text-indigo-400">
                                  {ev.eventType}
                                </span>
                                <span className="ml-2 text-slate-400">({ev.category})</span>
                              </div>
                              <span className="text-[11px] text-slate-400">
                                {new Date(ev.createdAt).toLocaleString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Suspend / Reactivate Confirmation Modal */}
      <AnimatePresence>
        {statusModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onSubmit={handleStatusSubmit}
              className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c1120] p-6 shadow-2xl space-y-4"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                {statusModal.action === 'suspended'
                  ? 'Suspend User Account'
                  : 'Reactivate User Account'}
              </h3>
              <p className="text-xs text-slate-500">
                Target: <span className="font-medium text-slate-800 dark:text-slate-200">{statusModal.user.email}</span>
              </p>
              {actionMsg && <p className="text-xs text-rose-500">{actionMsg}</p>}
              <textarea
                required
                minLength={5}
                rows={3}
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                placeholder="Documented reason (minimum 5 characters)..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setStatusModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium"
                >
                  Confirm
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Deletion Request Modal */}
      <AnimatePresence>
        {deletionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.form
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onSubmit={handleDeletionSubmit}
              className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-white dark:bg-[#0c1120] p-6 shadow-2xl space-y-4"
            >
              <h3 className="text-base font-semibold text-rose-600 dark:text-rose-400">
                Initiate Account Deletion Workflow
              </h3>
              <p className="text-xs text-slate-500">
                Type <span className="font-mono font-semibold">{deletionModal.email}</span> to confirm.
              </p>
              {actionMsg && <p className="text-xs text-rose-500">{actionMsg}</p>}
              <input
                type="email"
                required
                value={deletionConfirmEmail}
                onChange={(e) => setDeletionConfirmEmail(e.target.value)}
                placeholder="Confirm user email..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
              />
              <textarea
                required
                minLength={8}
                rows={3}
                value={deletionReason}
                onChange={(e) => setDeletionReason(e.target.value)}
                placeholder="Documented justification (minimum 8 characters)..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletionModal(null)}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-medium"
                >
                  Initiate Deletion
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default AdminUsers;
