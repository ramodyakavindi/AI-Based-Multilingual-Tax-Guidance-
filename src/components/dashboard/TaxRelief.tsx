import { useState } from 'react';
import { Gift, Sparkles, CheckCircle, Info, TrendingDown, ChevronRight } from 'lucide-react';

interface ReliefForm {
  annualIncome: string;
  lifeInsurance: string;
  educationExpenses: string;
  donations: string;
  medicalExpenses: string;
  rentPaid: string;
  housingLoanInterest: string;
}

interface ReliefItem {
  name: string;
  eligible: boolean;
  amount: number;
  cap: number;
  explanation: string;
  color: string;
}

function NumberInput({ label, value, onChange, info }: { label: string; value: string; onChange: (v: string) => void; info?: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="text-sm font-semibold text-slate-700 font-inter">{label}</label>
        {info && <span title={info}><Info className="w-3.5 h-3.5 text-slate-400 cursor-help" /></span>}
      </div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-sm">Rs.</span>
        <input
          type="number"
          min={0}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="0"
          className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-sm outline-none transition-colors"
        />
      </div>
    </div>
  );
}

export default function TaxRelief() {
  const [form, setForm] = useState<ReliefForm>({
    annualIncome: '', lifeInsurance: '', educationExpenses: '',
    donations: '', medicalExpenses: '', rentPaid: '', housingLoanInterest: '',
  });
  const [results, setResults] = useState<ReliefItem[] | null>(null);

  function n(v: string) { return parseFloat(v) || 0; }

  function set(k: keyof ReliefForm) {
    return (v: string) => setForm(f => ({ ...f, [k]: v }));
  }

  function analyze() {
    const income = n(form.annualIncome);
    const items: ReliefItem[] = [
      {
        name: 'Life Insurance Premium Relief',
        eligible: n(form.lifeInsurance) > 0,
        amount: Math.min(n(form.lifeInsurance), 100_000),
        cap: 100_000,
        explanation: 'Premiums paid for life insurance are deductible up to Rs. 100,000 per annum.',
        color: 'blue',
      },
      {
        name: 'Educational Expense Relief',
        eligible: n(form.educationExpenses) > 0,
        amount: Math.min(n(form.educationExpenses), 75_000),
        cap: 75_000,
        explanation: 'Qualifying educational expenses for children up to Rs. 75,000 per annum.',
        color: 'purple',
      },
      {
        name: 'Approved Donation Relief',
        eligible: n(form.donations) > 0,
        amount: Math.min(n(form.donations), income / 3),
        cap: income / 3,
        explanation: 'Donations to approved charities — max 1/3 of assessable income.',
        color: 'teal',
      },
      {
        name: 'Medical Expense Relief',
        eligible: n(form.medicalExpenses) > 0,
        amount: Math.min(n(form.medicalExpenses), 100_000),
        cap: 100_000,
        explanation: 'Qualifying medical expenses for yourself and dependents.',
        color: 'rose',
      },
      {
        name: 'Rent Relief',
        eligible: n(form.rentPaid) > 0,
        amount: Math.min(n(form.rentPaid), 180_000),
        cap: 180_000,
        explanation: 'If you pay rent for residential accommodation, up to Rs. 180,000 per annum.',
        color: 'amber',
      },
      {
        name: 'Housing Loan Interest Relief',
        eligible: n(form.housingLoanInterest) > 0,
        amount: Math.min(n(form.housingLoanInterest), 250_000),
        cap: 250_000,
        explanation: 'Interest paid on qualifying housing loans up to Rs. 250,000 per annum.',
        color: 'green',
      },
    ];
    setResults(items);
  }

  const totalSavings = results?.filter(r => r.eligible).reduce((s, r) => s + r.amount, 0) ?? 0;
  const taxSavings = totalSavings * 0.18;

  const colorMap: Record<string, string> = {
    blue: 'bg-blue-50 border-blue-100 text-blue-700',
    purple: 'bg-purple-50 border-purple-100 text-purple-700',
    teal: 'bg-teal-50 border-teal-100 text-teal-700',
    rose: 'bg-rose-50 border-rose-100 text-rose-700',
    amber: 'bg-amber-50 border-amber-100 text-amber-700',
    green: 'bg-green-50 border-green-100 text-green-700',
  };

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#F59E0B]/10 rounded-xl flex items-center justify-center">
          <Gift className="w-5 h-5 text-[#F59E0B]" />
        </div>
        <div>
          <h2 className="font-poppins font-bold text-slate-800 text-xl">Tax Relief Recommendation</h2>
          <p className="font-inter text-xs text-slate-500">AI-powered relief eligibility analysis</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-[#F59E0B]/5">
            <h3 className="font-poppins font-semibold text-slate-800">Your Financial Details</h3>
            <p className="text-slate-500 font-inter text-xs mt-0.5">Enter annual figures to check eligibility</p>
          </div>
          <div className="p-6 space-y-4">
            <NumberInput label="Annual Income" value={form.annualIncome} onChange={set('annualIncome')} />
            <NumberInput label="Life Insurance Premiums" value={form.lifeInsurance} onChange={set('lifeInsurance')} info="Max Rs. 100,000" />
            <NumberInput label="Education Expenses" value={form.educationExpenses} onChange={set('educationExpenses')} info="Max Rs. 75,000" />
            <NumberInput label="Approved Donations" value={form.donations} onChange={set('donations')} info="Max 1/3 of income" />
            <NumberInput label="Medical Expenses" value={form.medicalExpenses} onChange={set('medicalExpenses')} info="Max Rs. 100,000" />
            <NumberInput label="Annual Rent Paid" value={form.rentPaid} onChange={set('rentPaid')} info="Max Rs. 180,000" />
            <NumberInput label="Housing Loan Interest" value={form.housingLoanInterest} onChange={set('housingLoanInterest')} info="Max Rs. 250,000" />

            <button
              onClick={analyze}
              className="w-full py-4 bg-[#F59E0B] hover:bg-[#d97706] text-white font-poppins font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#F59E0B]/20 hover:-translate-y-0.5 mt-2"
            >
              <Sparkles className="w-5 h-5" />
              Analyze My Reliefs
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {results ? (
            <>
              {/* Summary */}
              <div className="bg-gradient-to-br from-[#0F766E] to-[#005BAC] rounded-3xl p-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <TrendingDown className="w-5 h-5 text-[#F59E0B]" />
                  <h3 className="font-poppins font-bold text-lg">Relief Summary</h3>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-white/70 font-inter text-sm">Total Relief Eligible</span>
                    <span className="font-poppins font-bold text-[#F59E0B]">Rs. {totalSavings.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70 font-inter text-sm">Estimated Tax Saving</span>
                    <span className="font-poppins font-bold text-white">Rs. {Math.round(taxSavings).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-white/70 font-inter text-sm">Eligible Items</span>
                    <span className="font-poppins font-bold text-white">{results.filter(r => r.eligible).length} of {results.length}</span>
                  </div>
                </div>
              </div>

              {/* Relief items */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-100">
                  <h4 className="font-poppins font-bold text-slate-800">Eligible Reliefs</h4>
                </div>
                <div className="p-4 space-y-3">
                  {results.map((item, i) => (
                    <div key={i} className={`rounded-2xl border p-4 ${colorMap[item.color]} ${!item.eligible ? 'opacity-40' : ''}`}>
                      <div className="flex items-start gap-3">
                        {item.eligible
                          ? <CheckCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          : <div className="w-5 h-5 rounded-full border-2 border-current flex-shrink-0 mt-0.5" />
                        }
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-poppins font-semibold text-sm">{item.name}</p>
                            {item.eligible && (
                              <span className="font-poppins font-bold text-sm flex-shrink-0">
                                Rs. {item.amount.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-inter mt-0.5 opacity-80">{item.explanation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center h-full flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-[#F59E0B]/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-[#F59E0B]/60" />
              </div>
              <h4 className="font-poppins font-semibold text-slate-500 mb-2">Discover Your Reliefs</h4>
              <p className="text-slate-400 font-inter text-sm leading-relaxed">
                Fill in your financial details and our AI will identify all tax reliefs you are eligible for.
              </p>
              <div className="mt-4 flex items-center gap-1.5 text-[#F59E0B] text-sm font-inter font-medium">
                <Sparkles className="w-4 h-4" />
                AI-powered analysis
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
