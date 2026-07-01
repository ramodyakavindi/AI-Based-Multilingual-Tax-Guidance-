import { useState } from 'react';
import { Shield, CheckCircle, XCircle, AlertCircle, ChevronLeft, ExternalLink } from 'lucide-react';
import { useApp, translations } from '../contexts/AppContext';

type ValidationState = 'idle' | 'validating' | 'success' | 'error-empty' | 'error-format';

function validateTIN(tin: string): ValidationState {
  if (!tin.trim()) return 'error-empty';
  const cleaned = tin.replace(/[-\s]/g, '');
  if (!/^\d{9}[VX]?$/.test(cleaned) && !/^\d{12}$/.test(cleaned)) return 'error-format';
  return 'success';
}

export default function TINVerification() {
  const { language, setCurrentPage, setTinVerified, setVerifiedTin, pendingAction } = useApp();
  const t = translations[language];

  const [tin, setTin] = useState('');
  const [state, setState] = useState<ValidationState>('idle');
  const [isVerifying, setIsVerifying] = useState(false);

  async function handleVerify() {
    setIsVerifying(true);
    setState('idle');
    await new Promise(r => setTimeout(r, 1200));
    const result = validateTIN(tin);
    setState(result);
    setIsVerifying(false);

    if (result === 'success') {
      await new Promise(r => setTimeout(r, 800));
      setTinVerified(true);
      setVerifiedTin(tin.trim());
      if (pendingAction === 'login') setCurrentPage('login');
      else if (pendingAction === 'register') setCurrentPage('register');
      else setCurrentPage('dashboard');
    }
  }

  function handleBack() {
    setCurrentPage('welcome');
  }

  const errorMsg =
    state === 'error-empty'
      ? 'TIN Number is required.'
      : state === 'error-format'
      ? 'Invalid TIN format. Please enter a valid 9 or 12-digit TIN number.'
      : '';

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-slide-up">
        {/* Back button */}
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-inter text-sm mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Welcome
        </button>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-100 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] p-8 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10"
              style={{
                backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                backgroundSize: '32px 32px',
              }}
            />
            <div className="relative z-10">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
                <Shield className="w-8 h-8 text-white" strokeWidth={1.5} />
              </div>
              <h1 className="font-poppins font-bold text-white text-xl leading-tight mb-2">
                {t.tinTitle}
              </h1>
              <p className="text-white/70 font-inter text-sm">
                {t.tinDesc}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="p-8">
            {/* Mandatory badge */}
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 mb-6">
              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <p className="text-amber-700 text-sm font-inter">
                TIN verification is mandatory to access the system.
              </p>
            </div>

            {/* Input */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-slate-700 font-inter mb-2">
                TIN Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={tin}
                  onChange={e => { setTin(e.target.value); setState('idle'); }}
                  placeholder={t.tinPlaceholder}
                  onKeyDown={e => e.key === 'Enter' && handleVerify()}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 font-inter text-sm transition-all duration-200 outline-none pr-12 ${
                    state === 'success'
                      ? 'border-green-400 bg-green-50 text-green-800'
                      : state === 'error-empty' || state === 'error-format'
                      ? 'border-red-400 bg-red-50 text-red-800'
                      : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white text-slate-800'
                  }`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {state === 'success' && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {(state === 'error-empty' || state === 'error-format') && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>

              {/* Error message */}
              {errorMsg && (
                <div className="flex items-start gap-2 mt-2">
                  <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-red-600 text-xs font-inter">{errorMsg}</p>
                </div>
              )}

              {/* Success message */}
              {state === 'success' && (
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <p className="text-green-600 text-xs font-inter">TIN verified successfully! Redirecting...</p>
                </div>
              )}

              <p className="text-slate-400 text-xs font-inter mt-2">
                Format: 9 digits optionally followed by V or X (e.g., 123456789V), or 12 digits
              </p>
            </div>

            {/* Verify button */}
            <button
              onClick={handleVerify}
              disabled={isVerifying || state === 'success'}
              className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-300 text-white font-poppins font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5 disabled:translate-y-0 disabled:shadow-none"
            >
              {isVerifying ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Verifying...
                </>
              ) : state === 'success' ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Verified!
                </>
              ) : (
                t.verify
              )}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-slate-400 text-xs font-inter">{t.noTin}</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>

            {/* Get TIN button */}
            <button
              onClick={() => setCurrentPage('tin-guide')}
              className="w-full py-3.5 border-2 border-[#0F766E]/30 hover:border-[#0F766E] text-[#0F766E] font-inter font-medium text-sm rounded-xl transition-all duration-200 flex items-center justify-center gap-2 hover:bg-[#0F766E]/5"
            >
              <ExternalLink className="w-4 h-4" />
              {t.getTin}
            </button>
          </div>
        </div>

        {/* Security note */}
        <div className="mt-4 flex items-center justify-center gap-2 text-slate-400">
          <Shield className="w-4 h-4" />
          <p className="text-xs font-inter">Your data is encrypted and secure</p>
        </div>
      </div>
    </div>
  );
}
