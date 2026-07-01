import { useState } from 'react';
import { BookOpen, Search, ChevronRight, Tag, Clock, TrendingUp, HelpCircle, Users, Globe, FileText } from 'lucide-react';

type Category = 'all' | 'income-tax' | 'apit' | 'relief' | 'resident' | 'non-resident' | 'faq';

interface Article {
  id: number;
  title: string;
  excerpt: string;
  category: Exclude<Category, 'all'>;
  readTime: string;
  updated: string;
  content: string;
}

const categories: { id: Category; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'all', label: 'All Topics', icon: BookOpen },
  { id: 'income-tax', label: 'Personal Income Tax', icon: TrendingUp },
  { id: 'apit', label: 'APIT', icon: FileText },
  { id: 'relief', label: 'Tax Relief', icon: Tag },
  { id: 'resident', label: 'Resident Taxpayer', icon: Users },
  { id: 'non-resident', label: 'Non-Resident', icon: Globe },
  { id: 'faq', label: 'FAQs', icon: HelpCircle },
];

const articles: Article[] = [
  {
    id: 1, category: 'income-tax',
    title: 'Understanding Personal Income Tax in Sri Lanka',
    excerpt: 'A comprehensive guide to how personal income tax works for salaried employees, freelancers, and business owners.',
    readTime: '5 min', updated: 'Jun 2025',
    content: 'Personal income tax in Sri Lanka is levied under the Inland Revenue Act No. 24 of 2017. For the assessment year 2024/2025, the tax-free threshold is Rs. 3,600,000 per annum (Rs. 300,000 per month).',
  },
  {
    id: 2, category: 'apit',
    title: 'What is APIT and How Does It Work?',
    excerpt: 'Advance Personal Income Tax (APIT) is deducted at source by employers. Learn how to check if your employer is deducting the correct amount.',
    readTime: '4 min', updated: 'May 2025',
    content: 'APIT is a withholding tax deducted by employers from employee salaries. It is credited against the final tax liability when filing the annual return. Rates range from 6% to 36% based on income slabs.',
  },
  {
    id: 3, category: 'relief',
    title: 'Complete Guide to Tax Reliefs 2024/25',
    excerpt: 'All available tax reliefs under the Inland Revenue Act including personal relief, insurance, education, and donations.',
    readTime: '7 min', updated: 'Apr 2025',
    content: 'Tax reliefs reduce your assessable income. The key reliefs include: Personal Relief (Rs. 3,600,000), Life Insurance (up to Rs. 100,000), Rent (up to Rs. 180,000), Education (up to Rs. 75,000), and Donations (up to 1/3 of income).',
  },
  {
    id: 4, category: 'resident',
    title: 'Tax Obligations for Resident Taxpayers',
    excerpt: 'Understanding residency status for tax purposes and the obligations that apply to Sri Lankan residents.',
    readTime: '6 min', updated: 'Mar 2025',
    content: 'A person is considered a resident for tax purposes if they are physically present in Sri Lanka for 183 days or more in a tax year, or if they maintain a permanent place of abode in Sri Lanka.',
  },
  {
    id: 5, category: 'non-resident',
    title: 'Tax Rules for Non-Resident Individuals',
    excerpt: 'Special provisions for non-residents earning income from Sri Lankan sources.',
    readTime: '5 min', updated: 'Feb 2025',
    content: 'Non-residents are taxed only on income sourced in Sri Lanka. A flat rate of 14% applies to most non-resident income. Tax treaties may reduce withholding rates for citizens of treaty countries.',
  },
  {
    id: 6, category: 'faq',
    title: 'Top 10 Tax Questions Answered',
    excerpt: 'The most frequently asked questions about Sri Lankan income tax, answered in simple language.',
    readTime: '8 min', updated: 'Jun 2025',
    content: 'Q: Do I need to file a return if APIT is deducted? A: If you have no other income and APIT covers all liability, filing is optional. However, to claim refunds, you must file.\n\nQ: What is the TIN? A: The Taxpayer Identification Number is your unique identifier with the IRD.',
  },
  {
    id: 7, category: 'income-tax',
    title: 'Income Tax Slabs 2024/2025',
    excerpt: 'Detailed breakdown of all income tax brackets and applicable rates for the current assessment year.',
    readTime: '3 min', updated: 'Apr 2025',
    content: 'Tax slabs 2024/25: 0 – 3.6M (exempt), 3.6M – 4.1M @ 6%, 4.1M – 4.6M @ 12%, 4.6M – 5.1M @ 18%, 5.1M – 5.6M @ 24%, 5.6M – 6.1M @ 30%, above 6.6M @ 36%.',
  },
  {
    id: 8, category: 'faq',
    title: 'How to File Your Tax Return Online',
    excerpt: 'Step-by-step guide to filing your income tax return through the IRD eServices portal.',
    readTime: '6 min', updated: 'May 2025',
    content: 'Step 1: Log in to ird.gov.lk with your TIN. Step 2: Select "File Income Tax Return". Step 3: Select assessment year. Step 4: Enter income details. Step 5: Review and submit.',
  },
];

export default function KnowledgeBase() {
  const [activeCategory, setActiveCategory] = useState<Category>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Article | null>(null);

  const filtered = articles.filter(a => {
    const matchCat = activeCategory === 'all' || a.category === activeCategory;
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || a.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (selected) {
    return (
      <div className="p-4 lg:p-6 max-w-3xl mx-auto animate-fade-in">
        <button onClick={() => setSelected(null)} className="flex items-center gap-2 text-slate-500 hover:text-slate-700 text-sm font-inter mb-6 transition-colors">
          <ChevronRight className="w-4 h-4 rotate-180" />
          Back to Knowledge Base
        </button>
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-br from-[#005BAC]/5 to-[#0F766E]/5 px-8 py-8 border-b border-slate-100">
            <div className="flex items-center gap-2 mb-4">
              <span className="px-2.5 py-1 bg-[#005BAC]/10 text-[#005BAC] rounded-full text-xs font-medium font-inter capitalize">
                {selected.category.replace('-', ' ')}
              </span>
              <div className="flex items-center gap-1 text-slate-400 text-xs font-inter">
                <Clock className="w-3 h-3" />
                {selected.readTime} read
              </div>
            </div>
            <h1 className="font-poppins font-bold text-slate-800 text-2xl mb-2">{selected.title}</h1>
            <p className="text-slate-500 font-inter text-sm">Last updated: {selected.updated}</p>
          </div>
          <div className="px-8 py-6">
            <p className="font-inter text-slate-600 leading-relaxed text-sm mb-4">{selected.excerpt}</p>
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
              <p className="font-inter text-slate-700 leading-relaxed text-sm whitespace-pre-line">{selected.content}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-6 animate-fade-in">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-xl">Tax Knowledge Base</h2>
            <p className="font-inter text-xs text-slate-500">Plain language guides on Sri Lankan tax law</p>
          </div>
        </div>
        <div className="sm:ml-auto relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-inter text-slate-700 focus:outline-none focus:border-[#005BAC] focus:bg-white transition-colors"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto scrollbar-thin pb-2 mb-6">
        {categories.map(cat => {
          const Icon = cat.icon;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-inter font-medium whitespace-nowrap transition-all ${
                active ? 'bg-[#005BAC] text-white shadow-md shadow-[#005BAC]/20' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-slate-400'}`} />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Articles grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(article => (
          <button
            key={article.id}
            onClick={() => setSelected(article)}
            className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-[#005BAC]/30 hover:shadow-md transition-all duration-200 text-left overflow-hidden card-hover"
          >
            <div className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-2 py-0.5 bg-[#005BAC]/8 text-[#005BAC] rounded-full text-[10px] font-medium font-inter capitalize">
                  {article.category.replace('-', ' ')}
                </span>
                <div className="flex items-center gap-1 text-slate-400 text-[10px] font-inter">
                  <Clock className="w-3 h-3" />
                  {article.readTime}
                </div>
              </div>
              <h3 className="font-poppins font-semibold text-slate-800 text-sm leading-tight mb-2">{article.title}</h3>
              <p className="text-slate-500 font-inter text-xs leading-relaxed line-clamp-2">{article.excerpt}</p>
            </div>
            <div className="px-5 py-3 border-t border-slate-50 flex items-center justify-between">
              <span className="text-slate-400 font-inter text-xs">{article.updated}</span>
              <div className="flex items-center gap-1 text-[#005BAC] text-xs font-inter font-medium">
                Read <ChevronRight className="w-3 h-3" />
              </div>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-16">
            <Search className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="font-poppins font-semibold text-slate-400">No articles found</p>
            <p className="text-slate-400 font-inter text-sm mt-1">Try a different search term or category</p>
          </div>
        )}
      </div>
    </div>
  );
}
