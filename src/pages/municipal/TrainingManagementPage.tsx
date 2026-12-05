import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { GraduationCap, Plus, Trash2, Users, X } from 'lucide-react';
import { trainingsApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { TrainingProgram, TrainingRegistration } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  EmptyState,
  formatDateTime,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function TrainingManagementPage() {
  const { showToast } = useToast();
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // Create/Edit form state
  const [editId, setEditId] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [location, setLocation] = useState('');
  const [scheduleStart, setScheduleStart] = useState('');
  const [scheduleEnd, setScheduleEnd] = useState('');
  const [capacity, setCapacity] = useState('35');
  const [status, setStatus] = useState('published');

  // Roster modal
  const [rosterProgram, setRosterProgram] = useState<TrainingProgram | null>(null);
  const [roster, setRoster] = useState<TrainingRegistration[]>([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TrainingProgram | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await trainingsApi.list({ per_page: 50 });
      setPrograms(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const resetForm = () => {
    setEditId(null);
    setTitle('');
    setDescription('');
    setTrainerName('');
    setLocation('');
    setScheduleStart('');
    setScheduleEnd('');
    setCapacity('35');
    setStatus('published');
  };

  const openEdit = (p: TrainingProgram) => {
    setEditId(p.id);
    setTitle(p.title);
    setDescription(p.description);
    setTrainerName(p.trainer_name || '');
    setLocation(p.location);
    setScheduleStart(p.schedule_start ? p.schedule_start.slice(0, 16) : '');
    setScheduleEnd(p.schedule_end ? p.schedule_end.slice(0, 16) : '');
    setCapacity(String(p.capacity));
    setStatus(p.status);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        trainer_name: trainerName.trim() || null,
        location: location.trim(),
        schedule_start: scheduleStart,
        schedule_end: scheduleEnd,
        capacity: Number(capacity),
        status,
      };
      if (editId) {
        await trainingsApi.update(editId, payload);
        showToast('Training program updated.', 'success');
      } else {
        await trainingsApi.create(payload);
        showToast('Training program published.', 'success');
      }
      resetForm();
      setShowForm(false);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const openRoster = async (program: TrainingProgram) => {
    setRosterProgram(program);
    setLoadingRoster(true);
    try {
      const data = await trainingsApi.registrations(program.id);
      setRoster(data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleAttendanceChange = async (regId: number, nextStatus: string) => {
    if (!rosterProgram) return;
    try {
      const res = await trainingsApi.updateAttendance(rosterProgram.id, regId, { status: nextStatus });
      setRoster((prev) => prev.map((r) => (r.id === regId ? res.data : r)));
      showToast('Attendance status updated.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await trainingsApi.remove(deleteTarget.id);
      showToast('Training program deleted.', 'success');
      setDeleteTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training Program Management"
        subtitle="Announce entrepreneurship seminars, manage capacities, and record participant attendance."
        actions={
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm((v) => !v);
            }}
            className={btnPrimary}
          >
            <Plus className="h-4 w-4" />
            {showForm ? 'Close Form' : 'Create Training'}
          </button>
        }
      />

      {showForm && (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            {editId ? 'Edit Training Program' : 'New Training Announcement'}
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Program Title *</label>
              <input type="text" required minLength={5} value={title} onChange={(e) => setTitle(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Facilitator / Trainer</label>
              <input type="text" value={trainerName} onChange={(e) => setTrainerName(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Description *</label>
            <textarea rows={3} required minLength={15} value={description} onChange={(e) => setDescription(e.target.value)} className={inputClass} />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Venue / Location *</label>
              <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Start Date &amp; Time *</label>
              <input type="datetime-local" required value={scheduleStart} onChange={(e) => setScheduleStart(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">End Date &amp; Time *</label>
              <input type="datetime-local" required value={scheduleEnd} onChange={(e) => setScheduleEnd(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Capacity *</label>
              <input type="number" required min={1} max={1000} value={capacity} onChange={(e) => setCapacity(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
                <option value="published">Published (Notifies Entrepreneurs)</option>
                <option value="draft">Draft</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowForm(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={btnPrimary}>
              {saving ? 'Saving...' : editId ? 'Update Program' : 'Publish Program'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : programs.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="No training programs created yet"
          description="Create your first entrepreneurship workshop or seminar announcement."
        />
      ) : (
        <div className="space-y-4">
          {programs.map((prog) => (
            <div key={prog.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-slate-900">{prog.title}</h3>
                  <StatusBadge status={prog.status} />
                </div>
                <p className="text-xs text-slate-600">
                  {formatDateTime(prog.schedule_start)} &bull; {prog.location} &bull; {prog.registered_count}/{prog.capacity} enrolled
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={() => openRoster(prog)} className={btnPrimary}>
                  <Users className="h-3.5 w-3.5" />
                  Attendance ({prog.registered_count})
                </button>
                <button type="button" onClick={() => openEdit(prog)} className={btnSecondary}>
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(prog)}
                  className="inline-flex items-center rounded-lg border border-rose-200 px-3 py-2 text-rose-700 hover:bg-rose-50 cursor-pointer"
                  aria-label="Delete training"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Attendance Modal */}
      {rosterProgram && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white shadow-xl border border-slate-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h3 className="text-base font-semibold text-slate-900">{rosterProgram.title}</h3>
                <p className="text-xs text-slate-500">Participant Roster &amp; Attendance Tracking</p>
              </div>
              <button type="button" onClick={() => setRosterProgram(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto">
              {loadingRoster ? (
                <LoadingSkeleton rows={3} />
              ) : roster.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">No participants registered yet.</p>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="p-2.5">Participant</th>
                      <th className="p-2.5">Barangay</th>
                      <th className="p-2.5">Registered</th>
                      <th className="p-2.5">Attendance Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {roster.map((reg) => (
                      <tr key={reg.id}>
                        <td className="p-2.5">
                          <p className="font-medium text-slate-900">{reg.participant?.name}</p>
                          <p className="text-xs text-slate-500">{reg.participant?.email}</p>
                        </td>
                        <td className="p-2.5 text-slate-600">{reg.participant?.barangay || '—'}</td>
                        <td className="p-2.5 text-xs text-slate-500">{formatDateTime(reg.registered_at)}</td>
                        <td className="p-2.5">
                          <select
                            value={reg.status}
                            onChange={(e) => handleAttendanceChange(reg.id, e.target.value)}
                            className={`${inputClass} py-1.5 text-xs`}
                          >
                            <option value="registered">Registered</option>
                            <option value="attended">Attended</option>
                            <option value="absent">Absent</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Training Program?"
        message={`Delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
