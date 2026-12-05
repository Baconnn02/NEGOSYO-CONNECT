import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardCheck, Eye, Search } from 'lucide-react';
import { municipalApi, publicApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessCategory, BusinessPlan } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  EmptyState,
  formatDate,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function ReviewQueuePage() {
  const { settings } = useAuth();
  const { showToast } = useToast();
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [barangay, setBarangay] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (categoryId) params.category_id = categoryId;
      if (barangay) params.barangay = barangay;
      const res = await municipalApi.reviews(params);
      setPlans(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, status, categoryId, barangay, showToast]);

  useEffect(() => {
    publicApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Plan Review Queue"
        subtitle="Review submitted business plan drafts and provide constructive advisory guidance."
      />

      <AdvisoryBanner title="Advisory Guidance Workflow" message={settings.municipal_disclaimer} variant="info" />

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search plan or entrepreneur..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
          <option value="">All Review Statuses</option>
          <option value="submitted_for_guidance">Submitted for Guidance</option>
          <option value="under_review">Under Review</option>
          <option value="revision_requested">Revision Requested</option>
          <option value="guidance_provided">Guidance Provided</option>
          <option value="closed">Closed</option>
        </select>
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className={inputClass}>
          <option value="">All Barangays</option>
          {settings.barangays.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : plans.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No submitted plans match these filters"
          description="Plans submitted by entrepreneurs for optional municipal guidance will appear in this queue."
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Business Plan</th>
                <th className="px-4 py-3">Entrepreneur</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Submitted</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {plans.map((plan) => (
                <tr key={plan.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{plan.title}</p>
                    <p className="text-xs text-slate-500">v{plan.current_version}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-800">{plan.owner?.name || 'N/A'}</p>
                    <p className="text-xs text-slate-500">{plan.owner?.barangay || 'Unspecified'}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{plan.idea?.category || 'General'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={plan.status} />
                  </td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(plan.submitted_at || plan.updated_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link to={`/municipal/reviews/${plan.id}`} className={btnPrimary}>
                      <Eye className="h-3.5 w-3.5" />
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
