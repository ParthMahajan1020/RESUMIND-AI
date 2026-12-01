import { useEffect, useState, useCallback } from 'react';
import {
  Shield,
  Key,
  UserPlus,
  Check,
  Sliders
} from 'lucide-react';
import AdminLayout from '../../layouts/AdminLayout.jsx';
import adminService from '../../services/adminService.js';
import { useAdminAuth } from '../../context/adminContexts.js';
import {
  AdminChartCard,
  AdminRoleBadge,
  AdminStatusBadge
} from '../../components/admin/AdminPrimitives.jsx';

export const AdminSettings = () => {
  const { admin, hasPermission, refreshAdmin } = useAdminAuth();

  const [settingsData, setSettingsData] = useState(null);
  const [adminsList, setAdminsList] = useState([]);
  const [fullName, setFullName] = useState(admin?.fullName || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [newAdmin, setNewAdmin] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'SUPPORT_ADMIN'
  });
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isSuperAdmin = hasPermission('admins:manage');

  const loadSettings = useCallback(async () => {
    try {
      const res = await adminService.getSettings();
      setSettingsData(res.data);
      if (isSuperAdmin) {
        const adminsRes = await adminService.listAdmins();
        setAdminsList(adminsRes.data.admins || []);
      }
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to load settings');
    }
  }, [isSuperAdmin]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadSettings();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadSettings]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.updateProfile({ fullName });
      await refreshAdmin();
      setStatusMsg('Administrator profile updated.');
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      setStatusMsg('Password updated and other sessions revoked.');
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to change password');
    }
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.createAdmin(newAdmin);
      setNewAdmin({ fullName: '', email: '', password: '', role: 'SUPPORT_ADMIN' });
      setStatusMsg('New administrator account provisioned.');
      await loadSettings();
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to create administrator');
    }
  };

  const handleUpdateAdmin = async (id, patch) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.updateAdmin(id, patch);
      setStatusMsg('Administrator updated.');
      await loadSettings();
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to update administrator');
    }
  };

  const handleSavePricing = async () => {
    if (!settingsData?.settings) return;
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.updateSettings({
        aiPricing: settingsData.settings.aiPricing,
        features: settingsData.settings.features
      });
      setStatusMsg('Platform configuration & AI pricing saved.');
    } catch (err) {
      setErrorMsg(err.customMessage || 'Failed to save platform settings');
    }
  };

  return (
    <AdminLayout
      title="Admin Settings & Governance"
      subtitle="Profile security, MFA configuration, RBAC permission matrix, and platform controls"
    >
      {statusMsg && (
        <div className="mb-4 p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <Check className="w-4 h-4" /> {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="mb-4 p-3 rounded-xl border border-rose-500/30 bg-rose-500/10 text-xs text-rose-600 dark:text-rose-400">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile & MFA Status */}
        <AdminChartCard title="Administrator Profile" subtitle="Identity and MFA enforcement">
          <form onSubmit={handleProfileSave} className="space-y-4 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
              <div>
                <p className="font-medium text-slate-900 dark:text-white">{admin?.email}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  MFA: {admin?.mfaEnabled ? 'Enforced (Email OTP)' : 'Disabled'}
                </p>
              </div>
              <AdminRoleBadge role={admin?.role} />
            </div>

            <div>
              <label className="block font-medium mb-1">Display Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
            </div>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-500"
            >
              Save Profile
            </button>
          </form>
        </AdminChartCard>

        {/* Password & Session Revocation */}
        <AdminChartCard
          title="Password & Session Security"
          subtitle="Updating your password revokes all other active admin sessions"
        >
          <form onSubmit={handlePasswordChange} className="space-y-3 text-xs">
            <div>
              <label className="block font-medium mb-1">Current Password</label>
              <input
                type="password"
                required
                value={passwords.currentPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, currentPassword: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">New Password (min 10 chars)</label>
              <input
                type="password"
                required
                minLength={10}
                value={passwords.newPassword}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, newPassword: e.target.value }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-indigo-600 text-white font-medium"
            >
              <Key className="w-3.5 h-3.5" /> Update Password
            </button>
          </form>
        </AdminChartCard>

        {/* Integrations Status (Never exposes raw API keys) */}
        <AdminChartCard
          title="Provider Configuration Status"
          subtitle="Environment secret presence (raw keys are never exposed)"
        >
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <span>Gemini AI ({settingsData?.integrationsStatus?.geminiModel || 'default'})</span>
              <AdminStatusBadge
                status={
                  settingsData?.integrationsStatus?.geminiConfigured ? 'configured' : 'unconfigured'
                }
              />
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <span>Brevo Transactional Email</span>
              <AdminStatusBadge
                status={
                  settingsData?.integrationsStatus?.brevoMockMode
                    ? 'mock'
                    : settingsData?.integrationsStatus?.brevoConfigured
                      ? 'configured'
                      : 'unconfigured'
                }
              />
            </div>
          </div>
        </AdminChartCard>

        {/* RBAC Permission Matrix */}
        <AdminChartCard title="Role & Permission Matrix" subtitle="Backend-enforced access boundaries">
          <div className="space-y-2.5 text-xs max-h-56 overflow-y-auto">
            {Object.entries(settingsData?.permissionMatrix || {}).map(([role, perms]) => (
              <div
                key={role}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <AdminRoleBadge role={role} />
                  <span className="text-[11px] text-slate-400">{perms.length} permissions</span>
                </div>
                <p className="text-[11px] font-mono text-slate-500 leading-relaxed">
                  {perms.join(', ')}
                </p>
              </div>
            ))}
          </div>
        </AdminChartCard>
      </div>

      {/* SUPER_ADMIN Only: Configurable AI Pricing & Team Management */}
      {isSuperAdmin && (
        <div className="mt-6 space-y-6">
          <AdminChartCard
            title="Configurable AI Cost Estimation Rates"
            subtitle="USD per 1M input/output tokens used for estimated AI cost calculations"
            action={
              <button
                type="button"
                onClick={handleSavePricing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium"
              >
                <Sliders className="w-3.5 h-3.5" /> Save Configuration
              </button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 uppercase">
                    <th className="py-2 px-3">Model Pattern</th>
                    <th className="py-2 px-3">Input ($ / 1M tokens)</th>
                    <th className="py-2 px-3">Output ($ / 1M tokens)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {(settingsData?.settings?.aiPricing || []).map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono">{row.modelPattern}</td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          step="0.001"
                          value={row.inputPer1MTokens}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setSettingsData((prev) => {
                              const nextPricing = [...prev.settings.aiPricing];
                              nextPricing[idx] = { ...nextPricing[idx], inputPer1MTokens: val };
                              return {
                                ...prev,
                                settings: { ...prev.settings, aiPricing: nextPricing }
                              };
                            });
                          }}
                          className="w-28 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          step="0.001"
                          value={row.outputPer1MTokens}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value) || 0;
                            setSettingsData((prev) => {
                              const nextPricing = [...prev.settings.aiPricing];
                              nextPricing[idx] = { ...nextPricing[idx], outputPer1MTokens: val };
                              return {
                                ...prev,
                                settings: { ...prev.settings, aiPricing: nextPricing }
                              };
                            });
                          }}
                          className="w-28 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminChartCard>

          <AdminChartCard
            title="Administrator Team Management"
            subtitle="Provision and govern administrator accounts (SUPER_ADMIN only)"
          >
            <form
              onSubmit={handleCreateAdmin}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-5 text-xs"
            >
              <input
                type="text"
                required
                placeholder="Full Name"
                value={newAdmin.fullName}
                onChange={(e) => setNewAdmin((p) => ({ ...p, fullName: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={newAdmin.email}
                onChange={(e) => setNewAdmin((p) => ({ ...p, email: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
              <input
                type="password"
                required
                minLength={10}
                placeholder="Password (10+ chars)"
                value={newAdmin.password}
                onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              />
              <select
                value={newAdmin.role}
                onChange={(e) => setNewAdmin((p) => ({ ...p, role: e.target.value }))}
                className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="SUPPORT_ADMIN">SUPPORT_ADMIN</option>
                <option value="ANALYST">ANALYST</option>
                <option value="SUPER_ADMIN">SUPER_ADMIN</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-500"
              >
                <UserPlus className="w-3.5 h-3.5" /> Provision Admin
              </button>
            </form>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 uppercase">
                    <th className="py-2.5 px-3">Administrator</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Last Login</th>
                    <th className="py-2.5 px-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {adminsList.map((a) => (
                    <tr key={a._id}>
                      <td className="py-2.5 px-3">
                        <p className="font-medium text-slate-900 dark:text-white">{a.fullName}</p>
                        <p className="text-[11px] text-slate-500">{a.email}</p>
                      </td>
                      <td className="py-2.5 px-3">
                        <AdminRoleBadge role={a.role} />
                      </td>
                      <td className="py-2.5 px-3">
                        <AdminStatusBadge status={a.status} />
                      </td>
                      <td className="py-2.5 px-3 text-slate-400">
                        {a.lastLoginAt ? new Date(a.lastLoginAt).toLocaleString() : 'Never'}
                      </td>
                      <td className="py-2.5 px-3">
                        {String(a._id) !== String(admin?._id) ? (
                          <div className="flex items-center gap-2">
                            <select
                              value={a.role}
                              onChange={(e) => handleUpdateAdmin(a._id, { role: e.target.value })}
                              className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px]"
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="SUPPORT_ADMIN">SUPPORT_ADMIN</option>
                              <option value="ANALYST">ANALYST</option>
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateAdmin(a._id, {
                                  status: a.status === 'active' ? 'suspended' : 'active'
                                })
                              }
                              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800 text-[11px] hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              {a.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                            <Shield className="w-3 h-3" /> Current Session
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </AdminChartCard>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminSettings;
