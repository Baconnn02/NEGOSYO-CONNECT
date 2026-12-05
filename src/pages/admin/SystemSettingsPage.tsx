import { useEffect, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { SystemSettingItem } from '../../types';
import { btnPrimary, inputClass, LoadingSkeleton, PageHeader } from '../../components/ui';

export function SystemSettingsPage() {
  const { setPublicSettings } = useAuth();
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SystemSettingItem[]>([]);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminApi
      .settings()
      .then((list) => {
        setSettings(list);
        const map: Record<string, unknown> = {};
        list.forEach((s) => {
          map[s.key] = s.value;
        });
        setValues(map);
      })
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = settings.map((s) => ({ key: s.key, value: values[s.key] }));
      const res = await adminApi.updateSettings(payload);
      if (res.public_settings) {
        setPublicSettings(res.public_settings);
      }
      showToast(res.message, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Platform & Municipal Workflow Settings"
        subtitle="Configure optional municipal guidance workflows, disclaimers, and daily AI rate limits without code changes."
      />

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          {settings.map((setting) => {
            const val = values[setting.key];
            return (
              <div key={setting.key} className="pb-4 border-b border-slate-100 last:border-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <label className="block text-sm font-semibold text-slate-900">
                      {setting.key.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </label>
                    {setting.description && (
                      <p className="text-xs text-slate-500 mt-0.5">{setting.description}</p>
                    )}
                  </div>
                  {setting.value_type === 'boolean' && (
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setValues((prev) => ({ ...prev, [setting.key]: e.target.checked }))}
                      className="h-5 w-5 rounded border-slate-300 text-brand-700 cursor-pointer"
                    />
                  )}
                </div>

                {setting.value_type === 'integer' && (
                  <input
                    type="number"
                    min={1}
                    value={String(val ?? '')}
                    onChange={(e) => setValues((prev) => ({ ...prev, [setting.key]: Number(e.target.value) }))}
                    className={`${inputClass} mt-2 max-w-xs`}
                  />
                )}

                {setting.value_type === 'string' && (
                  <textarea
                    rows={String(val ?? '').length > 90 ? 3 : 2}
                    value={String(val ?? '')}
                    onChange={(e) => setValues((prev) => ({ ...prev, [setting.key]: e.target.value }))}
                    className={`${inputClass} mt-2`}
                  />
                )}
              </div>
            );
          })}

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className={btnPrimary}>
              <Save className="h-4 w-4" />
              {saving ? 'Saving Settings...' : 'Save System Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
