import { useState } from 'react';
import { Shield, Eye, EyeOff, ChevronLeft, CheckCircle, User, Mail, Phone, Lock, Globe, CreditCard } from 'lucide-react';
import { useApp, Language, translations } from '../contexts/AppContext';

const languageOptions: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'si', label: 'සිංහල (Sinhala)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
];

interface FormData {
  fullName: string;
  nic: string;
  email: string;
  mobile: string;
  password: string;
  confirmPassword: string;
  preferredLanguage: Language;
}

export default function Registration() {
  const { language, setCurrentPage, setUser, verifiedTin, setDashboardSection } = useApp();
  const t = translations[language];

  const [form, setForm] = useState<FormData>({
    fullName: '', nic: '', email: '', mobile: '',
    password: '', confirmPassword: '', preferredLanguage: 'en',
  });
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  function validate(): boolean {
    const e: Partial<FormData> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.nic.trim()) e.nic = 'NIC is required';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Valid email is required';
    if (!form.mobile.trim() || !/^\+?[\d\s-]{9,}$/.test(form.mobile)) e.mobile = 'Valid mobile number is required';
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    setSuccess(true);
    setUser({
      name: form.fullName,
      tin: verifiedTin,
      email: form.email,
      mobile: form.mobile,
      nic: form.nic,
      language: form.preferredLanguage,
    });
    await new Promise(r => setTimeout(r, 800));
    setDashboardSection('overview');
    setCurrentPage('dashboard');
    setIsSubmitting(false);
  }

  function field(
    id: keyof FormData,
    label: string,
    placeholder: string,
    Icon: React.ComponentType<{ className?: string }>,
    type = 'text',
    extra?: React.ReactNode
  ) {
    return (
      <div>
        <label className="block text-sm font-semibold text-slate-700 font-inter mb-1.5">
          {label} <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type={type}
            value={form[id] as string}
            onChange={e => { setForm(f => ({ ...f, [id]: e.target.value })); setErrors(err => ({ ...err, [id]: undefined })); }}
            placeholder={placeholder}
            className={`w-full pl-10 pr-${extra ? '10' : '4'} py-3 rounded-xl border-2 font-inter text-sm transition-colors outline-none ${
              errors[id] ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white'
            }`}
          />
          {extra}
        </div>
        {errors[id] && <p className="text-red-500 text-xs font-inter mt-1">{errors[id]}</p>}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-slide-up">
        <button
          onClick={() => setCurrentPage('tin-verification')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-inter text-sm mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] px-8 py-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div>
                <h1 className="font-poppins font-bold text-white text-xl">Create Account</h1>
                <p className="text-white/60 text-xs font-inter">TIN: {verifiedTin} &bull; Verified</p>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-8 space-y-4">
            {success && (
              <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl p-4">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <p className="text-green-700 text-sm font-inter">Account created! Redirecting to dashboard...</p>
              </div>
            )}

            {field('fullName', 'Full Name', 'Enter your full name', User)}
            {field('nic', 'National Identity Card (NIC)', 'e.g. 987654321V', CreditCard)}
            {field('email', 'Email Address', 'your@email.com', Mail, 'email')}
            {field('mobile', 'Mobile Number', '+94 77 123 4567', Phone, 'tel')}

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 font-inter mb-1.5">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => { setForm(f => ({ ...f, password: e.target.value })); setErrors(err => ({ ...err, password: undefined })); }}
                  placeholder="Min. 8 characters"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border-2 font-inter text-sm transition-colors outline-none ${errors.password ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white'}`}
                />
                <button type="button" onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-red-500 text-xs font-inter mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 font-inter mb-1.5">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={e => { setForm(f => ({ ...f, confirmPassword: e.target.value })); setErrors(err => ({ ...err, confirmPassword: undefined })); }}
                  placeholder="Repeat your password"
                  className={`w-full pl-10 pr-10 py-3 rounded-xl border-2 font-inter text-sm transition-colors outline-none ${errors.confirmPassword ? 'border-red-400 bg-red-50' : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white'}`}
                />
                <button type="button" onClick={() => setShowConfirmPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-500 text-xs font-inter mt-1">{errors.confirmPassword}</p>}
            </div>

            {/* Language preference */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 font-inter mb-1.5">
                Preferred Language
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <select
                  value={form.preferredLanguage}
                  onChange={e => setForm(f => ({ ...f, preferredLanguage: e.target.value as Language }))}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-sm outline-none transition-colors appearance-none"
                >
                  {languageOptions.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || success}
              className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-300 text-white font-poppins font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5 disabled:translate-y-0 mt-2"
            >
              {isSubmitting ? (
                <><div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />Creating Account...</>
              ) : (
                'Create Account'
              )}
            </button>

            <p className="text-center text-slate-500 text-sm font-inter">
              Already have an account?{' '}
              <button type="button" onClick={() => setCurrentPage('login')} className="text-[#005BAC] font-medium hover:underline">
                {t.login}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
