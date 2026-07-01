import { Globe, Shield, Sparkles, ChevronRight } from 'lucide-react';
import { useApp, Language, translations } from '../contexts/AppContext';

const languages: { code: Language; label: string; native: string }[] = [
  { code: 'en', label: 'English', native: 'English' },
  { code: 'si', label: 'Sinhala', native: 'සිංහල' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
];

export default function WelcomeScreen() {
  const { language, setLanguage, setCurrentPage, setPendingAction } = useApp();
  const t = translations[language];

  function handleLogin() {
    setPendingAction('login');
    setCurrentPage('tin-verification');
  }

  function handleRegister() {
    setPendingAction('register');
    setCurrentPage('tin-verification');
  }

  function handleGuest() {
    setPendingAction('guest');
    setCurrentPage('tin-verification');
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      {/* Left panel – branding */}
      <div className="lg:w-1/2 bg-gradient-to-br from-[#005BAC] via-[#0369a1] to-[#0F766E] relative overflow-hidden flex flex-col items-center justify-center p-10 min-h-[40vh] lg:min-h-screen">
        <div className="absolute top-[-20%] right-[-20%] w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[400px] h-[400px] rounded-full bg-white/5 blur-3xl" />

        <div className="relative z-10 text-center lg:text-left max-w-md">
          <div className="flex items-center justify-center lg:justify-start gap-3 mb-8">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center border border-white/20">
              <Shield className="w-7 h-7 text-white" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-white/60 text-xs font-inter tracking-widest uppercase">Sri Lanka IRD</p>
              <p className="text-white font-poppins font-semibold text-sm">Tax Guidance Portal</p>
            </div>
          </div>

          <h1 className="font-poppins font-bold text-white text-4xl lg:text-5xl leading-tight mb-4">
            Smart Tax
            <span className="block text-[#F59E0B]">Guidance</span>
            <span className="block">for Everyone</span>
          </h1>

          <p className="text-white/70 font-inter text-base leading-relaxed mb-8">
            {t.welcomeDesc}
          </p>

          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: '🛡️', label: 'Secure & Trusted' },
              { icon: '🌐', label: '3 Languages' },
              { icon: '🤖', label: 'AI-Powered' },
            ].map(f => (
              <div key={f.label} className="bg-white/10 rounded-xl p-3 border border-white/10 text-center">
                <div className="text-2xl mb-1">{f.icon}</div>
                <p className="text-white/80 text-xs font-inter">{f.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel – actions */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 lg:p-12 animate-slide-up">
        <div className="w-full max-w-md">
          {/* Language selector */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Globe className="w-4 h-4 text-slate-400" />
              <p className="text-sm font-medium text-slate-500 font-inter">{t.selectLanguage}</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`py-2.5 px-3 rounded-xl border-2 text-sm font-medium font-inter transition-all duration-200 ${
                    language === lang.code
                      ? 'border-[#005BAC] bg-[#005BAC]/10 text-[#005BAC]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {lang.native}
                </button>
              ))}
            </div>
          </div>

          {/* Welcome text */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-[#F59E0B]" />
              <span className="text-[#F59E0B] font-inter text-sm font-medium">AI Tax Assistant</span>
            </div>
            <h2 className="font-poppins font-bold text-slate-800 text-3xl mb-2">
              {t.welcome} 👋
            </h2>
            <p className="text-slate-500 font-inter text-sm leading-relaxed">
              {t.welcomeDesc}
            </p>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            <button
              onClick={handleLogin}
              className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] text-white font-poppins font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/25 hover:shadow-xl hover:shadow-[#005BAC]/30 hover:-translate-y-0.5"
            >
              {t.login}
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleRegister}
              className="w-full py-4 bg-white hover:bg-slate-50 text-[#005BAC] font-poppins font-semibold rounded-2xl border-2 border-[#005BAC]/20 hover:border-[#005BAC]/40 transition-all duration-200 flex items-center justify-center gap-2 hover:-translate-y-0.5"
            >
              {t.register}
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              onClick={handleGuest}
              className="w-full py-3.5 text-slate-500 hover:text-slate-700 font-inter text-sm font-medium rounded-2xl border border-dashed border-slate-200 hover:border-slate-300 transition-all duration-200 hover:bg-slate-50"
            >
              {t.guestContinue}
            </button>
          </div>

          {/* Trust indicators */}
          <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-center gap-6">
            {['Inland Revenue Dept.', 'Secure & Encrypted', 'Official System'].map((label, i) => (
              <div key={i} className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#0F766E]" />
                <span className="text-slate-400 text-xs font-inter">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
