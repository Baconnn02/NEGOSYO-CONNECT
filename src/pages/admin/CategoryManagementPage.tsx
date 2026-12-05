import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { adminApi, publicApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessCategory } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  inputClass,
  LoadingSkeleton,
  PageHeader,
} from '../../components/ui';

export function CategoryManagementPage() {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<BusinessCategory | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await publicApi.getCategories(true);
      setCategories(list);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminApi.createCategory({
        name: name.trim(),
        description: description.trim() || null,
        sort_order: Number(sortOrder) || 0,
      });
      setName('');
      setDescription('');
      setSortOrder('0');
      showToast('Business category added.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (cat: BusinessCategory) => {
    try {
      await adminApi.updateCategory(cat.id, { is_active: !cat.is_active });
      showToast(`Category "${cat.name}" ${!cat.is_active ? 'activated' : 'deactivated'}.`, 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteCategory(deleteTarget.id);
      showToast('Category deleted.', 'success');
      setDeleteTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business Category Management"
        subtitle="Configure available small business categories for entrepreneur submissions."
      />

      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Add Business Category</h2>
        <div className="grid sm:grid-cols-12 gap-3">
          <input
            type="text"
            required
            placeholder="Category Name (e.g., Tourism & Homestay)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`${inputClass} sm:col-span-4`}
          />
          <input
            type="text"
            placeholder="Short description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={`${inputClass} sm:col-span-5`}
          />
          <input
            type="number"
            min={0}
            placeholder="Order"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className={`${inputClass} sm:col-span-1`}
          />
          <button type="submit" disabled={saving} className={`${btnPrimary} sm:col-span-2`}>
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3 text-right">Ideas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {categories.map((cat) => (
                <tr key={cat.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{cat.name}</td>
                  <td className="px-4 py-3 text-slate-600">{cat.description || '—'}</td>
                  <td className="px-4 py-3 text-right">{cat.ideas_count ?? 0}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        cat.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {cat.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button type="button" onClick={() => handleToggle(cat)} className={btnSecondary}>
                        {cat.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        aria-label="Delete category"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category?"
        message={`Delete "${deleteTarget?.name}"? Categories already linked to business ideas cannot be deleted and should be deactivated instead.`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
