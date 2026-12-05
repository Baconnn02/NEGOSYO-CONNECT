import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FilePlus2, Sparkles } from 'lucide-react';
import { ideasApi, plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useNetworkStatus } from '../../contexts/NetworkContext';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessIdea } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  EmptyState,
  formatCurrency,
  inputClass,
  LoadingSkeleton,
  PageHeader,
} from '../../components/ui';

export function PlanGeneratorPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { settings } = useAuth();
  const { isOnline } = useNetworkStatus();
  const { showToast } = useToast();

  const [ideas, setIdeas] = useState<BusinessIdea[]>([]);
  const [selectedIdeaId, setSelectedIdeaId] = useState(params.get('idea') || '');
  const [additionalContext, setAdditionalContext] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [creatingManual, setCreatingManual] = useState(false);

  useEffect(() => {
    ideasApi
      .list({ per_page: 50 })
      .then((res) => {
        const list = (res.data || []).filter((i) => i.status !== 'archived');
        setIdeas(list);
        if (!selectedIdeaId && list.length > 0) {
          setSelectedIdeaId(String(list[0].id));
        }
      })
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [selectedIdeaId, showToast]);

  const selectedIdea = ideas.find((i) => String(i.id) === selectedIdeaId);

  const handleGenerateAi = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedIdeaId) return;
    if (!isOnline) {
      showToast('Internet connection is required to generate an AI business plan.', 'error');
      return;
    }
    setGenerating(true);
    try {
      const res = await ideasApi.generatePlan(selectedIdeaId, additionalContext.trim() || undefined);
      showToast(res.message, 'success');
      navigate(`/entrepreneur/plans/${res.data.id}`);
    } catch (err) {
      showToast(getErrorMessage(err, 'Unable to generate business plan right now.'), 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleCreateManual = async () => {
    if (!selectedIdeaId) return;
    setCreatingManual(true);
    try {
      const res = await plansApi.createManual(Number(selectedIdeaId));
      showToast('Manual editable draft created.', 'success');
      navigate(`/entrepreneur/plans/${res.data.id}`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCreatingManual(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="AI Business Plan Generator"
        subtitle="Generate an editable initial business plan draft from your business idea, or start a blank structured draft."
        actions={
          <Link to="/entrepreneur/plans" className={btnSecondary}>
            <ArrowLeft className="h-4 w-4" />
            My Plans
          </Link>
        }
      />

      {!isOnline && (
        <AdvisoryBanner
          variant="offline"
          title="Offline Mode Detected"
          message="AI plan generation requires an active internet connection to contact the backend Gemini service."
        />
      )}

      <AdvisoryBanner title="Advisory Draft Notice" message={settings.advisory_disclaimer} />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : ideas.length === 0 ? (
        <EmptyState
          title="Submit a business idea first"
          description="You need at least one active business idea before generating or drafting a business plan."
          action={
            <Link to="/entrepreneur/ideas/new" className={btnPrimary}>
              Submit Business Idea
            </Link>
          }
        />
      ) : (
        <form onSubmit={handleGenerateAi} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <label htmlFor="idea-select" className="block text-sm font-medium text-slate-700 mb-1">
              Select Business Idea *
            </label>
            <select
              id="idea-select"
              required
              value={selectedIdeaId}
              onChange={(e) => setSelectedIdeaId(e.target.value)}
              className={inputClass}
            >
              {ideas.map((idea) => (
                <option key={idea.id} value={idea.id}>
                  {idea.business_name} ({idea.category?.name || 'General'} &mdash; {formatCurrency(idea.estimated_capital)})
                </option>
              ))}
            </select>
          </div>

          {selectedIdea && (
            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm space-y-1">
              <p className="font-semibold text-slate-900">{selectedIdea.business_name}</p>
              <p className="text-slate-600">{selectedIdea.description}</p>
              <p className="text-xs text-slate-500 pt-1">
                Location: {selectedIdea.proposed_location} &bull; Stated Capital: {formatCurrency(selectedIdea.estimated_capital)}
              </p>
            </div>
          )}

          <div>
            <label htmlFor="extra-notes" className="block text-sm font-medium text-slate-700 mb-1">
              Additional Planning Context (Optional)
            </label>
            <textarea
              id="extra-notes"
              rows={4}
              maxLength={1200}
              value={additionalContext}
              onChange={(e) => setAdditionalContext(e.target.value)}
              placeholder="Share optional details such as operating hours, equipment you already own, staffing plans, or known supplier quotes (avoid entering sensitive personal information)..."
              className={inputClass}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button type="submit" disabled={generating || !isOnline} className={btnPrimary}>
              <Sparkles className="h-4 w-4" />
              {generating ? 'Drafting Business Plan with AI...' : 'Generate Editable AI Business Plan'}
            </button>
            <button
              type="button"
              onClick={handleCreateManual}
              disabled={creatingManual || generating}
              className={btnSecondary}
            >
              <FilePlus2 className="h-4 w-4" />
              {creatingManual ? 'Creating...' : 'Create Blank Editable Draft'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
