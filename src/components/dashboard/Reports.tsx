import { useState } from 'react';
import { FileText, Download, Trash2, Calendar, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';

interface Report {
  id: number;
  title: string;
  type: 'tax-calculation' | 'relief-analysis' | 'annual-summary';
  date: string;
  year: string;
  amount: string;
  status: 'complete' | 'draft';
}

const initialReports: Report[] = [
  { id: 1, title: 'Annual Tax Calculation 2024/25', type: 'annual-summary', date: 'Jun 15, 2025', year: '2024/25', amount: 'Rs. 582,000', status: 'complete' },
  { id: 2, title: 'Monthly APIT Estimate – June', type: 'tax-calculation', date: 'Jun 1, 2025', year: '2024/25', amount: 'Rs. 48,500', status: 'complete' },
  { id: 3, title: 'Tax Relief Analysis Report', type: 'relief-analysis', date: 'May 20, 2025', year: '2024/25', amount: 'Rs. 53,000', status: 'complete' },
  { id: 4, title: 'Q1 Income Summary 2025', type: 'tax-calculation', date: 'Apr 5, 2025', year: '2024/25', amount: 'Rs. 450,000', status: 'complete' },
  { id: 5, title: 'Annual Tax Calculation 2023/24', type: 'annual-summary', date: 'Nov 10, 2024', year: '2023/24', amount: 'Rs. 510,000', status: 'complete' },
  { id: 6, title: 'Draft – Mid-Year Estimate', type: 'tax-calculation', date: 'Jun 28, 2025', year: '2024/25', amount: '—', status: 'draft' },
];

const typeLabels: Record<Report['type'], string> = {
  'annual-summary': 'Annual Summary',
  'tax-calculation': 'Tax Calculation',
  'relief-analysis': 'Relief Analysis',
};

const typeColors: Record<Report['type'], string> = {
  'annual-summary': 'bg-blue-100 text-blue-700',
  'tax-calculation': 'bg-teal-100 text-teal-700',
  'relief-analysis': 'bg-amber-100 text-amber-700',
};

export default function Reports() {
  const [reports, setReports] = useState<Report[]>(initialReports);
  const [deleted, setDeleted] = useState<number | null>(null);

  function handleDelete(id: number) {
    setDeleted(id);
    setTimeout(() => {
      setReports(r => r.filter(x => x.id !== id));
      setDeleted(null);
    }, 400);
  }

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#005BAC]/10 rounded-xl flex items-center justify-center">
            <FileText className="w-5 h-5 text-[#005BAC]" />
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-xl">Reports</h2>
            <p className="font-inter text-xs text-slate-500">{reports.length} reports available</p>
          </div>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1.5 bg-green-50 border border-green-100 text-green-700 font-inter text-xs rounded-xl font-medium">
            {reports.filter(r => r.status === 'complete').length} Complete
          </span>
          <span className="px-3 py-1.5 bg-amber-50 border border-amber-100 text-amber-700 font-inter text-xs rounded-xl font-medium">
            {reports.filter(r => r.status === 'draft').length} Draft
          </span>
        </div>
      </div>

      {/* Reports list */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="grid grid-cols-12 gap-4 text-xs font-semibold text-slate-500 font-inter uppercase tracking-wide">
            <div className="col-span-5">Report</div>
            <div className="col-span-2 hidden sm:block">Type</div>
            <div className="col-span-2 hidden md:block">Date</div>
            <div className="col-span-2">Amount</div>
            <div className="col-span-1 text-right">Actions</div>
          </div>
        </div>

        <div className="divide-y divide-slate-50">
          {reports.map(r => (
            <div
              key={r.id}
              className={`px-6 py-4 grid grid-cols-12 gap-4 items-center hover:bg-slate-50/50 transition-all duration-200 ${deleted === r.id ? 'opacity-0 scale-95' : 'opacity-100'}`}
            >
              {/* Title */}
              <div className="col-span-5 flex items-start gap-3 min-w-0">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${r.status === 'complete' ? 'bg-[#005BAC]/10' : 'bg-amber-50'}`}>
                  {r.status === 'complete'
                    ? <CheckCircle className="w-4 h-4 text-[#005BAC]" />
                    : <AlertCircle className="w-4 h-4 text-amber-500" />
                  }
                </div>
                <div className="min-w-0">
                  <p className="font-inter font-semibold text-slate-800 text-sm truncate">{r.title}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    <span className="text-slate-400 font-inter text-xs">Y/A {r.year}</span>
                  </div>
                </div>
              </div>

              {/* Type */}
              <div className="col-span-2 hidden sm:block">
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium font-inter ${typeColors[r.type]}`}>
                  {typeLabels[r.type]}
                </span>
              </div>

              {/* Date */}
              <div className="col-span-2 hidden md:block">
                <span className="text-slate-500 font-inter text-xs">{r.date}</span>
              </div>

              {/* Amount */}
              <div className="col-span-2">
                <span className={`font-poppins font-semibold text-sm ${r.status === 'complete' ? 'text-[#005BAC]' : 'text-slate-400'}`}>
                  {r.amount}
                </span>
              </div>

              {/* Actions */}
              <div className="col-span-1 flex items-center justify-end gap-2">
                {r.status === 'complete' && (
                  <>
                    <button
                      title="Download PDF"
                      className="w-7 h-7 rounded-lg hover:bg-[#005BAC]/10 flex items-center justify-center text-slate-400 hover:text-[#005BAC] transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      title="Download Excel"
                      className="w-7 h-7 rounded-lg hover:bg-green-50 flex items-center justify-center text-slate-400 hover:text-green-600 transition-colors"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                <button
                  onClick={() => handleDelete(r.id)}
                  title="Delete"
                  className="w-7 h-7 rounded-lg hover:bg-red-50 flex items-center justify-center text-slate-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {reports.length === 0 && (
            <div className="px-6 py-16 text-center">
              <FileText className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="font-poppins font-semibold text-slate-400">No reports yet</p>
              <p className="text-slate-400 font-inter text-sm mt-1">Use the Tax Calculator to generate your first report.</p>
            </div>
          )}
        </div>
      </div>

      {/* Bulk download */}
      {reports.filter(r => r.status === 'complete').length > 0 && (
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-[#005BAC] text-white font-inter font-medium text-sm rounded-xl hover:bg-[#004d94] transition-colors shadow-sm">
            <Download className="w-4 h-4" />
            Download All PDFs
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white font-inter font-medium text-sm rounded-xl hover:bg-green-700 transition-colors shadow-sm">
            <TrendingUp className="w-4 h-4" />
            Export to Excel
          </button>
        </div>
      )}
    </div>
  );
}
