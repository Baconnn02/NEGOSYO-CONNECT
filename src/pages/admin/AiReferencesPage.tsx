import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { AiReferenceDocument } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  EmptyState,
  inputClass,
  LoadingSkeleton,
  PageHeader,
} from '../../components/ui';

export function AiReferencesPage() {
  const { showToast } = useToast();
  const [docs, setDocs] = useState<AiReferenceDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('general');
  const [sourceRef, setSourceRef] = useState('');
  const [content, setContent] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<AiReferenceDocument | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setDocs(await adminApi.aiReferences());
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
      await adminApi.createAiReference({
        title: title.trim(),
        category: category.trim(),
        source_reference: sourceRef.trim() || null,
        content: content.trim(),
        is_active: true,
      });
      setTitle('');
      setSourceRef('');
      setContent('');
      showToast('Approved AI reference document added.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (doc: AiReferenceDocument) => {
    try {
      await adminApi.updateAiReference(doc.id, { is_active: !doc.is_active });
      showToast('Reference status updated.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteAiReference(deleteTarget.id);
      showToast('AI reference removed.', 'success');
      setDeleteTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Approved AI Reference Information"
        subtitle="Maintain verified, general MSME guidance notes included in Gemini prompts so AI avoids inventing local policies."
      />

      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Add Approved Reference Note</h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input type="text" required minLength={3} placeholder="Title *" value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
          <input type="text" required placeholder="Topic / Category (e.g., planning, food)" value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass} />
          <input type="text" placeholder="Source Reference (Optional)" value={sourceRef} onChange={(e) => setSourceRef(e.target.value)} className={inputClass} />
        </div>
        <textarea
          rows={3}
          required
          minLength={20}
          placeholder="Verified factual note or general guidance checklist (avoid unverified fees or private info)..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={inputClass}
        />
        <div className="flex justify-end">
          <button type="submit" disabled={saving} className={btnPrimary}>
            <Plus className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Reference Note'}
          </button>
        </div>
      </form>

      {loading ? (
        <LoadingSkeleton rows={3} />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="No AI reference notes yet"
          description="Add verified general guidance notes to help ground Gemini evaluations responsibly."
        />
      ) : (
        <div className="space-y-3">
          {docs.map((doc) => (
            <div key={doc.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{doc.title}</h3>
                  <p className="text-xs text-slate-500">
                    Category: {doc.category} {doc.source_reference ? `• Source: ${doc.source_reference}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => handleToggle(doc)} className={btnSecondary}>
                    {doc.is_active ? 'Active (Disable)' : 'Disabled (Enable)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(doc)}
                    className="rounded-lg border border-rose-200 p-2 text-rose-700 hover:bg-rose-50 cursor-pointer"
                    aria-label="Delete reference"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">{doc.content}</p>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete AI Reference?"
        message={`Remove "${deleteTarget?.title}" from approved AI references?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
