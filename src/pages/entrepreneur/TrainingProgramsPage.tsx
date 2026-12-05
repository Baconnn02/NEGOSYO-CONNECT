import { useCallback, useEffect, useState } from 'react';
import { Calendar, GraduationCap, MapPin, Users } from 'lucide-react';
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
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function TrainingProgramsPage() {
  const { showToast } = useToast();
  const [tab, setTab] = useState<'browse' | 'history'>('browse');
  const [programs, setPrograms] = useState<TrainingProgram[]>([]);
  const [history, setHistory] = useState<TrainingRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [cancelTarget, setCancelTarget] = useState<TrainingProgram | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [progRes, histRes] = await Promise.all([
        trainingsApi.list(),
        trainingsApi.myRegistrations(),
      ]);
      setPrograms(progRes.data || []);
      setHistory(histRes || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleRegister = async (id: number) => {
    setBusyId(id);
    try {
      const res = await trainingsApi.register(id);
      showToast(res.message, 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setBusyId(cancelTarget.id);
    try {
      const res = await trainingsApi.cancel(cancelTarget.id);
      showToast(res.message, 'info');
      setCancelTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Training Programs & Workshops"
        subtitle="Explore entrepreneurship seminars, register for sessions, and view your attendance history."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setTab('browse')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'browse' ? 'bg-brand-700 text-white' : 'text-slate-600'
              }`}
            >
              Available Trainings
            </button>
            <button
              type="button"
              onClick={() => setTab('history')}
              className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                tab === 'history' ? 'bg-brand-700 text-white' : 'text-slate-600'
              }`}
            >
              My Participation ({history.length})
            </button>
          </div>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : tab === 'browse' ? (
        programs.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="h-6 w-6" />}
            title="No published training programs yet"
            description="Check back soon for upcoming Tagoloan entrepreneurship seminars and livelihood workshops."
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {programs.map((prog) => {
              const myReg = prog.my_registration;
              const isRegistered = myReg && myReg.status !== 'cancelled';

              return (
                <div key={prog.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold text-slate-900">{prog.title}</h3>
                      <StatusBadge status={prog.status} />
                    </div>
                    <p className="text-sm text-slate-600 leading-relaxed">{prog.description}</p>
                    <div className="space-y-1 pt-2 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-brand-700" />
                        {formatDateTime(prog.schedule_start)} &ndash; {formatDateTime(prog.schedule_end)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-brand-700" />
                        {prog.location}
                        {prog.trainer_name ? ` • Facilitator: ${prog.trainer_name}` : ''}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-brand-700" />
                        {prog.registered_count} / {prog.capacity} enrolled ({prog.slots_remaining} slots left)
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    {isRegistered ? (
                      <>
                        <StatusBadge status={myReg.status} />
                        {myReg.status === 'registered' && (
                          <button
                            type="button"
                            disabled={busyId === prog.id}
                            onClick={() => setCancelTarget(prog)}
                            className={btnSecondary}
                          >
                            Cancel Registration
                          </button>
                        )}
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === prog.id || prog.status !== 'published' || prog.slots_remaining <= 0}
                        onClick={() => handleRegister(prog.id)}
                        className={btnPrimary}
                      >
                        {prog.slots_remaining <= 0 ? 'Full Capacity' : 'Register Now'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : history.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="No participation history yet"
          description="Register for a training program to track your attendance records here."
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Training Program</th>
                <th className="px-4 py-3">Schedule</th>
                <th className="px-4 py-3">Venue</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.map((reg) => (
                <tr key={reg.id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{reg.training_program?.title || 'N/A'}</td>
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(reg.training_program?.schedule_start)}</td>
                  <td className="px-4 py-3 text-slate-600">{reg.training_program?.location || '—'}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={reg.status} />
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">{reg.notes || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel Training Registration?"
        message={`Are you sure you want to cancel your registration for "${cancelTarget?.title}"? Your reserved seat will be released to other entrepreneurs.`}
        confirmLabel="Yes, Cancel Registration"
        danger
        loading={cancelTarget !== null && busyId === cancelTarget.id}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
      />
    </div>
  );
}
