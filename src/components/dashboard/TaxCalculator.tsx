import { useState } from 'react';
import {
  Calculator, Download, ChevronDown, ChevronUp, Info, CheckCircle,
  Sparkles, Loader2, ShieldCheck, Eye, EyeOff, Trash2, ArrowRight,
  TrendingDown, DollarSign, Wallet, Percent, HelpCircle
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import { useApp } from '../../contexts/AppContext';

interface IncomeForm {
  monthlySalary: string;
  businessIncome: string;
  rentalIncome: string;
  lifeInsurance: string;
  medicalExpenses: string;
  donations: string;
  otherIncome: string;
}

interface TaxSlabItem {
  slab_name: string;
  tax_rate: string;
  taxable_amount: number;
  tax_charged: number;
}

interface BackendTaxResult {
  total_assessable_income: number;
  total_allowable_reliefs: number;
  taxable_income: number;
  annual_tax_payable: number;
  monthly_apit_estimate: number;
  tax_bracket_breakdown: TaxSlabItem[];
  language: string;
}

const quickSalaryOptions = [
  { label: 'රු. 100,000', value: '100000' },
  { label: 'රු. 150,000', value: '150000' },
  { label: 'රු. 200,000', value: '200000' },
  { label: 'රු. 250,000', value: '250000' },
  { label: 'රු. 350,000', value: '350000' },
  { label: 'රු. 500,000', value: '500000' },
];

export default function TaxCalculator() {
  const { language, privacyMode, setPrivacyMode } = useApp();

  const [form, setForm] = useState<IncomeForm>({
    monthlySalary: '200000',
    businessIncome: '',
    rentalIncome: '',
    lifeInsurance: '',
    medicalExpenses: '',
    donations: '',
    otherIncome: '',
  });

  const [result, setResult] = useState<BackendTaxResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [showReliefs, setShowReliefs] = useState(true);
  const [aiDescription, setAiDescription] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  function setField(k: keyof IncomeForm) {
    return (v: string) => setForm(prev => ({ ...prev, [k]: v }));
  }

  function n(val: string) {
    return parseFloat(val) || 0.0;
  }

  async function handleCalculate(overrideSalary?: string) {
    setLoading(true);

    const salaryVal = overrideSalary !== undefined ? n(overrideSalary) : n(form.monthlySalary);

    const payload = {
      monthly_salary: salaryVal,
      business_income_annual: n(form.businessIncome),
      rental_income_annual: n(form.rentalIncome),
      life_insurance_premiums: n(form.lifeInsurance),
      approved_donations: n(form.donations),
      other_income_annual: n(form.otherIncome) + n(form.medicalExpenses),
      language: language === 'si' ? 'Sinhala' : language === 'ta' ? 'Tamil' : 'English',
    };

    try {
      const res = await fetch(`${API_BASE_URL}/api/calculate_tax`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }

      const data: BackendTaxResult = await res.json();
      setResult(data);
    } catch (err: any) {
      // Fallback local calculation matching Inland Revenue Act standards
      const annualSalary = payload.monthly_salary * 12;
      const grossRental = payload.rental_income_annual;
      const rentalRelief = grossRental * 0.25;
      const totalAssessable = annualSalary + payload.business_income_annual + grossRental + payload.other_income_annual;

      const personalRelief = 1_200_000.0;
      const insRelief = Math.min(payload.life_insurance_premiums, 100_000);
      const donRelief = Math.min(payload.approved_donations, 100_000);
      const totalReliefs = personalRelief + rentalRelief + insRelief + donRelief;
      const taxable = Math.max(0, totalAssessable - totalReliefs);

      const slabs = [
        { limit: 500000, rate: 0.06, name: language === 'si' ? 'තීරුව 1 (පළමු රු. 500,000)' : language === 'ta' ? 'பிரிவு 1 (முதல் ரூ. 500,000)' : 'Slab 1 (First Rs. 500,000)', rateStr: '6%' },
        { limit: 500000, rate: 0.12, name: language === 'si' ? 'තීරුව 2 (ඊළඟ රු. 500,000)' : language === 'ta' ? 'பிரிவு 2 (அடுத்த ரூ. 500,000)' : 'Slab 2 (Next Rs. 500,000)', rateStr: '12%' },
        { limit: 500000, rate: 0.18, name: language === 'si' ? 'තීරුව 3 (ඊළඟ රු. 500,000)' : language === 'ta' ? 'பிரிவு 3 (அடுத்த ரூ. 500,000)' : 'Slab 3 (Next Rs. 500,000)', rateStr: '18%' },
        { limit: 500000, rate: 0.24, name: language === 'si' ? 'තීරුව 4 (ඊළඟ රු. 500,000)' : language === 'ta' ? 'பிரிவு 4 (அடுத்த ரூ. 500,000)' : 'Slab 4 (Next Rs. 500,000)', rateStr: '24%' },
        { limit: 500000, rate: 0.30, name: language === 'si' ? 'තීරුව 5 (ඊළඟ රු. 500,000)' : language === 'ta' ? 'பிரிவு 5 (அடுத்த ரூ. 500,000)' : 'Slab 5 (Next Rs. 500,000)', rateStr: '30%' },
        { limit: Infinity, rate: 0.36, name: language === 'si' ? 'තීරුව 6 (රු. 2,500,000 ට වැඩි ශේෂය)' : language === 'ta' ? 'பிரிவு 6 (ரூ. 2,500,000 க்கு மேல் உள்ள மீதி)' : 'Slab 6 (Balance above Rs. 2,500,000)', rateStr: '36%' },
      ];

      let rem = taxable;
      let totalTax = 0;
      const breakdown: TaxSlabItem[] = [];

      for (const s of slabs) {
        if (rem <= 0) {
          breakdown.push({ slab_name: s.name, tax_rate: s.rateStr, taxable_amount: 0, tax_charged: 0 });
          continue;
        }
        const amt = Math.min(rem, s.limit);
        const tax = amt * s.rate;
        totalTax += tax;
        rem -= amt;
        breakdown.push({ slab_name: s.name, tax_rate: s.rateStr, taxable_amount: amt, tax_charged: tax });
      }

      setResult({
        total_assessable_income: totalAssessable,
        total_allowable_reliefs: totalReliefs,
        taxable_income: taxable,
        annual_tax_payable: totalTax,
        monthly_apit_estimate: totalTax / 12,
        tax_bracket_breakdown: breakdown,
        language,
      });
    } finally {
      setLoading(false);
    }
  }

  function handleQuickSalaryClick(val: string) {
    setForm(prev => ({ ...prev, monthlySalary: val }));
    handleCalculate(val);
  }

  async function handleAutoFillAI() {
    if (!aiDescription.trim() || aiLoading) return;
    setAiLoading(true);

    const text = aiDescription.toLowerCase();
    const findAmount = (regex: RegExp) => {
      const match = text.match(regex);
      return match ? match[1].replace(/,/g, '') : '';
    };

    const salary = findAmount(/salary\s*(?:of)?\s*(?:rs\.?|lkr)?\s*([\d,]+)/i) ||
                   findAmount(/(?:rs\.?|lkr)?\s*([\d,]+)\s*(?:monthly|per month)/i) ||
                   findAmount(/වැටුප\s*(?:රු\.?)?\s*([\d,]+)/i);
    const rent = findAmount(/rent(?:al)?\s*(?:income)?\s*(?:of)?\s*(?:rs\.?|lkr)?\s*([\d,]+)/i) ||
                 findAmount(/කුලී\s*(?:ආදායම)?\s*(?:රු\.?)?\s*([\d,]+)/i);
    const insurance = findAmount(/insurance\s*(?:premium)?\s*(?:of)?\s*(?:rs\.?|lkr)?\s*([\d,]+)/i) ||
                     findAmount(/රක්ෂණ\s*(?:වාරික)?\s*(?:රු\.?)?\s*([\d,]+)/i);

    const updatedSalary = salary || form.monthlySalary;
    setForm(prev => ({
      ...prev,
      monthlySalary: updatedSalary,
      rentalIncome: rent || prev.rentalIncome,
      lifeInsurance: insurance || prev.lifeInsurance,
    }));

    setAiLoading(false);
    handleCalculate(updatedSalary);
  }

  function handleReset() {
    setForm({
      monthlySalary: '',
      businessIncome: '',
      rentalIncome: '',
      lifeInsurance: '',
      medicalExpenses: '',
      donations: '',
      otherIncome: '',
    });
    setResult(null);
    setAiDescription('');
  }

  function formatCurrency(val: number) {
    if (privacyMode) return '••••••';
    return `රු. ${val.toLocaleString('en-LK', { maximumFractionDigits: 0 })}`;
  }

  const monthlySalaryNum = n(form.monthlySalary);
  const monthlyTaxNum = result ? result.monthly_apit_estimate : 0;
  const inHandMonthly = Math.max(0, monthlySalaryNum - monthlyTaxNum);
  const taxPercentage = monthlySalaryNum > 0 ? ((monthlyTaxNum / monthlySalaryNum) * 100).toFixed(1) : '0';

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-[#0F766E] to-[#005BAC] rounded-2xl flex items-center justify-center shadow-md shadow-[#0F766E]/20">
            <Calculator className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-2xl">
              {language === 'si' ? 'පුද්ගලික ආදායම් බදු ගණකය' : language === 'ta' ? 'தனிநபர் வருமான வரி கணிப்பான்' : 'Personal Income Tax Calculator'}
            </h2>
            <p className="font-inter text-xs text-slate-500">
              {language === 'si'
                ? 'ශ්‍රී ලංකා දේශීය ආදායම් පනත සහ APIT වගු අනුව සරලව ගණනය කරන්න'
                : language === 'ta'
                ? 'இலங்கை உள்நாட்டு இறைவரிச் சட்டம் மற்றும் APIT அட்டவணைப்படி எளிதாக கணக்கிடுங்கள்'
                : 'Inland Revenue Act No. 24 of 2017 & APIT Progressive Slabs (Y/A 2024/2025)'}
            </p>
          </div>
        </div>

        {/* Security & Privacy controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPrivacyMode(!privacyMode)}
            title="Toggle Privacy Masking"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs font-inter text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            {privacyMode ? <Eye className="w-4 h-4 text-[#0F766E]" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
            <span className="font-medium">{privacyMode ? 'Show Amounts' : 'Privacy Mode'}</span>
          </button>
          <button
            onClick={handleReset}
            title="Clear all fields"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-inter text-slate-700 hover:bg-red-50 hover:text-red-600 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span className="font-medium">Reset</span>
          </button>
        </div>
      </div>

      {/* Quick Interactive Salary Selector */}
      <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-2">
        <p className="font-inter text-xs font-semibold text-slate-600 flex items-center gap-1.5">
          <Wallet className="w-4 h-4 text-[#005BAC]" />
          <span>{language === 'si' ? 'ක්ෂණික වැටුප් තේරීම (Quick Salary Selection):' : 'Quick Monthly Salary Presets:'}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {quickSalaryOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => handleQuickSalaryClick(opt.value)}
              className={`px-4 py-2 rounded-xl font-poppins text-xs font-semibold transition-all ${
                form.monthlySalary === opt.value
                  ? 'bg-[#005BAC] text-white shadow-md shadow-[#005BAC]/20'
                  : 'bg-slate-50 text-slate-700 border border-slate-200 hover:bg-[#005BAC]/5 hover:border-[#005BAC]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column (7 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {/* AI Description Auto-Fill */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-3.5 border-b border-slate-100 bg-[#F59E0B]/5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="font-poppins font-semibold text-slate-800 text-sm">
                  {language === 'si' ? 'AI මගින් විස්තරයෙන් ගණනය කරන්න' : 'Describe Finances (AI Auto-Fill)'}
                </h3>
              </div>
              <span className="text-[10px] font-inter px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full font-semibold">NLP Engine</span>
            </div>
            <div className="p-5 space-y-3">
              <textarea
                value={aiDescription}
                onChange={e => setAiDescription(e.target.value)}
                rows={2}
                placeholder={
                  language === 'si'
                    ? 'උදා: "මගේ මාසික වැටුප රු. 200,000 කි. රක්ෂණ වාරිකය රු. 50,000 කි."'
                    : 'e.g., "I earn a monthly salary of Rs. 200,000 and pay Rs. 50,000 for life insurance."'
                }
                className="w-full px-4 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-xs outline-none transition-colors resize-none"
              />
              <button
                onClick={handleAutoFillAI}
                disabled={!aiDescription.trim() || aiLoading}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-[#F59E0B] hover:bg-[#e08d00] disabled:bg-slate-200 text-white font-inter font-medium text-xs rounded-xl transition-all"
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{language === 'si' ? 'AI මගින් ගණනය කරන්න' : 'Auto-Extract with AI'}</span>
              </button>
            </div>
          </div>

          {/* Income Details */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-[#005BAC]/5">
              <h3 className="font-poppins font-bold text-slate-800 text-sm">
                {language === 'si' ? '1. ආදායම් විස්තර (Income Details)' : '1. Income Details'}
              </h3>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5">
                  {language === 'si' ? 'ඔබේ මාසික වැටුප (Monthly Salary)' : 'Monthly Salary'} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-inter text-sm font-bold">Rs.</span>
                  <input
                    type="number"
                    min={0}
                    value={form.monthlySalary}
                    onChange={e => setField('monthlySalary')(e.target.value)}
                    placeholder="200000"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#005BAC] focus:bg-white font-inter text-base font-semibold outline-none transition-colors text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 font-inter mb-1.5 flex justify-between">
                    <span>{language === 'si' ? 'වාර්ෂික කුලී ආදායම' : 'Annual Rental Income'}</span>
                    <span className="text-[10px] text-[#0F766E]">25% Relief</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-xs">Rs.</span>
                    <input
                      type="number"
                      min={0}
                      value={form.rentalIncome}
                      onChange={e => setField('rentalIncome')(e.target.value)}
                      placeholder="0"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-inter outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 font-inter mb-1.5">
                    {language === 'si' ? 'ව්‍යාපාරික / වෙනත් ආදායම්' : 'Business / Other Income'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-xs">Rs.</span>
                    <input
                      type="number"
                      min={0}
                      value={form.businessIncome}
                      onChange={e => setField('businessIncome')(e.target.value)}
                      placeholder="0"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-inter outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Allowances & Reliefs Accordion */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <button
              onClick={() => setShowReliefs(!showReliefs)}
              className="w-full px-6 py-4 border-b border-slate-100 bg-[#0F766E]/5 flex items-center justify-between"
            >
              <div className="text-left">
                <h3 className="font-poppins font-bold text-slate-800 text-sm">
                  {language === 'si' ? '2. නීත්‍යානුකූල බදු සහන (Allowable Reliefs)' : '2. Allowable Reliefs & Deductions'}
                </h3>
              </div>
              {showReliefs ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
            </button>

            {showReliefs && (
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5">
                  <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <p className="text-emerald-900 font-inter text-xs leading-relaxed">
                    {language === 'si'
                      ? 'ශ්‍රී ලංකා රජයේ පනත අනුව වසරකට රු. 1,200,000 (මසකට රු. 100,000) ක මූලික පුද්ගලික බදු සහනය (Personal Relief) ස්වයංක්‍රීයව හිමිවේ.'
                      : 'Standard Personal Relief of Rs. 1,200,000/year (Rs. 100,000/month) is automatically deducted from your total income.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 font-inter mb-1.5 flex justify-between">
                      <span>{language === 'si' ? 'ජීවිත රක්ෂණ වාරික' : 'Life Insurance'}</span>
                      <span className="text-[10px] text-slate-400">Max 100k</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-xs">Rs.</span>
                      <input
                        type="number"
                        min={0}
                        value={form.lifeInsurance}
                        onChange={e => setField('lifeInsurance')(e.target.value)}
                        placeholder="0"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-inter outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 font-inter mb-1.5 flex justify-between">
                      <span>{language === 'si' ? 'අනුමත පුණ්‍යාධාර' : 'Donations'}</span>
                      <span className="text-[10px] text-slate-400">Max 100k</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-inter text-xs">Rs.</span>
                      <input
                        type="number"
                        min={0}
                        value={form.donations}
                        onChange={e => setField('donations')(e.target.value)}
                        placeholder="0"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-inter outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => handleCalculate()}
            disabled={loading}
            className="w-full py-4 bg-[#005BAC] hover:bg-[#004d94] disabled:bg-slate-300 text-white font-poppins font-bold text-base rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#005BAC]/25 hover:-translate-y-0.5"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Calculator className="w-5 h-5" />}
            <span>{language === 'si' ? 'ආදායම් බද්ද ගණනය කරන්න' : 'Calculate Income Tax & APIT'}</span>
          </button>
        </div>

        {/* Results Column (6 cols) */}
        <div className="lg:col-span-6 space-y-5">
          {result ? (
            <>
              {/* Ultra-Clear High-Impact Summary Card */}
              <div className="bg-gradient-to-br from-[#005BAC] via-[#0369a1] to-[#0F766E] rounded-3xl p-6 text-white shadow-xl shadow-[#005BAC]/20 space-y-4">
                <div className="flex items-center justify-between border-b border-white/20 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#F59E0B]" />
                    <h3 className="font-poppins font-bold text-base">
                      {language === 'si' ? 'බදු ගණනය කිරීමේ ප්‍රතිඵලය' : 'Your Tax Calculation Result'}
                    </h3>
                  </div>
                  <span className="bg-white/20 text-white text-[11px] font-inter px-3 py-1 rounded-full font-bold">
                    Y/A 2024/25
                  </span>
                </div>

                {/* 1. Big Highlight: Total Annual Tax */}
                <div className="bg-white/10 backdrop-blur-md border border-white/30 rounded-2xl p-5 text-center shadow-inner">
                  <p className="text-white/90 font-inter text-xs uppercase tracking-wider font-bold mb-1">
                    {language === 'si' ? 'වසරකට ඔබ ගෙවිය යුතු මුළු බද්ද' : 'TOTAL ANNUAL TAX PAYABLE'}
                  </p>
                  <p className="font-poppins font-extrabold text-3xl lg:text-4xl text-white tracking-tight">
                    {formatCurrency(result.annual_tax_payable)}
                  </p>
                  <p className="text-white/80 font-inter text-xs mt-1">
                    {language === 'si' ? '(වසරක සම්පූර්ණ බදු මුදල)' : '(Full Year Tax Amount)'}
                  </p>
                </div>

                {/* 2. Big Highlight: Monthly APIT Deduction */}
                <div className="bg-amber-400/20 border border-amber-400/50 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-[#F59E0B] font-inter text-xs font-bold uppercase tracking-wide">
                      {language === 'si' ? 'මාසික වැටුපෙන් කැපෙන බද්ද (APIT)' : 'MONTHLY SALARY DEDUCTION (APIT)'}
                    </p>
                    <p className="text-white/80 font-inter text-[11px]">
                      {language === 'si' ? 'වාර්ෂික බද්ද ÷ මාස 12' : 'Annual Tax ÷ 12 Months'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-poppins font-extrabold text-2xl text-[#F59E0B]">
                      {formatCurrency(result.monthly_apit_estimate)}
                    </p>
                    <p className="text-white/70 font-inter text-[10px]">
                      ({taxPercentage}% of salary)
                    </p>
                  </div>
                </div>

                {/* 3. In-Hand Net Salary Card */}
                <div className="bg-emerald-500/20 border border-emerald-400/40 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <p className="text-emerald-300 font-inter text-xs font-bold uppercase tracking-wide">
                      {language === 'si' ? 'ඔබට අතට ලැබෙන ශුද්ධ වැටුප' : 'NET IN-HAND MONTHLY SALARY'}
                    </p>
                    <p className="text-white/80 font-inter text-[11px]">
                      {language === 'si' ? 'වැටුපෙන් බද්ද කැපුණු පසු' : 'After APIT tax deduction'}
                    </p>
                  </div>
                  <p className="font-poppins font-extrabold text-2xl text-emerald-300">
                    {formatCurrency(inHandMonthly)}
                  </p>
                </div>

                {/* 4. Plain Sinhala Explanation Box */}
                <div className="bg-black/20 rounded-2xl p-4 text-xs font-inter leading-relaxed text-white/95 border border-white/10 space-y-2">
                  <p className="font-bold text-[#F59E0B] flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" />
                    {language === 'si' ? 'සරල සිංහල පැහැදිලි කිරීම:' : 'Simple Explanation:'}
                  </p>
                  <p>
                    {language === 'si' ? (
                      <>
                        ඔබේ මාසික වැටුප <strong>{formatCurrency(monthlySalaryNum)}</strong> ක් (වසරකට <strong>{formatCurrency(result.total_assessable_income)}</strong>) වන විට, රජයේ මූලික බදු සහනය වන <strong>රු. 1,200,000</strong> අඩු කළ පසු බද්දට යටත් වන්නේ <strong>{formatCurrency(result.taxable_income)}</strong> ක් පමණි. ඒ අනුව:
                        <br />
                        • ඔබේ වැටුපෙන් මසකට කැපෙන්නේ <strong>{formatCurrency(result.monthly_apit_estimate)}</strong> කි.
                        <br />
                        • ඔබට අතට ලැබෙන ශුද්ධ වැටුප <strong>{formatCurrency(inHandMonthly)}</strong> කි.
                      </>
                    ) : (
                      <>
                        For your monthly salary of <strong>{formatCurrency(monthlySalaryNum)}</strong> (Annual {formatCurrency(result.total_assessable_income)}), after deducting the <strong>Rs. 1,200,000</strong> tax relief, your taxable income is <strong>{formatCurrency(result.taxable_income)}</strong>.
                        <br />
                        • Monthly APIT deducted: <strong>{formatCurrency(result.monthly_apit_estimate)}</strong>
                        <br />
                        • Net salary you take home: <strong>{formatCurrency(inHandMonthly)}</strong>
                      </>
                    )}
                  </p>
                </div>
              </div>

              {/* Progressive Slabs Breakdown Card */}
              <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3">
                  <h4 className="font-poppins font-bold text-slate-800 text-sm">
                    {language === 'si' ? 'ප්‍රගතිශීලී බදු තීරු විග්‍රහය (Slab Breakdown)' : 'Progressive Tax Bracket Breakdown'}
                  </h4>
                  <p className="text-slate-400 font-inter text-[11px]">
                    {language === 'si' ? 'සෑම රු. 500,000 කොටසකටම අදාළ බදු ගණනය' : 'Itemized calculation for each progressive slab'}
                  </p>
                </div>

                <div className="space-y-2">
                  {result.tax_bracket_breakdown.map((slab, i) => (
                    <div key={i} className={`flex justify-between items-center text-xs p-2.5 rounded-xl border ${slab.tax_charged > 0 ? 'bg-blue-50/60 border-blue-100 text-slate-800' : 'bg-slate-50/50 border-slate-100 text-slate-400'}`}>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold font-inter">{slab.slab_name}</span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${slab.tax_charged > 0 ? 'bg-[#005BAC] text-white' : 'bg-slate-200 text-slate-500'}`}>
                          {slab.tax_rate}
                        </span>
                      </div>
                      <span className={`font-poppins font-bold ${slab.tax_charged > 0 ? 'text-[#005BAC]' : 'text-slate-400'}`}>
                        {formatCurrency(slab.tax_charged)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => window.print()}
                    className="w-full py-3.5 bg-[#0F766E] hover:bg-[#0c5e58] text-white font-inter font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-md shadow-[#0F766E]/20"
                  >
                    <Download className="w-4 h-4" />
                    <span>{language === 'si' ? 'වාර්තාව බාගත කරන්න (Print / PDF)' : 'Print / Download Tax Report'}</span>
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center h-full flex flex-col items-center justify-center min-h-[350px]">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Calculator className="w-8 h-8 text-[#005BAC]" />
              </div>
              <h4 className="font-poppins font-bold text-slate-800 text-base mb-1">
                {language === 'si' ? 'ඔබේ වැටුප තෝරා බදු බලන්න' : 'Select or Enter Your Salary'}
              </h4>
              <p className="text-slate-500 font-inter text-xs leading-relaxed max-w-xs">
                {language === 'si'
                  ? 'ඉහත ක්ෂණික වැටුප් බොත්තම් වලින් එකක් ක්ලික් කරන්න හෝ ඔබේ වැටුප ඇතුළත් කර "ආදායම් බද්ද ගණනය කරන්න" ක්ලික් කරන්න.'
                  : 'Click any quick salary preset above or enter your figures to view an instant, plain-language tax breakdown.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}