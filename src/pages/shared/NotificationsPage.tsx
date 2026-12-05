import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { notificationsApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { AppNotification } from '../../types';
import { btnSecondary, EmptyState, formatDateTime, LoadingSkeleton, PageHeader } from '../../components/ui';

export function NotificationsPage() {
  const { refreshUser } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [onlyUnread, setOnlyUnread] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await notificationsApi.list(onlyUnread ? { unread: 1 } : {});
      setItems(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [onlyUnread, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleMarkRead = async (id: number) => {
    try {
      await notificationsApi.markRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)));
      await refreshUser();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMarkAll = async () => {
    try {
      await notificationsApi.markAllRead();
      showToast('All notifications marked as read.', 'success');
      await load();
      await refreshUser();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on plan reviews, revision requests, training announcements, and assistance responses."
        actions={
          <>
            <button
              type="button"
              onClick={() => setOnlyUnread((v) => !v)}
              className={btnSecondary}
            >
              {onlyUnread ? 'Show All' : 'Unread Only'}
            </button>
            <button type="button" onClick={handleMarkAll} className={btnSecondary}>
              <CheckCheck className="h-4 w-4" />
              Mark All Read
            </button>
          </>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-6 w-6" />}
          title={onlyUnread ? 'No unread notifications' : 'No notifications yet'}
          description="Updates about business plan reviews, assistance requests, and upcoming training programs will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                item.read_at ? 'bg-white border-slate-200' : 'bg-brand-50/40 border-brand-200'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {!item.read_at && <span className="h-2 w-2 rounded-full bg-brand-700" />}
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                </div>
                <p className="text-sm text-slate-600">{item.message}</p>
                <p className="text-xs text-slate-400">{formatDateTime(item.created_at)}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {item.action_url && (
                  <Link to={item.action_url} className={btnSecondary}>
                    Open
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                )}
                {!item.read_at && (
                  <button
                    type="button"
                    onClick={() => handleMarkRead(item.id)}
                    className="text-xs font-medium text-brand-700 hover:underline px-2 py-1"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
