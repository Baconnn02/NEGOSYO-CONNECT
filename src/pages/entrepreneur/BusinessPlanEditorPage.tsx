import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Eye,
  History,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessPlan, MonthlyProjectionItem, StartupCostItem } from '../../types';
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

export function BusinessPlanEditorPage() {
  const { id } = useParams();
  const { settings } = useAuth();
  const { showToast } = useToast();

  const [plan, setPlan] = useState<BusinessPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [autosaveNote, setAutosaveNote] = useState('');
  const [changeSummary, setChangeSummary] = useState('');
  const [showVersions, setShowVersions] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitNotes, setSubmitNotes] = useState('');
  const [disclaimerAck, setDisclaimerAck] = useState(false);
  const [submittingGuidance, setSubmittingGuidance] = useState(false);

  // Editable form state
  const [title, setTitle] = useState('');
  const [executiveSummary, setExecutiveSummary] = useState('');
  const [businessDescription, setBusinessDescription] = useState('');
  const [productsServices, setProductsServices] = useState('');
  const [targetMarket, setTargetMarket] = useState('');
  const [marketingPlan, setMarketingPlan] = useState('');
  const [operationalPlan, setOperationalPlan] = useState('');
  const [startupCosts, setStartupCosts] = useState<StartupCostItem[]>([]);
  const [projDisclaimer, setProjDisclaimer] = useState('');
  const [projAssumptions, setProjAssumptions] = useState('');
  const [monthlyEstimates, setMonthlyEstimates] = useState<MonthlyProjectionItem[]>([]);
  const [riskAnalysis, setRiskAnalysis] = useState('');
  const [assumptionsNotes, setAssumptionsNotes] = useState('');

  const hydrate = (data: BusinessPlan) => {
    setPlan(data);
    setTitle(data.title || '');
    setExecutiveSummary(data.executive_summary || '');
    setBusinessDescription(data.business_description || '');
    setProductsServices(data.products_services || '');
    setTargetMarket(data.target_market || '');
    setMarketingPlan(data.marketing_plan || '');
    setOperationalPlan(data.operational_plan || '');
    setStartupCosts(Array.isArray(data.startup_cost_estimates) ? data.startup_cost_estimates : []);
    setProjDisclaimer(data.financial_projections?.disclaimer || '');
    setProjAssumptions((data.financial_projections?.assumptions || []).join('\n'));
    setMonthlyEstimates(data.financial_projections?.monthly_estimates || []);
    setRiskAnalysis(data.risk_analysis || '');
    setAssumptionsNotes(data.assumptions_notes || '');
  };

  const loadPlan = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const data = await plansApi.get(id);
      hydrate(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [id, showToast]);

  useEffect(() => {
    void loadPlan();
  }, [loadPlan]);

  const buildPayload = (createVersion: boolean) => ({
    title: title.trim(),
    executive_summary: executiveSummary,
    business_description: businessDescription,
    products_services: productsServices,
    target_market: targetMarket,
    marketing_plan: marketingPlan,
    operational_plan: operationalPlan,
    startup_cost_estimates: startupCosts.map((c) => ({
      item: c.item || 'Untitled Cost',
      amount: Number(c.amount) || 0,
      notes: c.notes || '',
    })),
    financial_projections: {
      disclaimer: projDisclaimer || 'Illustrative estimates only — verify with actual local prices.',
      assumptions: projAssumptions
        .split('\n')
        .map((a) => a.trim())
        .filter(Boolean),
      monthly_estimates: monthlyEstimates.map((m) => {
        const rev = Number(m.estimated_revenue) || 0;
        const exp = Number(m.estimated_expenses) || 0;
        return {
          period: m.period || 'Period',
          estimated_revenue: rev,
          estimated_expenses: exp,
          estimated_net: rev - exp,
        };
      }),
    },
    risk_analysis: riskAnalysis,
    assumptions_notes: assumptionsNotes,
    create_version: createVersion,
    change_summary: changeSummary.trim() || 'Updated business plan draft',
  });

  const handleSave = async (createVersion = true) => {
    if (!id) return;
    setSaving(true);
    try {
      const res = await plansApi.update(id, buildPayload(createVersion));
      hydrate(res.data);
      setChangeSummary('');
      setAutosaveNote(`Saved at ${new Date().toLocaleTimeString()}`);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRestore = async (versionId: number) => {
    if (!id) return;
    try {
      const res = await plansApi.restoreVersion(id, versionId);
      hydrate(res.data);
      showToast(res.message, 'success');
      setShowVersions(false);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleSubmitGuidance = async () => {
    if (!id) return;
    setSubmittingGuidance(true);
    try {
      const res = await plansApi.submitForGuidance(id, {
        notes: submitNotes.trim() || undefined,
        disclaimer_acknowledged: disclaimerAck,
      });
      hydrate(res.data);
      setShowSubmitModal(false);
      setSubmitNotes('');
      setDisclaimerAck(false);
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmittingGuidance(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!plan) return;
    try {
      await plansApi.downloadPdf(plan.id, `business-plan-${plan.id}-v${plan.current_version}.pdf`);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading || !plan) return <LoadingSkeleton rows={6} />;

  const totalStartupCost = startupCosts.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Plan Editor"
        subtitle={`Version ${plan.current_version} • ${autosaveNote || `Last updated ${formatDateTime(plan.updated_at)}`}`}
        actions={
          <>
            <Link to="/entrepreneur/plans" className={btnSecondary}>
              <ArrowLeft className="h-4 w-4" />
              Plans
            </Link>
            <button type="button" onClick={() => setShowVersions((v) => !v)} className={btnSecondary}>
              <History className="h-4 w-4" />
              Versions ({plan.versions?.length || 1})
            </button>
            <Link to={`/entrepreneur/plans/${plan.id}/preview`} className={btnSecondary}>
              <Eye className="h-4 w-4" />
              Preview
            </Link>
            <button type="button" onClick={handleDownloadPdf} className={btnSecondary}>
              <Download className="h-4 w-4" />
              Export PDF
            </button>
            {settings.municipal_review_enabled && (
              <button type="button" onClick={() => setShowSubmitModal(true)} className={btnSecondary}>
                <Send className="h-4 w-4" />
                Request Guidance
              </button>
            )}
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusBadge status={plan.status} />
        {plan.idea && (
          <span className="text-xs text-slate-600">
            Linked Idea: <strong>{plan.idea.business_name}</strong> ({plan.idea.category || 'General'})
          </span>
        )}
      </div>

      {plan.reviews && plan.reviews.length > 0 && (
        <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-2">
          <h2 className="text-sm font-semibold text-brand-900">Municipal Advisory Guidance History</h2>
          {plan.reviews.map((rev) => (
            <div key={rev.id} className="rounded-lg bg-white border border-slate-200 p-3 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <StatusBadge status={rev.status} />
                <span className="text-xs text-slate-500">
                  {rev.reviewer?.name || 'Municipal Personnel'} &bull; {formatDateTime(rev.reviewed_at || rev.created_at)}
                </span>
              </div>
              {rev.comments && <p className="text-slate-700">{rev.comments}</p>}
              {rev.recommendations && (
                <p className="mt-1 text-xs text-slate-600">
                  <strong>Recommendations:</strong> {rev.recommendations}
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {showVersions && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900">Version History</h2>
          <div className="divide-y divide-slate-100">
            {(plan.versions || []).map((v) => (
              <div key={v.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div>
                  <span className="font-semibold text-slate-900">Version {v.version_number}</span>
                  <span className="mx-2 text-slate-300">|</span>
                  <span className="text-slate-600">{v.change_summary || 'Saved revision'}</span>
                  <p className="text-xs text-slate-400">{formatDateTime(v.created_at)}</p>
                </div>
                {v.version_number !== plan.current_version && (
                  <button type="button" onClick={() => handleRestore(v.id)} className={btnSecondary}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <AdvisoryBanner message={settings.advisory_disclaimer} />

      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1">Business Plan Title</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
        </div>

        {[
          { label: '1. Executive Summary', value: executiveSummary, set: setExecutiveSummary, rows: 4 },
          { label: '2. Business Description', value: businessDescription, set: setBusinessDescription, rows: 4 },
          { label: '3. Products and Services', value: productsServices, set: setProductsServices, rows: 4 },
          { label: '4. Target Market', value: targetMarket, set: setTargetMarket, rows: 4 },
          { label: '5. Marketing Plan', value: marketingPlan, set: setMarketingPlan, rows: 4 },
          { label: '6. Operational Plan', value: operationalPlan, set: setOperationalPlan, rows: 4 },
        ].map((field) => (
          <div key={field.label}>
            <label className="block text-sm font-semibold text-slate-800 mb-1">{field.label}</label>
            <textarea
              rows={field.rows}
              value={field.value}
              onChange={(e) => field.set(e.target.value)}
              className={inputClass}
            />
          </div>
        ))}

        {/* Startup Cost Estimates */}
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">7. Startup Cost Estimates (Verify Locally)</h3>
              <p className="text-xs text-slate-500">Total Estimated Startup Costs: {formatCurrency(totalStartupCost)}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setStartupCosts((prev) => [...prev, { item: '', amount: 0, notes: 'Estimate — verify quote' }])
              }
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Cost Item
            </button>
          </div>
          <div className="space-y-2">
            {startupCosts.map((row, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Cost item"
                  value={row.item}
                  onChange={(e) =>
                    setStartupCosts((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, item: e.target.value } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-5`}
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  placeholder="Amount (PHP)"
                  value={row.amount}
                  onChange={(e) =>
                    setStartupCosts((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, amount: Number(e.target.value) } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="text"
                  placeholder="Verification note"
                  value={row.notes}
                  onChange={(e) =>
                    setStartupCosts((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, notes: e.target.value } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <button
                  type="button"
                  onClick={() => setStartupCosts((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 inline-flex justify-center p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  aria-label="Remove cost item"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Basic Financial Projections */}
        <div className="space-y-3 pt-2 border-t border-slate-200">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">8. Basic Financial Projections (Illustrative)</h3>
              <p className="text-xs text-slate-500">All numbers are planning estimates — not guaranteed revenue or profit.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setMonthlyEstimates((prev) => [
                  ...prev,
                  { period: `Month ${prev.length + 1}`, estimated_revenue: 0, estimated_expenses: 0, estimated_net: 0 },
                ])
              }
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Period
            </button>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Key Financial Assumptions (one per line)</label>
            <textarea
              rows={3}
              value={projAssumptions}
              onChange={(e) => setProjAssumptions(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="space-y-2">
            {monthlyEstimates.map((row, idx) => (
              <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Period"
                  value={row.period}
                  onChange={(e) =>
                    setMonthlyEstimates((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, period: e.target.value } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-4`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Est. Revenue"
                  value={row.estimated_revenue}
                  onChange={(e) =>
                    setMonthlyEstimates((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, estimated_revenue: Number(e.target.value) } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Est. Expenses"
                  value={row.estimated_expenses}
                  onChange={(e) =>
                    setMonthlyEstimates((prev) =>
                      prev.map((r, i) => (i === idx ? { ...r, estimated_expenses: Number(e.target.value) } : r)),
                    )
                  }
                  className={`${inputClass} sm:col-span-3`}
                />
                <div className="sm:col-span-1 text-xs font-medium text-slate-700 text-right">
                  {formatCurrency((Number(row.estimated_revenue) || 0) - (Number(row.estimated_expenses) || 0))}
                </div>
                <button
                  type="button"
                  onClick={() => setMonthlyEstimates((prev) => prev.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 inline-flex justify-center p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  aria-label="Remove period"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-200 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">9. Risk Analysis &amp; Mitigation</label>
            <textarea rows={4} value={riskAnalysis} onChange={(e) => setRiskAnalysis(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1">10. Assumptions &amp; Verification Notes</label>
            <textarea rows={3} value={assumptionsNotes} onChange={(e) => setAssumptionsNotes(e.target.value)} className={inputClass} />
          </div>
        </div>

        {/* Save Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-4 border-t border-slate-200">
          <input
            type="text"
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="Optional revision note (e.g., Updated local ingredient quotes)"
            className={`${inputClass} sm:flex-1`}
          />
          <button type="button" onClick={() => handleSave(false)} disabled={saving} className={btnSecondary}>
            Quick Save Draft
          </button>
          <button type="button" onClick={() => handleSave(true)} disabled={saving} className={btnPrimary}>
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save New Version'}
          </button>
        </div>
      </div>

      {/* Optional Submission Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-4">
            <h3 className="text-lg font-semibold text-slate-900">Submit Plan for Optional Municipal Guidance</h3>
            <AdvisoryBanner title="Important Clarification" message={settings.municipal_disclaimer} variant="info" />
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Notes or Questions for Reviewer (Optional)
              </label>
              <textarea
                rows={3}
                value={submitNotes}
                onChange={(e) => setSubmitNotes(e.target.value)}
                placeholder="Mention specific sections where you would appreciate guidance..."
                className={inputClass}
              />
            </div>
            <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={disclaimerAck}
                onChange={(e) => setDisclaimerAck(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-700"
              />
              <span>
                I understand that municipal review in NegosyoConnect AI provides optional advisory guidance only and
                does not grant a business permit, official endorsement, or loan approval.
              </span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setShowSubmitModal(false)} className={btnSecondary}>
                Cancel
              </button>
              <button
                type="button"
                disabled={!disclaimerAck || submittingGuidance}
                onClick={handleSubmitGuidance}
                className={btnPrimary}
              >
                <Send className="h-4 w-4" />
                {submittingGuidance ? 'Submitting...' : 'Submit for Guidance'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
