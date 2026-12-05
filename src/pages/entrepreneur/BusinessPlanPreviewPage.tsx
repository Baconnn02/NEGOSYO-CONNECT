import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Edit3, Printer } from 'lucide-react';
import { plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessPlan } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  formatCurrency,
  formatDate,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function BusinessPlanPreviewPage() {
  const { id } = useParams();
  const { settings } = useAuth();
  const { showToast } = useToast();
  const [plan, setPlan] = useState<BusinessPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!id) return;
    plansApi
      .get(id)
      .then(setPlan)
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [id, showToast]);

  const handleDownload = async () => {
    if (!plan) return;
    setDownloading(true);
    try {
      await plansApi.downloadPdf(plan.id, `business-plan-${plan.id}-v${plan.current_version}.pdf`);
      showToast('PDF download started.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDownloading(false);
    }
  };

  if (loading || !plan) return <LoadingSkeleton rows={6} />;

  const startupTotal = (plan.startup_cost_estimates || []).reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Plan PDF Preview"
        subtitle={`Review formatting before exporting • Version ${plan.current_version}`}
        actions={
          <>
            <Link to={`/entrepreneur/plans/${plan.id}`} className={btnSecondary}>
              <ArrowLeft className="h-4 w-4" />
              Back to Editor
            </Link>
            <button type="button" onClick={() => window.print()} className={btnSecondary}>
              <Printer className="h-4 w-4" />
              Print View
            </button>
            <button type="button" onClick={handleDownload} disabled={downloading} className={btnPrimary}>
              <Download className="h-4 w-4" />
              {downloading ? 'Generating PDF...' : 'Download Official PDF'}
            </button>
          </>
        }
      />

      <article className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs space-y-6">
        <div className="border-b-2 border-brand-700 pb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
              NegosyoConnect AI &bull; {settings.municipality_name}
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{plan.title}</h1>
            <p className="mt-1 text-xs text-slate-500">
              Version {plan.current_version} &bull; Updated {formatDate(plan.updated_at)}
            </p>
          </div>
          <StatusBadge status={plan.status} />
        </div>

        <AdvisoryBanner message={settings.advisory_disclaimer} />

        {[
          ['1. Executive Summary', plan.executive_summary],
          ['2. Business Description', plan.business_description],
          ['3. Products and Services', plan.products_services],
          ['4. Target Market', plan.target_market],
          ['5. Marketing Plan', plan.marketing_plan],
          ['6. Operational Plan', plan.operational_plan],
        ].map(([heading, content]) => (
          <section key={heading as string}>
            <h2 className="text-base font-bold text-brand-800 border-b border-slate-200 pb-1.5 mb-2">
              {heading}
            </h2>
            <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
              {(content as string) || 'Not yet provided.'}
            </p>
          </section>
        ))}

        <section>
          <h2 className="text-base font-bold text-brand-800 border-b border-slate-200 pb-1.5 mb-3">
            7. Startup Cost Estimates (Illustrative — Verify Locally)
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 text-left text-xs uppercase text-slate-600">
                  <th className="p-2.5">Item</th>
                  <th className="p-2.5 text-right">Estimated Amount</th>
                  <th className="p-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(plan.startup_cost_estimates || []).map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-2.5 font-medium text-slate-800">{row.item}</td>
                    <td className="p-2.5 text-right text-slate-800">{formatCurrency(row.amount)}</td>
                    <td className="p-2.5 text-slate-600">{row.notes}</td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-bold">
                  <td className="p-2.5">Total Estimated Startup Costs</td>
                  <td className="p-2.5 text-right">{formatCurrency(startupTotal)}</td>
                  <td className="p-2.5 text-xs font-normal text-slate-500">Confirm actual supplier quotes</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold text-brand-800 border-b border-slate-200 pb-1.5 mb-3">
            8. Basic Financial Projections (Illustrative Estimates)
          </h2>
          {plan.financial_projections?.disclaimer && (
            <p className="text-xs italic text-slate-600 mb-2">{plan.financial_projections.disclaimer}</p>
          )}
          {(plan.financial_projections?.assumptions?.length ?? 0) > 0 && (
            <ul className="list-disc pl-5 text-sm text-slate-700 mb-3 space-y-1">
              {plan.financial_projections.assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-100 text-left text-xs uppercase text-slate-600">
                  <th className="p-2.5">Period</th>
                  <th className="p-2.5 text-right">Est. Revenue</th>
                  <th className="p-2.5 text-right">Est. Expenses</th>
                  <th className="p-2.5 text-right">Est. Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(plan.financial_projections?.monthly_estimates || []).map((row, idx) => (
                  <tr key={idx}>
                    <td className="p-2.5 font-medium">{row.period}</td>
                    <td className="p-2.5 text-right">{formatCurrency(row.estimated_revenue)}</td>
                    <td className="p-2.5 text-right">{formatCurrency(row.estimated_expenses)}</td>
                    <td className="p-2.5 text-right font-semibold">{formatCurrency(row.estimated_net)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold text-brand-800 border-b border-slate-200 pb-1.5 mb-2">
            9. Risk Analysis &amp; Mitigation
          </h2>
          <p className="text-sm text-slate-700 whitespace-pre-line">{plan.risk_analysis || 'Not yet provided.'}</p>
        </section>

        <section>
          <h2 className="text-base font-bold text-brand-800 border-b border-slate-200 pb-1.5 mb-2">
            10. Assumptions &amp; Verification Notes
          </h2>
          <p className="text-sm text-slate-700 whitespace-pre-line">{plan.assumptions_notes || 'Not yet provided.'}</p>
        </section>

        <div className="pt-4 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{settings.municipal_disclaimer}</span>
          <Link to={`/entrepreneur/plans/${plan.id}`} className="text-brand-700 font-medium inline-flex items-center gap-1 shrink-0 ml-4">
            <Edit3 className="h-3.5 w-3.5" />
            Edit
          </Link>
        </div>
      </article>
    </div>
  );
}
