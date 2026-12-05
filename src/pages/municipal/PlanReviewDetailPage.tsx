import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Send } from 'lucide-react';
import { municipalApi, plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { AiEvaluation, BusinessPlan } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  formatCurrency,
  formatDateTime,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function PlanReviewDetailPage() {
  const { id } = useParams();
  const { settings } = useAuth();
  const { showToast } = useToast();

  const [plan, setPlan] = useState<BusinessPlan | null>(null);
  const [evaluation, setEvaluation] = useState<AiEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [reviewStatus, setReviewStatus] = useState('guidance_provided');
  const [comments, setComments] = useState('');
  const [recommendations, setRecommendations] = useState('');

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await municipalApi.reviewDetail(id);
      setPlan(res.data);
      setEvaluation(res.latest_evaluation);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    try {
      const res = await municipalApi.submitReview(id, {
        status: reviewStatus,
        comments: comments.trim(),
        recommendations: recommendations.trim() || undefined,
      });
      setPlan(res.data);
      setComments('');
      setRecommendations('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !plan) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={plan.title}
        subtitle={`Entrepreneur: ${plan.owner?.name || 'N/A'} (${plan.owner?.barangay || 'Unspecified barangay'}) • Version ${plan.current_version}`}
        actions={
          <>
            <Link to="/municipal/reviews" className={btnSecondary}>
              <ArrowLeft className="h-4 w-4" />
              Back to Queue
            </Link>
            <button
              type="button"
              onClick={() => plansApi.downloadPdf(plan.id, `plan-${plan.id}-v${plan.current_version}.pdf`)}
              className={btnSecondary}
            >
              <Download className="h-4 w-4" />
              Download PDF
            </button>
          </>
        }
      />

      <AdvisoryBanner title="Advisory Guidance Only" message={settings.municipal_disclaimer} variant="info" />

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Plan Content */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">Submitted Business Plan Content</h2>
              <StatusBadge status={plan.status} />
            </div>

            {plan.idea && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 grid sm:grid-cols-3 gap-2">
                <div><strong>Concept:</strong> {plan.idea.business_name}</div>
                <div><strong>Category:</strong> {plan.idea.category || 'General'}</div>
                <div><strong>Stated Capital:</strong> {formatCurrency(plan.idea.estimated_capital)}</div>
              </div>
            )}

            {[
              ['Executive Summary', plan.executive_summary],
              ['Business Description', plan.business_description],
              ['Products & Services', plan.products_services],
              ['Target Market', plan.target_market],
              ['Marketing Plan', plan.marketing_plan],
              ['Operational Plan', plan.operational_plan],
              ['Risk Analysis', plan.risk_analysis],
              ['Assumptions & Verification Notes', plan.assumptions_notes],
            ].map(([heading, body]) => (
              <div key={heading as string}>
                <h3 className="text-xs font-bold uppercase tracking-wide text-brand-700 mb-1">{heading}</h3>
                <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {(body as string) || 'Not provided.'}
                </p>
              </div>
            ))}

            {(plan.startup_cost_estimates?.length ?? 0) > 0 && (
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wide text-brand-700 mb-2">
                  Startup Cost Estimates
                </h3>
                <table className="w-full text-xs border border-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="p-2 text-left">Item</th>
                      <th className="p-2 text-right">Amount</th>
                      <th className="p-2 text-left">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {plan.startup_cost_estimates.map((row, idx) => (
                      <tr key={idx}>
                        <td className="p-2">{row.item}</td>
                        <td className="p-2 text-right">{formatCurrency(row.amount)}</td>
                        <td className="p-2 text-slate-500">{row.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {evaluation && evaluation.overall_summary && (
            <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <h3 className="text-sm font-semibold text-slate-900">AI Advisory Evaluation Summary</h3>
              <p className="text-sm text-slate-700">{evaluation.overall_summary}</p>
              {evaluation.missing_information.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-semibold text-slate-700">Flagged Missing Information:</p>
                  <ul className="list-disc pl-5 text-xs text-slate-600 mt-1 space-y-0.5">
                    {evaluation.missing_information.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Review Action Panel */}
        <div className="lg:col-span-5 space-y-5">
          <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Record Advisory Guidance</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Update Review Status</label>
              <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className={inputClass}>
                <option value="under_review">Under Review</option>
                <option value="revision_requested">Revision Requested</option>
                <option value="guidance_provided">Guidance Provided</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Review Comments *</label>
              <textarea
                rows={4}
                required
                minLength={5}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Provide constructive observations, clarifications needed, or planning feedback..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Recommended Next Steps (Optional)
              </label>
              <textarea
                rows={3}
                value={recommendations}
                onChange={(e) => setRecommendations(e.target.value)}
                placeholder="Suggest relevant workshops, supplier validation steps, or offices to consult..."
                className={inputClass}
              />
            </div>

            <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
              <Send className="h-4 w-4" />
              {submitting ? 'Saving Guidance...' : 'Submit Advisory Review'}
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900">Review Timeline</h3>
            {(plan.reviews || []).length === 0 ? (
              <p className="text-xs text-slate-500">No review notes recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {(plan.reviews || []).map((rev) => (
                  <div key={rev.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={rev.status} />
                      <span className="text-slate-500">{formatDateTime(rev.reviewed_at || rev.created_at)}</span>
                    </div>
                    <p className="text-slate-800 pt-1">{rev.comments}</p>
                    {rev.recommendations && (
                      <p className="text-slate-600">
                        <strong>Recommendations:</strong> {rev.recommendations}
                      </p>
                    )}
                    <p className="text-slate-400">By: {rev.reviewer?.name || 'System / Unassigned'}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
