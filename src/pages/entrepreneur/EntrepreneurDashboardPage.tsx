import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  FileText,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Plus,
  Sparkles,
  UserCircle,
} from 'lucide-react';
import { dashboardApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import {
  AdvisoryBanner,
  btnPrimary,
  btnSecondary,
  formatCurrency,
  formatDate,
  LoadingSkeleton,
  PageHeader,
  StatCard,
  StatusBadge,
} from '../../components/ui';

interface EntrepreneurDashboardData {
  counts: {
    ideas: number;
    evaluations: number;
    plans: number;
    submitted_plans: number;
    open_assistance: number;
    registered_trainings: number;
    profile_completion: number;
  };
  recent_ideas: Array<{
    id: number;
    business_name: string;
    category: string | null;
    status: string;
    estimated_capital: number;
    updated_at: string;
  }>;
  recent_plans: Array<{
    id: number;
    title: string;
    status: string;
    current_version: number;
    updated_at: string;
  }>;
  upcoming_trainings: Array<{
    id: number;
    title: string;
    location: string;
    schedule_start: string;
    capacity: number;
  }>;
}

export function EntrepreneurDashboardPage() {
  const { user, settings } = useAuth();
  const { showToast } = useToast();
  const [data, setData] = useState<EntrepreneurDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .entrepreneur()
      .then((res) => setData(res))
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.name || 'Entrepreneur'}`}
        subtitle={`Develop your business ideas and editable plans for ${settings.municipality_name}.`}
        actions={
          <>
            <Link to="/entrepreneur/ideas/new" className={btnPrimary}>
              <Plus className="h-4 w-4" />
              Submit Business Idea
            </Link>
            <Link to="/entrepreneur/plans/generate" className={btnSecondary}>
              <Sparkles className="h-4 w-4" />
              Generate Business Plan
            </Link>
          </>
        }
      />

      {loading || !data ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <>
          {data.counts.profile_completion < 100 && (
            <div className="rounded-xl border border-brand-200 bg-brand-50/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <UserCircle className="h-5 w-5 text-brand-700 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-brand-900">
                    Entrepreneur Profile is {data.counts.profile_completion}% complete
                  </p>
                  <p className="text-xs text-brand-800/80">
                    Add your barangay, skills, business experience, and starting capital to keep your records up to date.
                  </p>
                </div>
              </div>
              <Link to="/entrepreneur/profile" className={btnSecondary}>
                Complete Profile
              </Link>
            </div>
          )}

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Business Ideas"
              value={data.counts.ideas}
              hint={`${data.counts.evaluations} AI evaluations completed`}
              icon={<Lightbulb className="h-5 w-5" />}
            />
            <StatCard
              label="Business Plans"
              value={data.counts.plans}
              hint={`${data.counts.submitted_plans} submitted for guidance`}
              icon={<FileText className="h-5 w-5" />}
            />
            <StatCard
              label="Active Assistance"
              value={data.counts.open_assistance}
              hint="Pending or in-progress requests"
              icon={<HelpCircle className="h-5 w-5" />}
            />
            <StatCard
              label="Trainings Joined"
              value={data.counts.registered_trainings}
              hint="Registered & attended sessions"
              icon={<GraduationCap className="h-5 w-5" />}
            />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Business Ideas</h2>
                <Link to="/entrepreneur/ideas" className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.recent_ideas.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  You have not submitted any business ideas yet. Start by clicking &ldquo;Submit Business Idea&rdquo;.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recent_ideas.map((idea) => (
                    <div key={idea.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/entrepreneur/ideas/${idea.id}/evaluation`}
                          className="text-sm font-medium text-slate-900 hover:text-brand-700 truncate block"
                        >
                          {idea.business_name}
                        </Link>
                        <p className="text-xs text-slate-500">
                          {idea.category || 'General'} &bull; Est. Capital: {formatCurrency(idea.estimated_capital)}
                        </p>
                      </div>
                      <StatusBadge status={idea.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Recent Business Plans</h2>
                <Link to="/entrepreneur/plans" className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1">
                  View all <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              {data.recent_plans.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">
                  No business plans drafted yet. Evaluate an idea and generate an editable initial draft.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {data.recent_plans.map((plan) => (
                    <div key={plan.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          to={`/entrepreneur/plans/${plan.id}`}
                          className="text-sm font-medium text-slate-900 hover:text-brand-700 truncate block"
                        >
                          {plan.title}
                        </Link>
                        <p className="text-xs text-slate-500">
                          Version {plan.current_version} &bull; Updated {formatDate(plan.updated_at)}
                        </p>
                      </div>
                      <StatusBadge status={plan.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {data.upcoming_trainings.length > 0 && (
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Training Programs</h2>
                <Link to="/entrepreneur/trainings" className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1">
                  Browse trainings <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid md:grid-cols-3 gap-4">
                {data.upcoming_trainings.map((t) => (
                  <div key={t.id} className="rounded-lg border border-slate-200 p-4">
                    <p className="text-sm font-semibold text-slate-900">{t.title}</p>
                    <p className="mt-1 text-xs text-slate-600">{t.location}</p>
                    <p className="mt-2 text-xs font-medium text-brand-700">{formatDate(t.schedule_start)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <AdvisoryBanner message={settings.advisory_disclaimer} />
        </>
      )}
    </div>
  );
}
