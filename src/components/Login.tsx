import { useState } from 'react';
import { Shield, Eye, EyeOff, ChevronLeft, CheckCircle, Mail, Lock } from 'lucide-react';
import { useApp, translations } from '../contexts/AppContext';

export default function Login() {
  const { language, setCurrentPage, setUser, verifiedTin, setDashboardSection } = useApp();
  const t = translations[language];

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate(): boolean {
    const e: typeof errors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Valid email is required';
    if (!password) e.password = 'Password is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    // Demo: accept any valid-format email/password
    setSuccess(true);
    setUser({
      name: 'Kasun De Silva',
      tin: verifiedTin || '123456789V',
      email,
      mobile: '+94 77 123 4567',
      nic: '987654321V',
      language: 'en',
    });
    await new Promise(r => setTimeout(r, 800));
    setDashboardSection('overview');
    setCurrentPage('dashboard');
    setIsSubmitting(false);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-slide-up">
        <button
          onClick={() => setCurrentPage('tin-verification')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-inter text-sm mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] px-8 py-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                backgroundSize: '28px 28px',
              }}
            />
            <div className="relative z-10">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
                <Shield className="w-7 h-7 text-white" strokeWidth={1.5} />
              </div>
              <h1 className="font-poppins font-bold text-white text-2xl">Welcome Back</h1>
              <p className="text-white/60 font-inter text-sm mt-1">
                TIN: {verifiedTin} &bull; Verified
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {success && (
              <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <p className="text-green-700 text-sm font-inter">Login successful! Redirecting...</p>
              </div>
            )}
            {errors.general && (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                <p className="text-red-600 text-sm font-inter">{errors.general}</p>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 font-inter mb-1.5">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => { setEmail(e.target.value); setErrors(err => ({ ...err, email: undefined })); }}
                  placeholder="your@email.com"
                  className={`w-full pl-10 pr-4 py-3 rounded-xl border-2 font-inter text-sm transition-colors outline-none ${errors.email ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white'}`}
                />
              </div>
              {errors.email && <p className="text-red-500 text-xs font-inter mt-1">{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-semibold text-slate-700 font-inter">
                  Password <span className="text-red-500">*</span>
                </label>
                <button type="button" className="text-xs text-[#005BAC] font-inter hover:underline">
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => { setPassword(e.target.value); setErrors(err => ({ ...err, password: undefined })); }}
                  placeholder="Enter your password"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border-2 font-inter text-sm transition-colors outline-none ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white'}`}
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs font-inter mt-1">{errors.password}</p>}
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRememberMe(v => !v)}
                className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${rememberMe ? 'bg-[#005BAC] border-[#005BAC]' : 'border-slate-300'}`}
              >
                {rememberMe && <CheckCircle className="w-3 h-3 text-white" fill="white" />}
              </button>
              <span className="text-sm text-slate-600 font-inter">Remember me for 30 days</span>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || success}
              className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-300 text-white font-poppins font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5 disabled:translate-y-0"
            >
              {isSubmitting ? (
                <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Signing in...</>
              ) : (
                t.login
              )}
            </button>

            <p className="text-center text-slate-500 text-sm font-inter">
              Don't have an account?{' '}
              <button type="button" onClick={() => setCurrentPage('register')} className="text-[#005BAC] font-medium hover:underline">
                {t.register}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
