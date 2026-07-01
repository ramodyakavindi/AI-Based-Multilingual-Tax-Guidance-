import { TrendingUp, AlertCircle, Calculator, Sparkles, ArrowRight, CheckCircle, Clock, ChevronRight } from 'lucide-react';
import { useApp, translations } from '../../contexts/AppContext';

const taxUpdates = [
  { date: 'Jun 2025', title: 'New APIT Tax Tables Released', desc: 'Updated withholding tax rates for 2025/2026 assessment year.', badge: 'New', color: 'blue' },
  { date: 'May 2025', title: 'Tax Relief Threshold Increased', desc: 'Personal relief threshold increased to Rs. 3,600,000 per annum.', badge: 'Update', color: 'green' },
  { date: 'Apr 2025', title: 'Filing Deadline Reminder', desc: 'Income tax returns for Y/A 2024/2025 due by 30 November 2025.', badge: 'Alert', color: 'amber' },
];

const recentCalcs = [
  { label: 'Monthly salary calculation', amount: 'Rs. 45,000', date: '2 days ago', status: 'complete' },
  { label: 'Annual tax estimate', amount: 'Rs. 540,000', date: '1 week ago', status: 'complete' },
  { label: 'Relief claim assessment', amount: 'Rs. 120,000', date: '2 weeks ago', status: 'complete' },
];

const recommendations = [
  { title: 'Life insurance premium relief', savings: 'Rs. 25,000', eligible: true },
  { title: 'Educational expense deduction', savings: 'Rs. 18,000', eligible: true },
  { title: 'Donation relief (approved charities)', savings: 'Rs. 10,000', eligible: true },
];

const badgeColors: Record<string, string> = {
  blue: 'bg-blue-100 text-blue-700',
  green: 'bg-green-100 text-green-700',
  amber: 'bg-amber-100 text-amber-700',
};

export default function Overview() {
  const { user, language, setDashboardSection } = useApp();
  const t = translations[language];

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="p-4 lg:p-6 space-y-6 animate-fade-in">
      {/* Greeting banner */}
      <div className="bg-gradient-to-r from-[#005BAC] to-[#0F766E] rounded-3xl p-6 lg:p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
            backgroundSize: '28px 28px',
          }}
        />
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/5 rounded-full translate-x-16 -translate-y-16" />
        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <p className="text-white/60 font-inter text-sm">{greeting},</p>
            <h2 className="font-poppins font-bold text-white text-2xl lg:text-3xl mt-0.5">
              {user?.name ?? 'Guest User'} 👋
            </h2>
            <p className="text-white/70 font-inter text-sm mt-2">
              Assessment Year 2024/2025 &bull; TIN: {user?.tin ?? 'N/A'}
            </p>
          </div>
          <button
            onClick={() => setDashboardSection('ai-assistant')}
            className="flex items-center gap-2 bg-white/20 hover:bg-white/30 border border-white/20 text-white font-inter font-medium text-sm px-4 py-2.5 rounded-xl transition-all"
          >
            <Sparkles className="w-4 h-4 text-[#F59E0B]" />
            Ask AI Assistant
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Tax Status', value: 'Compliant', sub: 'Y/A 2024/25', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
          { label: 'Estimated Tax', value: 'Rs. 48,500', sub: 'Per month', icon: Calculator, color: 'text-[#005BAC]', bg: 'bg-blue-50', border: 'border-blue-100' },
          { label: 'Tax Relief', value: 'Rs. 53,000', sub: 'Eligible savings', icon: TrendingUp, color: 'text-[#0F766E]', bg: 'bg-teal-50', border: 'border-teal-100' },
          { label: 'Filing Due', value: '30 Nov', sub: '2025 deadline', icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100' },
        ].map(card => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`bg-white rounded-2xl border ${card.border} p-5 card-hover cursor-default`}>
              <div className={`w-10 h-10 ${card.bg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <p className="font-inter text-xs text-slate-500 mb-1">{card.label}</p>
              <p className={`font-poppins font-bold text-lg ${card.color}`}>{card.value}</p>
              <p className="font-inter text-xs text-slate-400 mt-0.5">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tax Updates */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-poppins font-bold text-slate-800 text-base">Latest Tax Updates</h3>
              <p className="text-slate-500 font-inter text-xs mt-0.5">Recent changes from Inland Revenue Dept.</p>
            </div>
            <AlertCircle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="divide-y divide-slate-50">
            {taxUpdates.map((u, i) => (
              <div key={i} className="px-6 py-4 flex items-start gap-4 hover:bg-slate-50/50 transition-colors">
                <div className="flex-shrink-0 mt-0.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium font-inter ${badgeColors[u.color]}`}>
                    {u.badge}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-poppins font-semibold text-slate-800 text-sm">{u.title}</p>
                  <p className="text-slate-500 font-inter text-xs mt-0.5 leading-relaxed">{u.desc}</p>
                </div>
                <span className="text-slate-400 font-inter text-xs flex-shrink-0">{u.date}</span>
              </div>
            ))}
          </div>
          <div className="px-6 py-3 border-t border-slate-50">
            <button
              onClick={() => setDashboardSection('knowledge')}
              className="text-[#005BAC] text-sm font-inter font-medium flex items-center gap-1 hover:gap-2 transition-all"
            >
              View all updates <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Recent Calculations */}
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h3 className="font-poppins font-bold text-slate-800 text-sm">Recent Calculations</h3>
            </div>
            <div className="p-4 space-y-2.5">
              {recentCalcs.map((c, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className="w-8 h-8 bg-[#005BAC]/10 rounded-lg flex items-center justify-center">
                    <Calculator className="w-4 h-4 text-[#005BAC]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-inter text-xs font-medium text-slate-700 truncate">{c.label}</p>
                    <p className="text-slate-400 font-inter text-[10px]">{c.date}</p>
                  </div>
                  <p className="font-poppins font-semibold text-[#005BAC] text-xs">{c.amount}</p>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-slate-50">
              <button
                onClick={() => setDashboardSection('calculator')}
                className="text-[#005BAC] text-xs font-inter font-medium flex items-center gap-1"
              >
                New calculation <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* AI Recommendations */}
          <div className="bg-gradient-to-br from-[#0F766E]/10 to-[#005BAC]/10 rounded-3xl border border-[#0F766E]/20 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-[#0F766E]/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#0F766E]" />
                <h3 className="font-poppins font-bold text-slate-800 text-sm">AI Recommendations</h3>
              </div>
            </div>
            <div className="p-4 space-y-2">
              {recommendations.map((r, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-[#0F766E] flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-inter text-xs text-slate-700 font-medium leading-tight">{r.title}</p>
                    <p className="text-[#0F766E] font-poppins font-semibold text-xs">{r.savings}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="px-5 py-3 border-t border-[#0F766E]/10">
              <button
                onClick={() => setDashboardSection('tax-relief')}
                className="text-[#0F766E] text-xs font-inter font-medium flex items-center gap-1"
              >
                View all reliefs <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: t.aiAssistant, section: 'ai-assistant' as const, color: 'from-[#005BAC] to-[#0369a1]', icon: Sparkles },
          { label: t.calculator, section: 'calculator' as const, color: 'from-[#0F766E] to-[#0d9488]', icon: Calculator },
          { label: t.taxRelief, section: 'tax-relief' as const, color: 'from-[#F59E0B] to-[#f97316]', icon: TrendingUp },
          { label: t.knowledge, section: 'knowledge' as const, color: 'from-slate-600 to-slate-700', icon: AlertCircle },
        ].map(qa => {
          const Icon = qa.icon;
          return (
            <button
              key={qa.section}
              onClick={() => setDashboardSection(qa.section)}
              className={`bg-gradient-to-br ${qa.color} text-white rounded-2xl p-4 text-left hover:-translate-y-0.5 transition-all duration-200 shadow-md`}
            >
              <Icon className="w-5 h-5 mb-2 text-white/80" />
              <p className="font-poppins font-semibold text-sm">{qa.label}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
