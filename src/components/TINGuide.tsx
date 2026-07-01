import {
  ChevronLeft, ExternalLink, FileText, Smartphone, Mail, MapPin,
  CheckCircle, Clock, User, Upload, Monitor, Shield
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

const steps = [
  { icon: Monitor, label: 'Visit the Inland Revenue Department website', desc: 'Go to www.ird.gov.lk' },
  { icon: User, label: 'Create your account', desc: 'Register with your email address' },
  { icon: Smartphone, label: 'Verify your mobile number', desc: 'Enter the OTP sent to your phone' },
  { icon: Upload, label: 'Upload your NIC', desc: 'Clear photo of front and back' },
  { icon: FileText, label: 'Submit your application', desc: 'Review and confirm all details' },
  { icon: CheckCircle, label: 'Receive your TIN Number', desc: 'Via email within 3-5 business days' },
];

const documents = [
  { icon: FileText, label: 'National Identity Card (NIC)', required: true },
  { icon: Smartphone, label: 'Mobile Number', required: true },
  { icon: Mail, label: 'Email Address', required: true },
  { icon: MapPin, label: 'Residential Address', required: true },
];

export default function TINGuide() {
  const { setCurrentPage } = useApp();

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Top bar */}
      <div className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center gap-3">
          <button
            onClick={() => setCurrentPage('tin-verification')}
            className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm font-inter transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex-1 text-center">
            <h1 className="font-poppins font-semibold text-slate-800 text-base">How to Obtain a TIN Number</h1>
          </div>
          <div className="w-12" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        {/* Hero card */}
        <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] rounded-3xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/20">
                <Shield className="w-6 h-6 text-white" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-white/60 text-xs font-inter">Inland Revenue Department</p>
                <p className="text-white font-poppins font-semibold">TIN Registration Guide</p>
              </div>
            </div>
            <h2 className="font-poppins font-bold text-2xl md:text-3xl mb-2">
              Register Online in <span className="text-[#F59E0B]">6 Simple Steps</span>
            </h2>
            <p className="text-white/70 font-inter text-sm">
              A Taxpayer Identification Number (TIN) is required to file taxes and use this system.
            </p>
          </div>
        </div>

        {/* Processing time */}
        <div className="bg-amber-50 border border-amber-100 rounded-2xl px-5 py-4 flex items-center gap-4">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="font-poppins font-semibold text-amber-800 text-sm">Estimated Processing Time</p>
            <p className="text-amber-600 font-inter text-xs mt-0.5">
              Online application: 3–5 business days &bull; Walk-in: Same day
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="font-poppins font-bold text-slate-800 text-lg">Registration Steps</h3>
            <p className="text-slate-500 font-inter text-sm mt-0.5">Follow these steps to register online</p>
          </div>
          <div className="p-6 space-y-1">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={i} className="flex gap-4 relative">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 bg-[#005BAC]/10 rounded-xl flex items-center justify-center flex-shrink-0 border-2 border-[#005BAC]/20 z-10">
                      <Icon className="w-5 h-5 text-[#005BAC]" />
                    </div>
                    {i < steps.length - 1 && (
                      <div className="w-0.5 h-8 bg-slate-100 my-1" />
                    )}
                  </div>
                  <div className="pb-4 pt-1.5">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-xs font-medium text-slate-400 font-inter">Step {i + 1}</span>
                    </div>
                    <p className="font-poppins font-semibold text-slate-800 text-sm">{step.label}</p>
                    <p className="text-slate-500 font-inter text-xs mt-0.5">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Required documents */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100">
            <h3 className="font-poppins font-bold text-slate-800 text-lg">Required Documents</h3>
            <p className="text-slate-500 font-inter text-sm mt-0.5">Prepare these before starting your application</p>
          </div>
          <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {documents.map((doc, i) => {
              const Icon = doc.icon;
              return (
                <div key={i} className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="w-10 h-10 bg-[#0F766E]/10 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#0F766E]" />
                  </div>
                  <div>
                    <p className="font-inter font-medium text-slate-700 text-sm">{doc.label}</p>
                    {doc.required && (
                      <span className="text-xs text-red-500 font-inter">Required</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pb-8">
          <a
            href="https://www.ird.gov.lk"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-4 bg-[#005BAC] hover:bg-[#004d94] text-white font-poppins font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5"
          >
            <ExternalLink className="w-4 h-4" />
            Open Inland Revenue Website
          </a>
          <button
            onClick={() => setCurrentPage('tin-verification')}
            className="flex-1 py-4 border-2 border-[#005BAC]/20 hover:border-[#005BAC]/40 text-[#005BAC] font-poppins font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 hover:bg-[#005BAC]/5"
          >
            <CheckCircle className="w-4 h-4" />
            I Already Have a TIN
          </button>
        </div>
      </div>
    </div>
  );
}
