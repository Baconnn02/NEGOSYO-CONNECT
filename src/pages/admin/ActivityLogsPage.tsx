import { useCallback, useEffect, useState } from 'react';
import { Activity, Search } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { ActivityLog } from '../../types';
import {
  btnSecondary,
  EmptyState,
  formatDateTime,
  inputClass,
  LoadingSkeleton,
  PageHeader,
} from '../../components/ui';

export function ActivityLogsPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = { page };
      if (search.trim()) params.search = search.trim();
      const res = await adminApi.activityLogs(params);
      setLogs(res.data || []);
      setLastPage(res.meta?.last_page || 1);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, page, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & Administrative Activity Logs"
        subtitle="Audit trail of authentication events, AI usage, plan submissions, reviews, and configuration changes."
      />

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Filter by action, description, or user..."
            className={`${inputClass} pl-9`}
          />
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton rows={6} />
      ) : logs.length === 0 ? (
        <EmptyState
          icon={<Activity className="h-6 w-6" />}
          title="No activity logs found"
          description="Recorded security and administrative events will appear here."
        />
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-800 whitespace-nowrap">
                      {log.action}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-slate-800">{log.user?.name || 'System / Guest'}</p>
                      <p className="text-slate-400">{log.user?.role || ''}</p>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{log.description}</td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-500">{log.ip_address || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {lastPage > 1 && (
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Page {page} of {lastPage}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className={btnSecondary}
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page >= lastPage}
                  onClick={() => setPage((p) => p + 1)}
                  className={btnSecondary}
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
