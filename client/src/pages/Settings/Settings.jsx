import { Settings as SettingsIcon, Shield, Sliders, Lock } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';

export const Settings = () => {
  const sections = [
    {
      title: 'Account Settings',
      desc: 'Manage personal details, profile image, and account identification.',
      icon: SettingsIcon,
      badge: 'Coming Soon',
    },
    {
      title: 'Security & Password',
      desc: 'Update password, configure two-factor authentication, and monitor active sessions.',
      icon: Shield,
      badge: 'Coming Soon',
    },
    {
      title: 'Preferences & Notifications',
      desc: 'Configure email alerts, digest summaries, and UI appearance mode.',
      icon: Sliders,
      badge: 'Coming Soon',
    },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">Settings</h2>
          <p className="text-xs text-slate-500 mt-1">Configure your workspace preferences and security preferences.</p>
        </div>

        <div className="space-y-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div
                key={section.title}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{section.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{section.desc}</p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200 shrink-0">
                  <Lock className="w-3 h-3 text-slate-400" />
                  {section.badge}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
