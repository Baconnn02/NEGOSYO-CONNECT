import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, Edit3, Eye, FileText, Search, Sparkles, Trash2 } from 'lucide-react';
import { plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessPlan } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  EmptyState,
  formatDate,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function BusinessPlansPage() {
  const { showToast } = useToast();
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BusinessPlan | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      const res = await plansApi.list(params);
      setPlans(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDownload = async (plan: BusinessPlan) => {
    try {
      await plansApi.downloadPdf(plan.id, `business-plan-${plan.id}-v${plan.current_version}.pdf`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to download PDF.'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await plansApi.remove(deleteTarget.id);
      showToast('Business plan deleted.', 'success');
      setDeleteTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Business Plans"
        subtitle="Edit drafts, track version history, export PDFs, and optionally submit for municipal guidance."
        actions={
          <Link to="/entrepreneur/plans/generate" className={btnPrimary}>
            <Sparkles className="h-4 w-4" />
            Generate / New Plan
          </Link>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business plans..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted_for_guidance">Submitted for Guidance</option>
          <option value="under_review">Under Review</option>
          <option value="revision_requested">Revision Requested</option>
          <option value="guidance_provided">Guidance Provided</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : plans.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No business plans yet"
          description="Generate an editable initial business plan from one of your business ideas using Gemini AI or start a manual draft."
          action={
            <Link to="/entrepreneur/plans/generate" className={btnPrimary}>
              <Sparkles className="h-4 w-4" />
              Create Business Plan
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{plan.title}</h3>
                  <StatusBadge status={plan.status} />
                </div>
                <p className="text-xs text-slate-500">
                  Idea: <strong className="text-slate-700">{plan.idea?.business_name || 'N/A'}</strong> &bull; Version{' '}
                  {plan.current_version} &bull; Updated {formatDate(plan.updated_at)}
                </p>
                {plan.latest_review?.comments && (
                  <p className="text-xs text-brand-800 bg-brand-50 rounded-lg px-3 py-1.5 mt-2">
                    Latest Advisory Note: {plan.latest_review.comments}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Link to={`/entrepreneur/plans/${plan.id}`} className={btnPrimary}>
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Plan
                </Link>
                <Link to={`/entrepreneur/plans/${plan.id}/preview`} className={btnSecondary}>
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </Link>
                <button type="button" onClick={() => handleDownload(plan)} className={btnSecondary}>
                  <Download className="h-3.5 w-3.5" />
                  PDF
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(plan)}
                  className="inline-flex items-center rounded-lg border border-rose-200 px-3 py-2 text-sm text-rose-700 hover:bg-rose-50 cursor-pointer"
                  aria-label="Delete plan"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Business Plan?"
        message={`Delete "${deleteTarget?.title}"? This removes it from your active workspace.`}
        confirmLabel="Delete Plan"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
