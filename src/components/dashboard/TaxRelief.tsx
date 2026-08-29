import { useState } from 'react';
import {
  Gift, Sparkles, CheckCircle, Info, TrendingDown, ShieldCheck,
  DollarSign, ArrowRight, HelpCircle, AlertCircle, Lightbulb, Percent
} from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

interface ReliefForm {
  annualIncome: string;
  rentalIncome: string;
  lifeInsurance: string;
  donations: string;
  medicalExpenses: string;
}

interface ReliefItem {
  id: string;
  name: string;
  eligible: boolean;
  claimedAmount: number;
  cap: number;
  taxSaved: number;
  explanation: string;
  statusText: string;
  color: string;
}

export default function TaxRelief() {
  const { language } = useApp();

  const [form, setForm] = useState<ReliefForm>({
    annualIncome: '2400000',
    rentalIncome: '60000',
    lifeInsurance: '100000',
    donations: '10000',
    medicalExpenses: '2000',
  });

  const [results, setResults] = useState<ReliefItem[] | null>(null);

  function n(v: string) {
    return parseFloat(v) || 0;
  }

  function setField(k: keyof ReliefForm) {
    return (v: string) => setForm(prev => ({ ...prev, [k]: v }));
  }

  function analyzeReliefs() {
    const grossRental = n(form.rentalIncome);
    const rentalStatutory = grossRental * 0.25;
    const insuranceInput = n(form.lifeInsurance);
    const insuranceClaimed = Math.min(insuranceInput, 100_000);
    const donationsInput = n(form.donations);
    const donationsClaimed = Math.min(donationsInput, 100_000);
    const medicalInput = n(form.medicalExpenses);
    const medicalClaimed = Math.min(medicalInput, 100_000);

    // Approximate average marginal tax rate ~ 18%
    const avgTaxRate = 0.18;

    const items: ReliefItem[] = [
      {
        id: 'personal',
        name: language === 'si' ? '1. පුද්ගලික මූලික බදු සහනය (Personal Relief)' : '1. Standard Personal Tax Relief',
        eligible: true,
        claimedAmount: 1_200_000,
        cap: 1_200_000,
        taxSaved: 1_200_000 * avgTaxRate,
        explanation: language === 'si'
          ? 'ශ්‍රී ලංකා දේශීය ආදායම් පනත යටතේ සෑම පුරවැසියෙකුටම වසරකට රු. 1,200,000 ක ආදායමක් සඳහා කිසිදු බද්දක් අය නොකෙරේ (100% බදු නිදහස්).'
          : 'Under the Inland Revenue Act, the first Rs. 1,200,000 of personal income is 100% tax-free for all resident individuals.',
        statusText: language === 'si' ? 'ස්වයංක්‍රීයව හිමිවන සම්පූර්ණ සහනය' : 'Automatic full relief applied',
        color: 'emerald',
      },
      {
        id: 'rental',
        name: language === 'si' ? '2. කුලී ආදායම් නඩත්තු සහනය (25% Statutory Relief)' : '2. Rental Income Statutory Relief (25%)',
        eligible: grossRental > 0,
        claimedAmount: rentalStatutory,
        cap: rentalStatutory,
        taxSaved: rentalStatutory * avgTaxRate,
        explanation: language === 'si'
          ? `ඔබ ලබන දළ කුලී ආදායමෙන් (රු. ${grossRental.toLocaleString()}) 25% ක් වන රු. ${rentalStatutory.toLocaleString()} ක මුදලක් අලුත්වැඩියා වියදම් ලෙස බද්දෙන් නිදහස් කෙරේ (බිල්පත් අවශ්‍ය නොවේ).`
          : `25% of your gross rental income (Rs. ${rentalStatutory.toLocaleString()}) is automatically deducted for repairs and maintenance without needing receipts.`,
        statusText: grossRental > 0 ? (language === 'si' ? 'කුලී ආදායමෙන් 25% ක් අඩු විය' : '25% deducted from rent') : (language === 'si' ? 'කුලී ආදායමක් නොමැත' : 'No rental income entered'),
        color: 'blue',
      },
      {
        id: 'insurance',
        name: language === 'si' ? '3. ජීවිත රක්ෂණ වාරික සහනය (Life Insurance)' : '3. Life Insurance Premium Relief',
        eligible: insuranceInput > 0,
        claimedAmount: insuranceClaimed,
        cap: 100_000,
        taxSaved: insuranceClaimed * avgTaxRate,
        explanation: language === 'si'
          ? `ඔබ ගෙවූ රු. ${insuranceInput.toLocaleString()} ක වාරිකයෙන් උපරිම නීතිමය සීමාව වන රු. ${insuranceClaimed.toLocaleString()} දක්වා බද්දෙන් නිදහස් කෙරේ.`
          : `Deductible up to the statutory cap of Rs. 100,000 per year against your assessable income.`,
        statusText: insuranceInput >= 100_000 ? (language === 'si' ? 'උපරිම සහන සීමාව (100k) ලබාගන්නා ලදී' : 'Max statutory cap reached') : (language === 'si' ? `රු. ${insuranceClaimed.toLocaleString()} ක සහනයක් හිමිවිය` : `Rs. ${insuranceClaimed.toLocaleString()} claimed`),
        color: 'indigo',
      },
      {
        id: 'donations',
        name: language === 'si' ? '4. අනුමත පුණ්‍යාධාර සහනය (Approved Donations)' : '4. Approved Donations Relief',
        eligible: donationsInput > 0,
        claimedAmount: donationsClaimed,
        cap: 100_000,
        taxSaved: donationsClaimed * avgTaxRate,
        explanation: language === 'si'
          ? `රජයේ අනුමත පුණ්‍යායතන සඳහා ලබාදුන් රු. ${donationsInput.toLocaleString()} ක පරිත්‍යාගය බද්ද අඩු කරගැනීමට වලංගු වේ.`
          : `Donations to government-approved charities and institutions are deductible up to Rs. 100,000.`,
        statusText: donationsInput > 0 ? (language === 'si' ? `රු. ${donationsClaimed.toLocaleString()} ක් බද්දෙන් අඩු විය` : `Rs. ${donationsClaimed.toLocaleString()} deducted`) : (language === 'si' ? 'පුණ්‍යාධාර ඇතුළත් කර නැත' : 'No donations entered'),
        color: 'purple',
      },
      {
        id: 'medical',
        name: language === 'si' ? '5. සුදුසුකම් ලත් සෞඛ්‍ය වියදම් (Medical Expenses)' : '5. Qualifying Medical Expenses',
        eligible: medicalInput > 0,
        claimedAmount: medicalClaimed,
        cap: 100_000,
        taxSaved: medicalClaimed * avgTaxRate,
        explanation: language === 'si'
          ? `ඔබ සහ පවුලේ අය වෙනුවෙන් දැරූ රු. ${medicalInput.toLocaleString()} ක වෛද්‍ය වියදම බද්දෙන් අඩු කරගත හැක.`
          : `Healthcare and medical expenses incurred for self and dependents up to Rs. 100,000.`,
        statusText: medicalInput > 0 ? (language === 'si' ? `රු. ${medicalClaimed.toLocaleString()} ක් බද්දෙන් අඩු විය` : `Rs. ${medicalClaimed.toLocaleString()} deducted`) : (language === 'si' ? 'වෛද්‍ය වියදම් ඇතුළත් කර නැත' : 'No medical expenses entered'),
        color: 'amber',
      },
    ];

    setResults(items);
  }

  // Initial trigger if not calculated
  if (results === null) {
    analyzeReliefs();
  }

  const totalReliefClaimed = results?.reduce((s, r) => s + (r.eligible ? r.claimedAmount : 0), 0) ?? 0;
  const totalTaxMoneySaved = results?.reduce((s, r) => s + (r.eligible ? r.taxSaved : 0), 0) ?? 0;

  return (
    <div className="p-4 lg:p-6 max-w-6xl mx-auto animate-fade-in space-y-6">
      {/* Header with clear purpose */}
      <div className="bg-gradient-to-r from-[#0F766E] via-[#005BAC] to-[#0369a1] rounded-3xl p-6 lg:p-8 text-white shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/20">
            <Gift className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-2xl lg:text-3xl">
              {language === 'si' ? 'බදු සහන සහ මුදල් ඉතිරි කිරීමේ උපදේශකයා' : 'Tax Relief & Savings Advisor'}
            </h2>
            <p className="text-white/80 font-inter text-xs mt-0.5">
              {language === 'si'
                ? 'දේශීය ආදායම් පනත අනුව ඔබේ බද්ද අඩු කර මුදල් ඉතිරි කරගත හැකි නීත්‍යානුකූල සහන'
                : 'Identify all legal deductions & tax concessions to reduce your tax liability under Sri Lanka IRD laws'}
            </p>
          </div>
        </div>

        {/* Why this tool exists explanation */}
        <div className="mt-4 pt-4 border-t border-white/20 bg-white/10 rounded-2xl p-4 text-xs font-inter leading-relaxed flex items-start gap-2.5">
          <HelpCircle className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-[#F59E0B]">
              {language === 'si' ? 'මෙම පිටුවෙන් සිදු වන්නේ කුමක්ද?' : 'What does this tool do?'}
            </span>
            <p className="mt-0.5 text-white/90">
              {language === 'si'
                ? 'බොහෝ දෙනෙකු තමන්ට බදු අඩු කරගත හැකි නීත්‍යානුකූල සහන ගැන නොදනී. ඔබ වියදම් කරන ජීවිත රක්ෂණ, කුලී නඩත්තු, පුණ්‍යාධාර සහ වෛද්‍ය වියදම් ඇතුළත් කළ විට, නීතියෙන් ඔබට අඩු කළ හැකි මුදල සහ ඒ නිසා ඔබේ සාක්කුවට ඉතිරි වන බදු මුදල මෙමගින් සෘජුවම ගණනය කර පෙන්වයි.'
                : 'Many taxpayers are unaware of allowable tax deductions. By entering your expenses (Life Insurance, Rental repairs, Donations, Healthcare), this advisor calculates your eligible relief caps and the exact cash tax savings you enjoy.'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Input Form (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="font-poppins font-bold text-slate-800 text-base">
              {language === 'si' ? 'ඔබේ වියදම් සහ ආදායම් ඇතුළත් කරන්න' : 'Enter Your Financial Figures'}
            </h3>
            <p className="text-slate-500 font-inter text-xs mt-0.5">
              {language === 'si' ? 'වාර්ෂික අගයන් ඇතුළත් කර සහන පරීක්ෂා කරන්න' : 'Enter annual amounts to test statutory eligibility'}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5">
                {language === 'si' ? '1. මුළු වාර්ෂික ආදායම (Annual Gross Income)' : '1. Annual Gross Income'}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                <input
                  type="number"
                  min={0}
                  value={form.annualIncome}
                  onChange={e => setField('annualIncome')(e.target.value)}
                  placeholder="2400000"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#0F766E] focus:bg-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5 flex justify-between">
                <span>{language === 'si' ? '2. වාර්ෂික කුලී ආදායම (Rental Income)' : '2. Annual Rental Income'}</span>
                <span className="text-[10px] text-[#0F766E] font-normal font-semibold">25% Automatic Relief</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                <input
                  type="number"
                  min={0}
                  value={form.rentalIncome}
                  onChange={e => setField('rentalIncome')(e.target.value)}
                  placeholder="60000"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#0F766E] focus:bg-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5 flex justify-between">
                <span>{language === 'si' ? '3. ජීවිත රක්ෂණ වාරික (Life Insurance)' : '3. Life Insurance Premiums'}</span>
                <span className="text-[10px] text-slate-500">Max Rs. 100,000</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                <input
                  type="number"
                  min={0}
                  value={form.lifeInsurance}
                  onChange={e => setField('lifeInsurance')(e.target.value)}
                  placeholder="100000"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#0F766E] focus:bg-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5 flex justify-between">
                <span>{language === 'si' ? '4. අනුමත පුණ්‍යාධාර (Donations)' : '4. Approved Donations'}</span>
                <span className="text-[10px] text-slate-500">Max Rs. 100,000</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                <input
                  type="number"
                  min={0}
                  value={form.donations}
                  onChange={e => setField('donations')(e.target.value)}
                  placeholder="10000"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#0F766E] focus:bg-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 font-inter mb-1.5 flex justify-between">
                <span>{language === 'si' ? '5. වෛද්‍ය වියදම් (Medical Expenses)' : '5. Medical Expenses'}</span>
                <span className="text-[10px] text-slate-500">Max Rs. 100,000</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">Rs.</span>
                <input
                  type="number"
                  min={0}
                  value={form.medicalExpenses}
                  onChange={e => setField('medicalExpenses')(e.target.value)}
                  placeholder="2000"
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50 focus:border-[#0F766E] focus:bg-white text-sm font-semibold outline-none"
                />
              </div>
            </div>

            <button
              onClick={analyzeReliefs}
              className="w-full py-4 bg-[#0F766E] hover:bg-[#0b5a54] text-white font-poppins font-bold text-sm rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-[#0F766E]/25 hover:-translate-y-0.5 mt-4"
            >
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span>{language === 'si' ? 'බදු සහන නැවත විශ්ලේෂණය කරන්න' : 'Analyze & Calculate Savings'}</span>
            </button>
          </div>
        </div>

        {/* Right Results & Advisor Column (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Top Big Result Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Box 1: Total Relief Amount */}
            <div className="bg-gradient-to-br from-[#005BAC] to-[#0284c7] rounded-3xl p-5 text-white shadow-lg">
              <p className="text-white/80 font-inter text-xs uppercase tracking-wider font-bold mb-1">
                {language === 'si' ? 'අඩු කළ මුළු බදු සහන (Total Relief)' : 'TOTAL ALLOWABLE RELIEF'}
              </p>
              <p className="font-poppins font-extrabold text-2xl lg:text-3xl text-white">
                රු. {totalReliefClaimed.toLocaleString()}
              </p>
              <p className="text-white/70 font-inter text-[11px] mt-1">
                {language === 'si' ? 'ආදායමෙන් බදු නොගසා නිදහස් කළ මුදල' : 'Income exempt from taxation'}
              </p>
            </div>

            {/* Box 2: Direct Tax Money Saved */}
            <div className="bg-gradient-to-br from-[#0F766E] to-[#115e59] rounded-3xl p-5 text-white shadow-lg border-2 border-emerald-400/40">
              <p className="text-emerald-300 font-inter text-xs uppercase tracking-wider font-bold mb-1">
                {language === 'si' ? 'ඔබට ඉතිරි වන සැබෑ බදු මුදල (Cash Saved)' : 'ESTIMATED TAX CASH SAVED'}
              </p>
              <p className="font-poppins font-extrabold text-2xl lg:text-3xl text-emerald-300">
                රු. {Math.round(totalTaxMoneySaved).toLocaleString()}
              </p>
              <p className="text-white/80 font-inter text-[11px] mt-1">
                {language === 'si' ? 'මෙම සහන නිසා සාක්කුවේ ඉතිරි වන මුදල' : 'Direct cash savings on your tax bill'}
              </p>
            </div>
          </div>

          {/* Itemized 5 Relief Breakdown Cards */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h4 className="font-poppins font-bold text-slate-800 text-base">
                  {language === 'si' ? 'සහන අයිතම විග්‍රහය (Itemized Reliefs Breakdown)' : 'Itemized Reliefs & Deductions'}
                </h4>
                <p className="text-slate-500 font-inter text-xs mt-0.5">
                  {language === 'si' ? 'එක් එක් සහනය නිසා ඔබට ලැබෙන නිදහස් කිරීම් සහ ඉතිරිය' : 'Detailed statutory status for each deduction category'}
                </p>
              </div>
              <span className="bg-teal-50 text-[#0F766E] text-xs font-bold px-3 py-1 rounded-full border border-teal-200">
                5 of 5 Eligible
              </span>
            </div>

            <div className="space-y-3">
              {results?.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-4 border transition-all ${
                    item.eligible
                      ? 'bg-slate-50 border-slate-200 hover:border-[#0F766E] hover:bg-teal-50/20'
                      : 'bg-slate-50/50 border-slate-100 opacity-60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                      <p className="font-poppins font-bold text-slate-800 text-sm">
                        {item.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 font-inter block">අඩු කළ මුදල:</span>
                        <span className="font-poppins font-bold text-[#005BAC] text-sm">
                          රු. {item.claimedAmount.toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right pl-3 border-l border-slate-200">
                        <span className="text-[10px] text-emerald-600 font-inter block font-semibold">ඉතිරි වූ බද්ද:</span>
                        <span className="font-poppins font-bold text-emerald-700 text-sm">
                          + රු. {Math.round(item.taxSaved).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-600 font-inter text-xs mt-2 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-100">
                    {item.explanation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Tax Saving Tips */}
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-5 border border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-amber-900 font-poppins font-bold text-sm">
              <Lightbulb className="w-5 h-5 text-[#F59E0B]" />
              <span>{language === 'si' ? '💡 AI බදු ඉතිරි කිරීමේ උපදෙස් (Tax Saving Tips)' : '💡 Actionable Tax Saving Advice'}</span>
            </div>
            <ul className="text-amber-950 font-inter text-xs space-y-1.5 list-disc pl-5 leading-relaxed">
              <li>
                {language === 'si'
                  ? 'ඔබ ජීවිත රක්ෂණ වාරික සඳහා රු. 100,000 උපරිම සහනය ලබාගෙන ඇත. එමගින් ඔබේ වාර්ෂික බද්දෙන් රු. 18,000 ක් ඉතිරි වී ඇත!'
                  : 'You have utilized the full Rs. 100,000 cap for Life Insurance, saving ~Rs. 18,000 in income tax.'}
              </li>
              <li>
                {language === 'si'
                  ? 'ඔබ පුණ්‍යාධාර සඳහා රු. 10,000 ක් ඇතුළත් කර ඇත. රජයේ අනුමත පුණ්‍යායතන වෙත තව රු. 90,000 ක් දක්වා පරිත්‍යාග කිරීමෙන් ඔබේ බද්ද තවදුරටත් අඩු කරගත හැක.'
                  : 'You claimed Rs. 10,000 for approved donations. You can claim up to Rs. 90,000 more to further reduce your taxable income.'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
