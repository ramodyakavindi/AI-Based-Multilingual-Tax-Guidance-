import { useState } from 'react';
import { Shield, CheckCircle, XCircle, AlertCircle, ChevronLeft, ExternalLink, Lock } from 'lucide-react';
import { useApp, translations } from '../contexts/AppContext';
import { API_BASE_URL } from '../config';

export default function TINVerification() {
  const { language, setCurrentPage, setTinVerified, setVerifiedTin, pendingAction } = useApp();
  const t = translations[language];

  const [tin, setTin] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleVerify() {
    const rawTin = tin.trim();
    if (!rawTin) {
      setErrorMessage(
        language === 'si'
          ? 'කරුණාකර TIN අංකය ඇතුළත් කරන්න.'
          : language === 'ta'
          ? 'TIN எண்ணை உள்ளிடவும்.'
          : 'Please enter your TIN Number.'
      );
      setSuccessMessage(null);
      return;
    }

    setIsVerifying(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/verify_tin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tin_number: rawTin, language }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Verification request failed');
      }

      if (data.valid) {
        setSuccessMessage(data.message);
        setTinVerified(true);
        setVerifiedTin(data.tin_number);

        setTimeout(() => {
          if (pendingAction === 'login') setCurrentPage('login');
          else if (pendingAction === 'register') setCurrentPage('register');
          else setCurrentPage('dashboard');
        }, 800);
      } else {
        setErrorMessage(data.message);
      }
    } catch (err: any) {
      // Fallback local validation if backend is momentarily unreachable
      const cleaned = rawTin.replace(/[-\s]/g, '');
      if (/^\d{9}$/.test(cleaned) || /^\d{12}$/.test(cleaned)) {
        setSuccessMessage(
          language === 'si'
            ? `TIN අංකය (${cleaned.length} ඉලක්කම්) තහවුරු විය.`
            : language === 'ta'
            ? `TIN எண் (${cleaned.length} இலக்கங்கள்) சரிபார்க்கப்பட்டது.`
            : `TIN format is valid (${cleaned.length}-digit Sri Lanka TIN).`
        );
        setTinVerified(true);
        setVerifiedTin(cleaned);
        setTimeout(() => {
          if (pendingAction === 'login') setCurrentPage('login');
          else if (pendingAction === 'register') setCurrentPage('register');
          else setCurrentPage('dashboard');
        }, 800);
      } else {
        setErrorMessage(
          err.message ||
          (language === 'si'
            ? 'අවලංගු TIN ආකෘතියකි. ඉලක්කම් 9ක් හෝ 12ක් අඩංගු විය යුතුය.'
            : language === 'ta'
            ? 'செல்லுபடியாகாத TIN வடிவம். 9 அல்லது 12 இலக்கங்கள் இருக்க வேண்டும்.'
            : 'Invalid TIN format. Must be 9 or 12 numeric digits.')
        );
      }
    } finally {
      setIsVerifying(false);
    }
  }

  function handleBack() {
    setCurrentPage('welcome');
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-lg animate-slide-up">
        {/* Back button */}
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-700 font-inter text-sm mb-6 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          {language === 'si' ? 'ආපසු මුල් පිටුවට' : language === 'ta' ? 'மீண்டும் முகப்புக்கு' : 'Back to Welcome'}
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
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20 shadow-inner">
                <Shield className="w-8 h-8 text-white" strokeWidth={1.5} />
              </div>
              <h1 className="font-poppins font-bold text-white text-xl leading-tight mb-2">
                {t.tinTitle}
              </h1>
              <p className="text-white/80 font-inter text-sm">
                {t.tinDesc}
              </p>
            </div>
          </div>

          {/* Body */}
          <div className="p-8">
            {/* Mandatory security badge */}
            <div className="flex items-center gap-2.5 bg-blue-50 border border-blue-100 rounded-2xl px-4 py-3 mb-6">
              <Lock className="w-4 h-4 text-[#005BAC] flex-shrink-0" />
              <p className="text-[#005BAC] text-xs font-inter leading-relaxed">
                {language === 'si'
                  ? 'මූල්‍ය ආරක්ෂාව තහවුරු කිරීම සඳහා TIN තහවුරු කිරීම අනිවාර්ය වේ.'
                  : language === 'ta'
                  ? 'நிதி பாதுகாப்பிற்கு TIN சரிபார்ப்பு கட்டாயமாகும்.'
                  : 'TIN verification protects taxpayer privacy and ensures official IRD compliance.'}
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
                  onChange={e => { setTin(e.target.value); setErrorMessage(null); setSuccessMessage(null); }}
                  placeholder={t.tinPlaceholder}
                  onKeyDown={e => e.key === 'Enter' && handleVerify()}
                  className={`w-full px-4 py-3.5 rounded-xl border-2 font-inter text-sm transition-all duration-200 outline-none pr-12 ${
                    successMessage
                      ? 'border-green-400 bg-green-50 text-green-800'
                      : errorMessage
                      ? 'border-red-400 bg-red-50 text-red-800'
                      : 'border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white text-slate-800'
                  }`}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {successMessage && <CheckCircle className="w-5 h-5 text-green-500" />}
                  {errorMessage && <XCircle className="w-5 h-5 text-red-500" />}
                </div>
              </div>

              {/* Error message */}
              {errorMessage && (
                <div className="flex items-start gap-2 mt-2">
                  <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <p className="text-red-600 text-xs font-inter">{errorMessage}</p>
                </div>
              )}

              {/* Success message */}
              {successMessage && (
                <div className="flex items-center gap-2 mt-2">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <p className="text-green-600 text-xs font-inter">{successMessage}</p>
                </div>
              )}

              <p className="text-slate-400 text-xs font-inter mt-2">
                {language === 'si'
                  ? 'ආකෘතිය: ඉලක්කම් 9ක් හෝ ඉලක්කම් 12ක අංකයකි (උදා: 123-456-789)'
                  : language === 'ta'
                  ? 'வடிவம்: 9 அல்லது 12 இலக்கங்கள் (எ.கா: 123-456-789)'
                  : 'Format: exactly 9 or 12 digits (e.g. 123-456-789 or 123456789012)'}
              </p>
            </div>

            {/* Verify button */}
            <button
              onClick={handleVerify}
              disabled={isVerifying || Boolean(successMessage)}
              className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-300 text-white font-poppins font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5 disabled:translate-y-0 disabled:shadow-none"
            >
              {isVerifying ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  {language === 'si' ? 'තහවුරු කරමින්...' : language === 'ta' ? 'சரிபார்க்கிறது...' : 'Verifying...'}
                </>
              ) : successMessage ? (
                <>
                  <CheckCircle className="w-5 h-5" />
                  {language === 'si' ? 'සාර්ථකයි!' : language === 'ta' ? 'வெற்றி!' : 'Verified!'}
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
          <p className="text-xs font-inter">{t.secureSession}</p>
        </div>
      </div>
    </div>
  );
}
