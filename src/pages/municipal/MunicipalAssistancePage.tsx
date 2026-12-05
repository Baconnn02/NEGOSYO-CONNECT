import { useCallback, useEffect, useState } from 'react';
import { HelpCircle, Save } from 'lucide-react';
import { assistanceApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { AssistanceRequest } from '../../types';
import {
  btnPrimary,
  EmptyState,
  formatDateTime,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function MunicipalAssistancePage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<AssistanceRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<number, { status: string; response_notes: string }>>({});
  const [savingId, setSavingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await assistanceApi.list(statusFilter ? { status: statusFilter } : {});
      const list = res.data || [];
      setItems(list);
      const map: Record<number, { status: string; response_notes: string }> = {};
      list.forEach((item) => {
        map[item.id] = { status: item.status, response_notes: item.response_notes || '' };
      });
      setEditing(map);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSave = async (id: number) => {
    const draft = editing[id];
    if (!draft) return;
    setSavingId(id);
    try {
      await assistanceApi.update(id, draft);
      showToast('Assistance request updated and entrepreneur notified.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Entrepreneur Assistance Requests"
        subtitle="Respond to entrepreneurship inquiries, guidance questions, and training requests."
        actions={
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} w-48`}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<HelpCircle className="h-6 w-6" />}
          title="No assistance requests found"
          description="Entrepreneur support inquiries will appear here."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const draft = editing[item.id] || { status: item.status, response_notes: '' };
            return (
              <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-semibold text-slate-900">{item.subject}</h3>
                    <p className="text-xs text-slate-500">
                      From: <strong>{item.requester?.name || 'N/A'}</strong> ({item.requester?.barangay || 'Unspecified'}) &bull;{' '}
                      {formatDateTime(item.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </div>
                <p className="text-sm text-slate-700">{item.details}</p>

                <div className="grid sm:grid-cols-12 gap-3 pt-3 border-t border-slate-100">
                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Status</label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        setEditing((prev) => ({ ...prev, [item.id]: { ...draft, status: e.target.value } }))
                      }
                      className={inputClass}
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </div>
                  <div className="sm:col-span-7">
                    <label className="block text-xs font-medium text-slate-600 mb-1">Response / Guidance Notes</label>
                    <input
                      type="text"
                      value={draft.response_notes}
                      onChange={(e) =>
                        setEditing((prev) => ({ ...prev, [item.id]: { ...draft, response_notes: e.target.value } }))
                      }
                      placeholder="Write a helpful response..."
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2 flex items-end">
                    <button
                      type="button"
                      disabled={savingId === item.id}
                      onClick={() => handleSave(item.id)}
                      className={`${btnPrimary} w-full`}
                    >
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
