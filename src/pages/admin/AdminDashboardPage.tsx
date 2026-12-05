import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  FileText,
  FolderKanban,
  Lightbulb,
  Settings,
  Sparkles,
  Users,
} from 'lucide-react';
import { dashboardApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { ActivityLog } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  formatDateTime,
  LoadingSkeleton,
  PageHeader,
  StatCard,
} from '../../components/ui';

interface AdminDashboardData {
  counts: {
    total_users: number;
    active_users: number;
    entrepreneurs: number;
    municipal_personnel: number;
    admins: number;
    business_ideas: number;
    ai_evaluations: number;
    business_plans: number;
    active_categories: number;
    training_programs: number;
  };
  monthly_trend: Array<{ month: string; ideas: number; plans: number; evaluations: number }>;
  recent_activity: ActivityLog[];
}

export function AdminDashboardPage() {
  const { showToast } = useToast();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardApi
      .admin()
      .then(setData)
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  if (loading || !data) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Administrator Dashboard"
        subtitle="System overview, role counts, platform activity, and governance controls."
        actions={
          <>
            <Link to="/admin/users" className={btnPrimary}>
              <Users className="h-4 w-4" />
              Manage Users
            </Link>
            <Link to="/admin/settings" className={btnSecondary}>
              <Settings className="h-4 w-4" />
              Platform Settings
            </Link>
          </>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Accounts"
          value={data.counts.total_users}
          hint={`${data.counts.entrepreneurs} entrepreneurs • ${data.counts.municipal_personnel} municipal • ${data.counts.admins} admins`}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Business Ideas"
          value={data.counts.business_ideas}
          hint={`${data.counts.active_categories} active categories`}
          icon={<Lightbulb className="h-5 w-5" />}
        />
        <StatCard
          label="AI Evaluations"
          value={data.counts.ai_evaluations}
          hint="Completed Gemini evaluations"
          icon={<Sparkles className="h-5 w-5" />}
        />
        <StatCard
          label="Business Plans"
          value={data.counts.business_plans}
          hint={`${data.counts.training_programs} training programs`}
          icon={<FileText className="h-5 w-5" />}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">6-Month Usage Trend</h2>
            <FolderKanban className="h-4 w-4 text-slate-400" />
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">Month</th>
                <th className="px-3 py-2 text-right">Ideas</th>
                <th className="px-3 py-2 text-right">Evaluations</th>
                <th className="px-3 py-2 text-right">Plans</th>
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

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900">Recent Security &amp; Admin Activity</h2>
            <Link to="/admin/activity-logs" className="text-xs font-medium text-brand-700 hover:underline inline-flex items-center gap-1">
              <Activity className="h-3.5 w-3.5" />
              View All
            </Link>
          </div>
          {data.recent_activity.length === 0 ? (
            <p className="text-sm text-slate-500">No activity recorded yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recent_activity.map((log) => (
                <div key={log.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-brand-800">{log.action}</span>
                    <span className="text-slate-400">{formatDateTime(log.created_at)}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5">{log.description}</p>
                  <p className="text-slate-400">{log.user?.name || 'Guest / System'}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
