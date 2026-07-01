import { useState } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Globe, Monitor, ChevronRight, ToggleLeft, ToggleRight, CheckCircle } from 'lucide-react';
import { useApp, Language } from '../../contexts/AppContext';

interface Toggle {
  id: string;
  label: string;
  desc: string;
  value: boolean;
}

export default function Settings() {
  const { language, setLanguage } = useApp();
  const [saved, setSaved] = useState(false);

  const [notifications, setNotifications] = useState<Toggle[]>([
    { id: 'deadline', label: 'Tax Deadline Reminders', desc: 'Get alerts 30, 15, and 7 days before filing deadlines', value: true },
    { id: 'updates', label: 'Tax Law Updates', desc: 'Notifications when new tax regulations are published', value: true },
    { id: 'calc', label: 'Calculation Reminders', desc: 'Monthly reminders to update your tax estimates', value: false },
    { id: 'tips', label: 'Tax Saving Tips', desc: 'AI-generated personalized tax saving recommendations', value: true },
  ]);

  const [privacy, setPrivacy] = useState<Toggle[]>([
    { id: 'analytics', label: 'Usage Analytics', desc: 'Help improve the system by sharing anonymized usage data', value: true },
    { id: 'ai', label: 'AI Personalization', desc: 'Allow AI to use your tax data to provide personalized guidance', value: true },
    { id: 'chat', label: 'Save Chat History', desc: 'Save AI assistant conversations for future reference', value: true },
  ]);

  function toggleNotif(id: string) {
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, value: !n.value } : n));
  }

  function togglePrivacy(id: string) {
    setPrivacy(ps => ps.map(p => p.id === id ? { ...p, value: !p.value } : p));
  }

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  const ToggleRow = ({ item, onToggle }: { item: Toggle; onToggle: () => void }) => (
    <div className="flex items-center justify-between py-4 border-b border-slate-50 last:border-0">
      <div className="pr-4">
        <p className="font-inter font-semibold text-slate-700 text-sm">{item.label}</p>
        <p className="text-slate-400 font-inter text-xs mt-0.5 leading-relaxed">{item.desc}</p>
      </div>
      <button onClick={onToggle} className="flex-shrink-0 transition-colors">
        {item.value
          ? <ToggleRight className="w-8 h-8 text-[#005BAC]" />
          : <ToggleLeft className="w-8 h-8 text-slate-300" />
        }
      </button>
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
            <SettingsIcon className="w-5 h-5 text-slate-500" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-xl">Settings</h2>
            <p className="font-inter text-xs text-slate-500">Manage your preferences</p>
          </div>
        </div>
      </div>

      {saved && (
        <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-2xl px-5 py-4 mb-5 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-green-500" />
          <p className="text-green-700 font-inter text-sm font-medium">Settings saved successfully!</p>
        </div>
      )}

      {/* Language */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <Globe className="w-5 h-5 text-slate-500" />
          <h3 className="font-poppins font-bold text-slate-800">Language & Region</h3>
        </div>
        <div className="p-6 space-y-3">
          {(['en', 'si', 'ta'] as Language[]).map(lang => {
            const labels: Record<Language, string> = { en: 'English', si: 'සිංහල (Sinhala)', ta: 'தமிழ் (Tamil)' };
            return (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 transition-all ${
                  language === lang ? 'border-[#005BAC] bg-[#005BAC]/5' : 'border-slate-100 hover:border-slate-200'
                }`}
              >
                <span className={`font-inter font-medium text-sm ${language === lang ? 'text-[#005BAC]' : 'text-slate-700'}`}>
                  {labels[lang]}
                </span>
                {language === lang && <CheckCircle className="w-5 h-5 text-[#005BAC]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Display */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <Monitor className="w-5 h-5 text-slate-500" />
          <h3 className="font-poppins font-bold text-slate-800">Display</h3>
        </div>
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-inter font-semibold text-slate-700 text-sm">Theme</p>
              <p className="text-slate-400 font-inter text-xs mt-0.5">Dark mode is coming soon</p>
            </div>
            <span className="px-3 py-1.5 bg-slate-100 text-slate-500 font-inter text-xs rounded-lg font-medium">Light Mode</span>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <Bell className="w-5 h-5 text-slate-500" />
          <h3 className="font-poppins font-bold text-slate-800">Notifications</h3>
        </div>
        <div className="px-6">
          {notifications.map(n => <ToggleRow key={n.id} item={n} onToggle={() => toggleNotif(n.id)} />)}
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-3">
          <Shield className="w-5 h-5 text-slate-500" />
          <h3 className="font-poppins font-bold text-slate-800">Privacy & Data</h3>
        </div>
        <div className="px-6">
          {privacy.map(p => <ToggleRow key={p.id} item={p} onToggle={() => togglePrivacy(p.id)} />)}
        </div>
      </div>

      {/* About */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-6 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-poppins font-bold text-slate-800">About</h3>
        </div>
        <div className="px-6 divide-y divide-slate-50">
          {[
            { label: 'Version', value: 'v1.0.0 (2025)' },
            { label: 'System', value: 'AI Tax Guidance System – Sri Lanka' },
            { label: 'Developer', value: 'P R K De Silva – KIU BSc SE Batch 8' },
            { label: 'Supervisor', value: 'Ms. Samadhi Bandara' },
          ].map(row => (
            <div key={row.label} className="flex items-center justify-between py-3">
              <span className="text-slate-500 font-inter text-sm">{row.label}</span>
              <span className="font-inter font-medium text-slate-700 text-sm">{row.value}</span>
            </div>
          ))}
        </div>
        <div className="px-6 py-4">
          <button className="flex items-center justify-between w-full text-[#005BAC] font-inter text-sm font-medium hover:opacity-80 transition-opacity">
            Privacy Policy & Terms
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] text-white font-poppins font-semibold rounded-2xl transition-all duration-200 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5"
      >
        Save Settings
      </button>
    </div>
  );
}
