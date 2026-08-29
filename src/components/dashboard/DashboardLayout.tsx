import { useState } from 'react';
import {
  LayoutDashboard, MessageSquare, Calculator, Gift, BookOpen,
  FileText, Bell, User, Settings, LogOut, Menu, X, Search,
  Globe, Shield, ChevronDown, Lock, Trash2
} from 'lucide-react';
import { useApp, DashboardSection, Language, translations } from '../../contexts/AppContext';

const navItems: { section: DashboardSection; icon: React.ComponentType<{ className?: string }>; labelKey: string }[] = [
  { section: 'overview', icon: LayoutDashboard, labelKey: 'dashboard' },
  { section: 'ai-assistant', icon: MessageSquare, labelKey: 'aiAssistant' },
  { section: 'calculator', icon: Calculator, labelKey: 'calculator' },
  { section: 'tax-relief', icon: Gift, labelKey: 'taxRelief' },
  { section: 'knowledge', icon: BookOpen, labelKey: 'knowledge' },
  { section: 'reports', icon: FileText, labelKey: 'reports' },
  { section: 'notifications', icon: Bell, labelKey: 'notifications' },
  { section: 'profile', icon: User, labelKey: 'profile' },
  { section: 'settings', icon: Settings, labelKey: 'settings' },
];

const langLabels: Record<Language, string> = { en: 'English', si: 'සිංහල', ta: 'தமிழ்' };

interface Props {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: Props) {
  const {
    dashboardSection,
    setDashboardSection,
    language,
    setLanguage,
    setCurrentPage,
    user,
    verifiedTin,
    clearFinancialSession,
  } = useApp();

  const t = translations[language];
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  function handleLogout() {
    clearFinancialSession();
  }

  const languages: Language[] = ['en', 'si', 'ta'];

  return (
    <div className="flex h-screen bg-[#F8FAFC] overflow-hidden font-inter">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative inset-y-0 left-0 z-30 w-64 bg-white border-r border-slate-100 flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="px-5 py-4 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-[#005BAC] to-[#0F766E] rounded-xl flex items-center justify-center shadow-md shadow-[#005BAC]/20">
                <Shield className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div>
                <p className="font-poppins font-bold text-slate-800 text-sm leading-none">Tax Guidance AI</p>
                <p className="font-inter text-[10px] text-slate-400 mt-1">Sri Lanka Inland Revenue</p>
              </div>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-slate-600">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Security badge in sidebar */}
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
          <Lock className="w-3.5 h-3.5 text-[#0F766E]" />
          <span className="text-[11px] font-medium text-slate-600 truncate">{t.secureSession}</span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map(({ section, icon: Icon, labelKey }) => {
            const active = dashboardSection === section;
            return (
              <button
                key={section}
                onClick={() => { setDashboardSection(section); setSidebarOpen(false); }}
                className={`
                  w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-inter font-medium transition-all duration-150
                  ${active
                    ? 'bg-[#005BAC] text-white shadow-md shadow-[#005BAC]/20 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }
                `}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{t[labelKey]}</span>
                {section === 'notifications' && (
                  <span className={`ml-auto text-[10px] px-1.5 py-0.2 rounded-full font-medium ${active ? 'bg-white/20 text-white' : 'bg-red-100 text-red-600'}`}>3</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Clear session & Logout */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <button
            onClick={clearFinancialSession}
            title="Wipe sensitive financial data from memory"
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-inter text-slate-500 hover:bg-amber-50 hover:text-amber-700 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="truncate">{t.clearSession}</span>
          </button>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-inter font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-100 px-4 lg:px-6 h-16 flex items-center gap-4 flex-shrink-0 shadow-2xs">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-slate-500 hover:text-slate-700">
            <Menu className="w-5 h-5" />
          </button>

          {/* Quick Search */}
          <div className="flex-1 max-w-xs relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tax guidance..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-inter text-slate-700 focus:outline-none focus:border-[#005BAC] focus:bg-white transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {/* Language switcher */}
            <div className="relative">
              <button
                onClick={() => setLangMenuOpen(!langMenuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-inter font-medium text-slate-700 transition-colors"
              >
                <Globe className="w-4 h-4 text-[#005BAC]" />
                <span>{langLabels[language]}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
              {langMenuOpen && (
                <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-slate-100 shadow-xl py-1 z-50 min-w-[130px]">
                  {languages.map(l => (
                    <button
                      key={l}
                      onClick={() => { setLanguage(l); setLangMenuOpen(false); }}
                      className={`w-full px-4 py-2 text-left text-xs font-inter transition-colors ${language === l ? 'text-[#005BAC] font-bold bg-[#005BAC]/5' : 'text-slate-600 hover:bg-slate-50'}`}
                    >
                      {langLabels[l]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <button
              onClick={() => setDashboardSection('notifications')}
              className="relative w-9 h-9 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 flex items-center justify-center transition-colors"
            >
              <Bell className="w-4 h-4 text-slate-500" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* User profile avatar */}
            <button
              onClick={() => setDashboardSection('profile')}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
            >
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#005BAC] to-[#0F766E] flex items-center justify-center text-white text-xs font-poppins font-bold shadow-xs">
                {user?.name?.charAt(0) || (verifiedTin ? 'T' : 'G')}
              </div>
              <div className="hidden md:block text-left">
                <p className="font-poppins font-semibold text-slate-800 text-xs leading-tight">{user?.name || 'Taxpayer'}</p>
                <p className="font-mono text-[10px] text-slate-400">TIN: {verifiedTin || user?.tin || 'Verified'}</p>
              </div>
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          {children}
        </main>
      </div>
    </div>
  );
}
