import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Archive,
  Edit3,
  FileText,
  Lightbulb,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ideasApi, publicApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessCategory, BusinessIdea } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  EmptyState,
  formatCurrency,
  formatDate,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function BusinessIdeasPage() {
  const { showToast } = useToast();
  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<BusinessIdea | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (categoryFilter) params.category_id = categoryFilter;
      const res = await ideasApi.list(params);
      setIdeas(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, showToast]);

  useEffect(() => {
    publicApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleArchive = async (idea: BusinessIdea) => {
    try {
      const res = await ideasApi.archive(idea.id);
      showToast(res.message, 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await ideasApi.remove(deleteTarget.id);
      showToast('Business idea deleted.', 'success');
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
        title="My Business Ideas"
        subtitle="Manage your submitted concepts, run AI advisory evaluations, and generate editable business plans."
        actions={
          <Link to="/entrepreneur/ideas/new" className={btnPrimary}>
            <Plus className="h-4 w-4" />
            Submit New Idea
          </Link>
        }
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by business name or location..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className={inputClass}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputClass}>
          <option value="">All Statuses</option>
          <option value="draft">Draft</option>
          <option value="submitted">Submitted</option>
          <option value="evaluated">Evaluated</option>
          <option value="plan_generated">Plan Generated</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : ideas.length === 0 ? (
        <EmptyState
          icon={<Lightbulb className="h-6 w-6" />}
          title="No business ideas found"
          description="Submit your first business concept to receive structured AI advisory feedback and build an initial business plan."
          action={
            <Link to="/entrepreneur/ideas/new" className={btnPrimary}>
              <Plus className="h-4 w-4" />
              Submit Business Idea
            </Link>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {ideas.map((idea) => (
            <div key={idea.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{idea.business_name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {idea.category?.name || 'General'} &bull; {idea.proposed_location}
                    </p>
                  </div>
                  <StatusBadge status={idea.status} />
                </div>
                <p className="mt-3 text-sm text-slate-600 line-clamp-3">{idea.description}</p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span>Capital: <strong className="text-slate-800">{formatCurrency(idea.estimated_capital)}</strong></span>
                  <span>Evaluations: <strong className="text-slate-800">{idea.evaluations_count ?? 0}</strong></span>
                  <span>Plans: <strong className="text-slate-800">{idea.plans_count ?? 0}</strong></span>
                  <span>Updated: {formatDate(idea.updated_at)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                <Link to={`/entrepreneur/ideas/${idea.id}/evaluation`} className={btnPrimary}>
                  <Sparkles className="h-3.5 w-3.5" />
                  AI Evaluation
                </Link>
                <Link to={`/entrepreneur/plans/generate?idea=${idea.id}`} className={btnSecondary}>
                  <FileText className="h-3.5 w-3.5" />
                  Draft Plan
                </Link>
                <Link to={`/entrepreneur/ideas/${idea.id}/edit`} className={btnSecondary} title="Edit idea">
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleArchive(idea)}
                  className={btnSecondary}
                  title={idea.status === 'archived' ? 'Restore idea' : 'Archive idea'}
                >
                  <Archive className="h-3.5 w-3.5" />
                  {idea.status === 'archived' ? 'Restore' : 'Archive'}
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(idea)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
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
        title="Delete Business Idea?"
        message={`Are you sure you want to delete "${deleteTarget?.business_name}"? You can archive it instead if you want to keep it for reference.`}
        confirmLabel="Delete Idea"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
