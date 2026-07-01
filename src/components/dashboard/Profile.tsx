import { useState } from 'react';
import { User, Mail, Phone, CreditCard, Globe, Shield, Lock, LogOut, Eye, EyeOff, CheckCircle } from 'lucide-react';
import { useApp, Language, translations } from '../../contexts/AppContext';

const languageOptions: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල (Sinhala)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
];

export default function Profile() {
  const { user, language, setLanguage, setCurrentPage } = useApp();
  const t = translations[language];

  const [showPassSection, setShowPassSection] = useState(false);
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [passSaved, setPassSaved] = useState(false);

  function handlePassSave() {
    if (!oldPass || !newPass) return;
    setPassSaved(true);
    setTimeout(() => { setPassSaved(false); setShowPassSection(false); setOldPass(''); setNewPass(''); }, 2000);
  }

  const InfoRow = ({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) => (
    <div className="flex items-center gap-4 py-4 border-b border-slate-50 last:border-0">
      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-slate-500" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-400 font-inter">{label}</p>
        <p className="font-inter font-semibold text-slate-800 text-sm mt-0.5 truncate">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h2 className="font-poppins font-bold text-slate-800 text-xl">Profile</h2>
        <p className="font-inter text-xs text-slate-500 mt-0.5">Manage your account information</p>
      </div>

      {/* Avatar + name */}
      <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] rounded-3xl p-8 mb-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}
        />
        <div className="relative z-10">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-white/30">
            <span className="font-poppins font-bold text-white text-3xl">
              {user?.name?.charAt(0) ?? 'G'}
            </span>
          </div>
          <h3 className="font-poppins font-bold text-white text-xl">{user?.name ?? 'Guest User'}</h3>
          <p className="text-white/60 font-inter text-sm mt-1">{user?.email ?? '—'}</p>
          <div className="flex items-center justify-center gap-2 mt-3">
            <Shield className="w-4 h-4 text-[#F59E0B]" />
            <span className="text-white/80 font-inter text-xs">TIN Verified &bull; {user?.tin ?? '—'}</span>
          </div>
        </div>
      </div>

      {/* Profile info */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-poppins font-bold text-slate-800">Account Information</h3>
        </div>
        <div className="px-6">
          <InfoRow icon={User} label="Full Name" value={user?.name ?? '—'} />
          <InfoRow icon={Shield} label="TIN Number" value={user?.tin ?? '—'} />
          <InfoRow icon={Mail} label="Email Address" value={user?.email ?? '—'} />
          <InfoRow icon={Phone} label="Mobile Number" value={user?.mobile ?? '—'} />
          <InfoRow icon={CreditCard} label="National ID (NIC)" value={user?.nic ?? '—'} />
        </div>
      </div>

      {/* Language preference */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="font-poppins font-bold text-slate-800">Preferred Language</h3>
        </div>
        <div className="p-6">
          <div className="relative">
            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <select
              value={language}
              onChange={e => setLanguage(e.target.value as Language)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] font-inter text-sm outline-none appearance-none transition-colors"
            >
              {languageOptions.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm mb-5 overflow-hidden">
        <button
          onClick={() => setShowPassSection(v => !v)}
          className="w-full px-6 py-4 flex items-center gap-3 hover:bg-slate-50 transition-colors"
        >
          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
            <Lock className="w-5 h-5 text-slate-500" />
          </div>
          <div className="text-left">
            <p className="font-poppins font-semibold text-slate-800 text-sm">Change Password</p>
            <p className="text-slate-400 font-inter text-xs">Update your account password</p>
          </div>
        </button>
        {showPassSection && (
          <div className="px-6 pb-6 space-y-3 border-t border-slate-100 pt-5">
            {passSaved && (
              <div className="flex items-center gap-2 bg-green-50 border border-green-100 rounded-xl p-3">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <p className="text-green-700 text-sm font-inter">Password updated successfully!</p>
              </div>
            )}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showOld ? 'text' : 'password'}
                value={oldPass}
                onChange={e => setOldPass(e.target.value)}
                placeholder="Current password"
                className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-sm outline-none"
              />
              <button type="button" onClick={() => setShowOld(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showNew ? 'text' : 'password'}
                value={newPass}
                onChange={e => setNewPass(e.target.value)}
                placeholder="New password (min. 8 characters)"
                className="w-full pl-10 pr-10 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-sm outline-none"
              />
              <button type="button" onClick={() => setShowNew(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <button
              onClick={handlePassSave}
              className="w-full py-3 bg-[#005BAC] text-white font-inter font-semibold text-sm rounded-xl hover:bg-[#004d94] transition-colors"
            >
              Update Password
            </button>
          </div>
        )}
      </div>

      {/* Logout */}
      <button
        onClick={() => setCurrentPage('welcome')}
        className="w-full flex items-center gap-3 px-6 py-4 bg-red-50 hover:bg-red-100 border border-red-100 rounded-3xl text-red-600 font-inter font-semibold text-sm transition-colors"
      >
        <LogOut className="w-5 h-5" />
        {t.login === 'ප්‍රවේශය' ? 'ඉවත් වන්න' : t.login === 'உள்நுழைய' ? 'வெளியேறு' : 'Sign Out'}
      </button>
    </div>
  );
}
