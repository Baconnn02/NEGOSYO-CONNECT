import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  ClipboardCheck,
  GraduationCap,
  HelpCircle,
  Users,
} from 'lucide-react';
import { municipalApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  formatDate,
  LoadingSkeleton,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui';

interface MunicipalDashboardData {
  counts: {
    submitted_for_guidance: number;
    under_review: number;
    revision_requested: number;
    guidance_provided: number;
    closed_plans: number;
    open_assistance_requests: number;
    published_trainings: number;
    total_entrepreneurs: number;
  };
  ideas_by_category: Array<{ name: string; total: number }>;
  entrepreneurs_by_barangay: Array<{ barangay: string; total: number }>;
  monthly_trend: Array<{ month: string; ideas: number; plans: number; evaluations: number }>;
  recent_submissions: Array<{
    id: number;
    title: string;
    status: string;
    entrepreneur: string | null;
    barangay: string | null;
    category: string | null;
    submitted_at: string | null;
  }>;
}

export function MunicipalDashboardPage() {
  const { settings } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<MunicipalDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    municipalApi
      .dashboard()
      .then(setData)
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading || !data) return <LoadingSkeleton rows={5} />;

  const maxCat = Math.max(1, ...data.ideas_by_category.map((c) => Number(c.total)));
  const maxBrgy = Math.max(1, ...data.entrepreneurs_by_barangay.map((b) => Number(b.total)));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Municipal Personnel Dashboard"
        subtitle={`Live entrepreneurship guidance overview for ${settings.municipality_name}.`}
        actions={
          <>
            <Link to="/municipal/reviews" className={btnPrimary}>
              <ClipboardCheck className="h-4 w-4" />
              Review Queue
            </Link>
            <Link to="/municipal/reports" className={btnSecondary}>
              <BarChart3 className="h-4 w-4" />
              View Reports
            </Link>
          </>
        }
      />

      <AdvisoryBanner title="Advisory Role Reminder" message={settings.municipal_disclaimer} variant="info" />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Awaiting Guidance"
          value={data.counts.submitted_for_guidance + data.counts.under_review}
          hint={`${data.counts.submitted_for_guidance} submitted • ${data.counts.under_review} under review`}
          icon={<ClipboardCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Guidance Provided"
          value={data.counts.guidance_provided}
          hint={`${data.counts.revision_requested} revision requested`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Open Assistance"
          value={data.counts.open_assistance_requests}
          hint="Pending & in-progress inquiries"
          icon={<HelpCircle className="h-5 w-5" />}
        />
        <StatCard
          label="Published Trainings"
          value={data.counts.published_trainings}
          hint={`${data.counts.total_entrepreneurs} active entrepreneurs`}
          icon={<GraduationCap className="h-5 w-5" />}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Ideas by Business Category</h2>
          {data.ideas_by_category.length === 0 ? (
            <p className="text-sm text-slate-500">No business ideas recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.ideas_by_category.map((row) => (
                <div key={row.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{row.name}</span>
                    <span className="text-slate-600">{row.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-brand-600"
                      style={{ width: `${Math.round((Number(row.total) / maxCat) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Entrepreneurs by Barangay</h2>
          {data.entrepreneurs_by_barangay.length === 0 ? (
            <p className="text-sm text-slate-500">No barangay profile data recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {data.entrepreneurs_by_barangay.map((row) => (
                <div key={row.barangay}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{row.barangay}</span>
                    <span className="text-slate-600">{row.total}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500"
                      style={{ width: `${Math.round((Number(row.total) / maxBrgy) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-semibold text-slate-900 mb-3">6-Month Platform Activity Trend</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Month</th>
                <th className="px-3 py-2 text-right">Ideas Submitted</th>
                <th className="px-3 py-2 text-right">AI Evaluations</th>
                <th className="px-3 py-2 text-right">Plans Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.monthly_trend.map((m) => (
                <tr key={m.month}>
                  <td className="px-3 py-2 font-medium text-slate-800">{m.month}</td>
                  <td className="px-3 py-2 text-right">{m.ideas}</td>
                  <td className="px-3 py-2 text-right">{m.evaluations}</td>
                  <td className="px-3 py-2 text-right">{m.plans}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900">Recent Plan Submissions</h2>
          <Link to="/municipal/reviews" className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1">
            Open full queue <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {data.recent_submissions.length === 0 ? (
          <p className="text-sm text-slate-500">No business plans submitted for municipal guidance yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recent_submissions.map((item) => (
              <div key={item.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Link to={`/municipal/reviews/${item.id}`} className="text-sm font-medium text-slate-900 hover:text-brand-700">
                    {item.title}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.entrepreneur || 'Unknown'} &bull; {item.barangay || 'Unspecified barangay'} &bull; Submitted {formatDate(item.submitted_at)}
                  </p>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
