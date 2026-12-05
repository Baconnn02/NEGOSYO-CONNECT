import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Compass,
  FileText,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { ideasApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useNetworkStatus } from '../../contexts/NetworkContext';
import { useToast } from '../../contexts/ToastContext';
import type { AiEvaluation, BusinessIdea } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  EmptyState,
  formatCurrency,
  formatDateTime,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function IdeaEvaluationPage() {
  const { id } = useParams();
  const { settings } = useAuth();
  const { isOnline } = useNetworkStatus();
  const { showToast } = useToast();

  const [idea, setIdea] = useState<BusinessIdea | null>(null);
  const [selectedEval, setSelectedEval] = useState<AiEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);

  const loadIdea = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await ideasApi.get(id);
      setIdea(data);
      const completed = (data.evaluations || []).find((e) => e.status === 'completed') || data.latest_evaluation || null;
      setSelectedEval(completed);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void loadIdea();
  }, [loadIdea]);

  const handleRunEvaluation = async () => {
    if (!id) return;
    if (!isOnline) {
      showToast('Internet connection is required to run AI evaluation.', 'error');
      return;
    }
    setEvaluating(true);
    try {
      const res = await ideasApi.evaluate(id);
      showToast(res.message, 'success');
      await loadIdea();
      setSelectedEval(res.data);
    } catch (err) {
      showToast(getErrorMessage(err, 'AI evaluation could not be completed.'), 'error');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={5} />;
  if (!idea) {
    return (
      <EmptyState
        title="Business idea not found"
        description="The requested business idea does not exist or you do not have access to it."
        action={<Link to="/entrepreneur/ideas" className={btnSecondary}>Back to Ideas</Link>}
      />
    );
  }

  const sections = selectedEval
    ? [
        { title: 'Strengths', items: selectedEval.strengths, icon: CheckCircle2, color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
        { title: 'Weaknesses', items: selectedEval.weaknesses, icon: AlertCircle, color: 'text-amber-700 bg-amber-50 border-amber-200' },
        { title: 'Opportunities', items: selectedEval.opportunities, icon: TrendingUp, color: 'text-sky-700 bg-sky-50 border-sky-200' },
        { title: 'Key Risks', items: selectedEval.risks, icon: ShieldAlert, color: 'text-rose-700 bg-rose-50 border-rose-200' },
        { title: 'Target Market Suggestions', items: selectedEval.target_market_suggestions, icon: Target, color: 'text-indigo-700 bg-indigo-50 border-indigo-200' },
        { title: 'Missing Information to Verify', items: selectedEval.missing_information, icon: HelpCircle, color: 'text-orange-700 bg-orange-50 border-orange-200' },
        { title: 'Improvement Recommendations', items: selectedEval.improvement_recommendations, icon: Lightbulb, color: 'text-teal-700 bg-teal-50 border-teal-200' },
        { title: 'Potential Operational Challenges', items: selectedEval.potential_challenges, icon: Compass, color: 'text-slate-700 bg-slate-100 border-slate-200' },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title={idea.business_name}
        subtitle={`${idea.category?.name || 'General'} • ${idea.proposed_location} • Est. Capital: ${formatCurrency(idea.estimated_capital)}`}
        actions={
          <>
            <Link to="/entrepreneur/ideas" className={btnSecondary}>
              <ArrowLeft className="h-4 w-4" />
              All Ideas
            </Link>
            <button
              type="button"
              onClick={handleRunEvaluation}
              disabled={evaluating || !isOnline}
              className={btnPrimary}
            >
              <Sparkles className="h-4 w-4" />
              {evaluating ? 'Analyzing with Gemini AI...' : selectedEval ? 'Re-Run AI Evaluation' : 'Run AI Evaluation'}
            </button>
            <Link to={`/entrepreneur/plans/generate?idea=${idea.id}`} className={btnSecondary}>
              <FileText className="h-4 w-4" />
              Generate Business Plan
            </Link>
          </>
        }
      />

      {!isOnline && (
        <AdvisoryBanner
          variant="offline"
          title="Internet Connection Required for AI"
          message="You appear to be offline. AI idea evaluation requires an active internet connection to contact the backend Gemini service."
        />
      )}

      <AdvisoryBanner
        title="Advisory Evaluation Disclaimer"
        message={selectedEval?.advisory_disclaimer || settings.advisory_disclaimer}
      />

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-sm font-semibold text-slate-900">Submitted Concept Summary</h2>
          <StatusBadge status={idea.status} />
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{idea.description}</p>
        <div className="mt-4 grid sm:grid-cols-3 gap-4 text-xs text-slate-600 pt-3 border-t border-slate-100">
          <div>
            <span className="font-semibold text-slate-800 block">Products / Services</span>
            {idea.products_services}
          </div>
          <div>
            <span className="font-semibold text-slate-800 block">Target Customers</span>
            {idea.target_customers}
          </div>
          <div>
            <span className="font-semibold text-slate-800 block">Goals</span>
            {idea.business_goals}
          </div>
        </div>
      </div>

      {!selectedEval || selectedEval.status !== 'completed' ? (
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="No completed AI evaluation yet"
          description="Click 'Run AI Evaluation' to receive a structured advisory assessment of strengths, weaknesses, risks, missing information, and next steps."
          action={
            <button type="button" onClick={handleRunEvaluation} disabled={evaluating || !isOnline} className={btnPrimary}>
              <Sparkles className="h-4 w-4" />
              {evaluating ? 'Evaluating...' : 'Run AI Evaluation Now'}
            </button>
          }
        />
      ) : (
        <div className="space-y-5">
          {selectedEval.overall_summary && (
            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-base font-semibold text-brand-900">AI Advisory Summary</h2>
                <span className="text-xs text-slate-500">
                  Evaluated {formatDateTime(selectedEval.created_at)}
                  {selectedEval.model_name ? ` • Model: ${selectedEval.model_name}` : ''}
                </span>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{selectedEval.overall_summary}</p>
            </div>
          )}

          <div className="grid md:grid-cols-2 gap-4">
            {sections.map((section) => {
              const Icon = section.icon;
              return (
                <div key={section.title} className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <span className={`inline-flex p-1.5 rounded-lg border ${section.color}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900">{section.title}</h3>
                  </div>
                  {section.items.length === 0 ? (
                    <p className="text-xs text-slate-500">None listed.</p>
                  ) : (
                    <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                      {section.items.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>

          {(idea.evaluations?.filter((e) => e.status === 'completed').length ?? 0) > 1 && (
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
                Previous Evaluation History
              </h3>
              <div className="flex flex-wrap gap-2">
                {idea.evaluations
                  ?.filter((e) => e.status === 'completed')
                  .map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedEval(ev)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                        selectedEval.id === ev.id
                          ? 'bg-brand-700 text-white border-brand-700'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      {formatDateTime(ev.created_at)}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
