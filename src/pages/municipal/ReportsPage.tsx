import { useCallback, useEffect, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { municipalApi, publicApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessCategory } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  formatCurrency,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui';

interface ReportData {
  summary: {
    total_ideas: number;
    total_plans: number;
    submitted_plans: number;
    guidance_provided: number;
    revision_requested: number;
    total_training_registrations: number;
    attended_participants: number;
  };
  plans: Array<{
    id: number;
    title: string;
    business_name: string;
    category: string;
    entrepreneur: string;
    barangay: string;
    estimated_capital: number;
    status: string;
    current_version: number;
    submitted_at: string | null;
  }>;
}

export function ReportsPage() {
  const { settings } = useAuth();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<'csv' | 'pdf' | null>(null);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [barangay, setBarangay] = useState('');

  const buildParams = useCallback(() => {
    const params: Record<string, string> = {};
    if (from) params.from = from;
    if (to) params.to = to;
    if (categoryId) params.category_id = categoryId;
    if (barangay) params.barangay = barangay;
    return params;
  }, [from, to, categoryId, barangay]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await municipalApi.reportSummary(buildParams());
      setReport(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [buildParams, showToast]);

  useEffect(() => {
    publicApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleExport = async (format: 'csv' | 'pdf') => {
    setExporting(format);
    try {
      await municipalApi.exportReport(format, buildParams());
      showToast(`${format.toUpperCase()} report downloaded.`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Downloadable Summaries"
        subtitle="Filter live entrepreneurship records by date, category, or Tagoloan barangay and export CSV or PDF reports."
        actions={
          <>
            <button type="button" disabled={exporting !== null} onClick={() => handleExport('csv')} className={btnSecondary}>
              <FileSpreadsheet className="h-4 w-4" />
              {exporting === 'csv' ? 'Exporting...' : 'Export CSV'}
            </button>
            <button type="button" disabled={exporting !== null} onClick={() => handleExport('pdf')} className={btnPrimary}>
              <Download className="h-4 w-4" />
              {exporting === 'pdf' ? 'Exporting...' : 'Export PDF'}
            </button>
          </>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">From Date</label>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">To Date</label>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Category</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Barangay</label>
          <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className={inputClass}>
            <option value="">All Barangays</option>
            {settings.barangays.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !report ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Ideas" value={report.summary.total_ideas} icon={<FileText className="h-5 w-5" />} />
            <StatCard
              label="Business Plans"
              value={report.summary.total_plans}
              hint={`${report.summary.submitted_plans} submitted for guidance`}
            />
            <StatCard
              label="Guidance Provided"
              value={report.summary.guidance_provided}
              hint={`${report.summary.revision_requested} revision requested`}
            />
            <StatCard
              label="Training Attended"
              value={report.summary.attended_participants}
              hint={`of ${report.summary.total_training_registrations} enrolled`}
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Plan Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Entrepreneur</th>
                  <th className="px-4 py-3">Barangay</th>
                  <th className="px-4 py-3 text-right">Est. Capital</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.plans.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No plans match the selected filters.
                    </td>
                  </tr>
                ) : (
                  report.plans.map((row) => (
                    <tr key={row.id}>
                      <td className="px-4 py-3 font-medium text-slate-900">{row.title}</td>
                      <td className="px-4 py-3 text-slate-600">{row.category}</td>
                      <td className="px-4 py-3 text-slate-700">{row.entrepreneur}</td>
                      <td className="px-4 py-3 text-slate-600">{row.barangay}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(row.estimated_capital)}</td>
                      <td className="px-4 py-3">
                        <StatusBadge status={row.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
