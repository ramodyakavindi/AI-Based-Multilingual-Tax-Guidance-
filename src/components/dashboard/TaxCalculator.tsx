import { useState } from 'react';
import { Calculator, Download, Save, ChevronDown, ChevronUp, Info, CheckCircle } from 'lucide-react';

interface IncomeForm {
  monthlySalary: string;
  businessIncome: string;
  rentalIncome: string;
  investmentIncome: string;
  otherIncome: string;
  lifeInsurance: string;
  medicalExpenses: string;
  educationExpenses: string;
  donations: string;
  rentPaid: string;
}

interface TaxResult {
  annualIncome: number;
  taxableIncome: number;
  totalRelief: number;
  totalTax: number;
  monthlyTax: number;
  effectiveRate: number;
}

const PERSONAL_RELIEF = 3_600_000;

function calcTax(taxable: number): number {
  const slabs = [500_000, 500_000, 500_000, 500_000, 500_000, Infinity];
  const rates = [0.06, 0.12, 0.18, 0.24, 0.30, 0.36];
  let tax = 0;
  let remaining = taxable;
  for (let i = 0; i < slabs.length; i++) {
    if (remaining <= 0) break;
    const chunk = Math.min(remaining, slabs[i]);
    tax += chunk * rates[i];
    remaining -= chunk;
  }
  return Math.round(tax);
}

function NumberInput({ label, value, onChange, placeholder, info }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; info?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="text-sm font-semibold text-slate-700 font-inter">{label}</label>
        {info && <Info className="w-3.5 h-3.5 text-slate-400" />}
      </div>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-sm">Rs.</span>
        <input
          type="number"
          min={0}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder ?? '0'}
          className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-sm outline-none transition-colors text-slate-800"
        />
      </div>
    </div>
  );
}

export default function TaxCalculator() {
  const [form, setForm] = useState<IncomeForm>({
    monthlySalary: '', businessIncome: '', rentalIncome: '', investmentIncome: '', otherIncome: '',
    lifeInsurance: '', medicalExpenses: '', educationExpenses: '', donations: '', rentPaid: '',
  });
  const [result, setResult] = useState<TaxResult | null>(null);
  const [showReliefs, setShowReliefs] = useState(true);
  const [saved, setSaved] = useState(false);

  function n(val: string) { return parseFloat(val) || 0; }

  function calculate() {
    const monthly = n(form.monthlySalary);
    const annualSalary = monthly * 12;
    const business = n(form.businessIncome);
    const rental = n(form.rentalIncome);
    const investment = n(form.investmentIncome);
    const other = n(form.otherIncome);
    const annualIncome = annualSalary + business + rental + investment + other;

    const insurance = Math.min(n(form.lifeInsurance), 100_000);
    const medical = Math.min(n(form.medicalExpenses), 100_000);
    const education = Math.min(n(form.educationExpenses), 75_000);
    const donations = Math.min(n(form.donations), annualIncome / 3);
    const rent = Math.min(n(form.rentPaid), 180_000);
    const totalRelief = PERSONAL_RELIEF + insurance + medical + education + donations + rent;
    const taxableIncome = Math.max(0, annualIncome - totalRelief);
    const totalTax = calcTax(taxableIncome);
    const effectiveRate = annualIncome > 0 ? (totalTax / annualIncome) * 100 : 0;

    setResult({
      annualIncome,
      taxableIncome,
      totalRelief,
      totalTax,
      monthlyTax: Math.round(totalTax / 12),
      effectiveRate,
    });
  }

  function f(v: number) {
    return v.toLocaleString('en-LK', { maximumFractionDigits: 0 });
  }

  function set(k: keyof IncomeForm) {
    return (v: string) => setForm(f => ({ ...f, [k]: v }));
  }

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 bg-[#0F766E]/10 rounded-xl flex items-center justify-center">
            <Calculator className="w-5 h-5 text-[#0F766E]" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-xl">Tax Calculator</h2>
            <p className="font-inter text-xs text-slate-500">Assessment Year 2024/2025</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input form */}
        <div className="lg:col-span-2 space-y-5">
          {/* Income */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-[#005BAC]/3">
              <h3 className="font-poppins font-semibold text-slate-800">Income Details</h3>
              <p className="text-slate-500 font-inter text-xs mt-0.5">Enter your annual figures (or monthly salary)</p>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <NumberInput label="Monthly Salary" value={form.monthlySalary} onChange={set('monthlySalary')} placeholder="e.g. 150000" info />
              <NumberInput label="Business Income (Annual)" value={form.businessIncome} onChange={set('businessIncome')} />
              <NumberInput label="Rental Income (Annual)" value={form.rentalIncome} onChange={set('rentalIncome')} />
              <NumberInput label="Investment Income (Annual)" value={form.investmentIncome} onChange={set('investmentIncome')} />
              <NumberInput label="Other Income (Annual)" value={form.otherIncome} onChange={set('otherIncome')} />
            </div>
          </div>

          {/* Reliefs */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowReliefs(v => !v)}
              className="w-full px-6 py-4 border-b border-slate-100 bg-[#0F766E]/3 flex items-center justify-between"
            >
              <div className="text-left">
                <h3 className="font-poppins font-semibold text-slate-800">Allowances & Reliefs</h3>
                <p className="text-slate-500 font-inter text-xs mt-0.5">Reduce your taxable income</p>
              </div>
              {showReliefs ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>
            {showReliefs && (
              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3 bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                  <p className="text-green-700 font-inter text-xs">
                    Personal Relief of <strong>Rs. 3,600,000</strong> is automatically applied.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <NumberInput label="Life Insurance Premiums" value={form.lifeInsurance} onChange={set('lifeInsurance')} info />
                  <NumberInput label="Medical Expenses" value={form.medicalExpenses} onChange={set('medicalExpenses')} info />
                  <NumberInput label="Education Expenses" value={form.educationExpenses} onChange={set('educationExpenses')} info />
                  <NumberInput label="Approved Donations" value={form.donations} onChange={set('donations')} info />
                  <NumberInput label="Annual Rent Paid" value={form.rentPaid} onChange={set('rentPaid')} info />
                </div>
              </div>
            )}
          </div>

          <button
            onClick={calculate}
            className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] text-white font-poppins font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/20 hover:-translate-y-0.5"
          >
            <Calculator className="w-5 h-5" />
            Calculate Tax
          </button>
        </div>

        {/* Results */}
        <div className="space-y-4">
          {result ? (
            <>
              <div className="bg-gradient-to-br from-[#005BAC] to-[#0F766E] rounded-3xl p-6 text-white">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="w-5 h-5 text-[#F59E0B]" />
                  <h3 className="font-poppins font-bold text-lg">Tax Summary</h3>
                </div>
                <div className="space-y-3">
                  {[
                    { label: 'Annual Income', value: `Rs. ${f(result.annualIncome)}` },
                    { label: 'Total Relief', value: `Rs. ${f(result.totalRelief)}`, highlight: true },
                    { label: 'Taxable Income', value: `Rs. ${f(result.taxableIncome)}` },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between items-center">
                      <span className="text-white/70 font-inter text-sm">{row.label}</span>
                      <span className={`font-poppins font-semibold text-sm ${row.highlight ? 'text-[#F59E0B]' : 'text-white'}`}>{row.value}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/20 pt-3 flex justify-between items-center">
                    <span className="text-white/70 font-inter text-sm">Effective Rate</span>
                    <span className="font-poppins font-bold text-white text-sm">{result.effectiveRate.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
                <h4 className="font-poppins font-bold text-slate-800">Tax Breakdown</h4>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-inter text-sm">Annual Tax</span>
                    <span className="font-poppins font-bold text-[#005BAC] text-lg">Rs. {f(result.totalTax)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-inter text-sm">Monthly Tax (APIT)</span>
                    <span className="font-poppins font-bold text-[#0F766E]">Rs. {f(result.monthlyTax)}</span>
                  </div>
                </div>

                {/* Slab breakdown */}
                <div className="bg-slate-50 rounded-2xl p-4 mt-2">
                  <p className="font-inter text-xs font-semibold text-slate-600 mb-3 uppercase tracking-wide">Tax Slab Analysis</p>
                  {[
                    { range: 'Up to Rs. 500,000', rate: '6%' },
                    { range: 'Next Rs. 500,000', rate: '12%' },
                    { range: 'Next Rs. 500,000', rate: '18%' },
                    { range: 'Above Rs. 1,500,000', rate: '24%+' },
                  ].map(slab => (
                    <div key={slab.range} className="flex justify-between items-center py-1">
                      <span className="text-slate-500 font-inter text-xs">{slab.range}</span>
                      <span className="font-poppins font-semibold text-xs text-slate-700">{slab.rate}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000); }}
                  className="flex-1 py-3 border-2 border-[#005BAC]/20 text-[#005BAC] font-inter font-medium text-sm rounded-xl hover:border-[#005BAC]/40 hover:bg-[#005BAC]/5 transition-all flex items-center justify-center gap-2"
                >
                  {saved ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Save className="w-4 h-4" />}
                  {saved ? 'Saved!' : 'Save'}
                </button>
                <button className="flex-1 py-3 bg-[#0F766E] hover:bg-[#0d6860] text-white font-inter font-medium text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-[#0F766E]/20">
                  <Download className="w-4 h-4" />
                  PDF
                </button>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-8 h-8 text-slate-300" />
              </div>
              <h4 className="font-poppins font-semibold text-slate-500 mb-2">No Calculation Yet</h4>
              <p className="text-slate-400 font-inter text-sm">Enter your income details and click Calculate Tax to see results.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
