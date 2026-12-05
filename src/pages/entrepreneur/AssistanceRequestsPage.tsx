import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { HelpCircle, Send } from 'lucide-react';
import { assistanceApi, plansApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { AssistanceRequest, BusinessPlan } from '../../types';
import {
  AdvisoryBanner,
  btnPrimary,
  EmptyState,
  formatDateTime,
  inputClass,
  LoadingSkeleton,
  PageHeader,
  StatusBadge,
} from '../../components/ui';

export function AssistanceRequestsPage() {
  const { settings } = useAuth();
  const { showToast } = useToast();

  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [plans, setPlans] = useState<BusinessPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [requestType, setRequestType] = useState('business_guidance');
  const [businessPlanId, setBusinessPlanId] = useState('');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [reqRes, planRes] = await Promise.all([
        assistanceApi.list(),
        plansApi.list({ per_page: 50 }),
      ]);
      setRequests(reqRes.data || []);
      setPlans(planRes.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await assistanceApi.create({
        business_plan_id: businessPlanId ? Number(businessPlanId) : null,
        request_type: requestType,
        subject: subject.trim(),
        details: details.trim(),
      });
      setSubject('');
      setDetails('');
      setBusinessPlanId('');
      showToast('Assistance request submitted.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assistance Requests"
        subtitle="Request optional entrepreneurship guidance, mentoring questions, or training inquiries."
      />

      <AdvisoryBanner title="Advisory Support Scope" message={settings.municipal_disclaimer} variant="info" />

      <div className="grid lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-slate-900">New Assistance Request</h2>
          {!settings.assistance_requests_enabled && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3">
              Assistance submissions are currently paused in platform settings.
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Request Type</label>
            <select value={requestType} onChange={(e) => setRequestType(e.target.value)} className={inputClass}>
              <option value="business_guidance">General Business Guidance</option>
              <option value="plan_review">Business Plan Question</option>
              <option value="training_inquiry">Training / Workshop Inquiry</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Related Business Plan (Optional)</label>
            <select value={businessPlanId} onChange={(e) => setBusinessPlanId(e.target.value)} className={inputClass}>
              <option value="">None selected</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Subject *</label>
            <input
              type="text"
              required
              minLength={5}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your question"
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Details *</label>
            <textarea
              rows={4}
              required
              minLength={15}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Describe what guidance or clarification you need..."
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={submitting || !settings.assistance_requests_enabled}
            className={`${btnPrimary} w-full`}
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Your Request History</h2>
          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : requests.length === 0 ? (
            <EmptyState
              icon={<HelpCircle className="h-6 w-6" />}
              title="No assistance requests yet"
              description="Submit a question using the form whenever you need advisory guidance on planning or trainings."
            />
          ) : (
            requests.map((req) => (
              <div key={req.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{req.subject}</h3>
                    <p className="text-xs text-slate-500">
                      {req.request_type.replace('_', ' ')} &bull; Submitted {formatDateTime(req.created_at)}
                    </p>
                  </div>
                  <StatusBadge status={req.status} />
                </div>
                <p className="text-sm text-slate-700">{req.details}</p>
                {req.response_notes && (
                  <div className="rounded-lg bg-brand-50 border border-brand-200 p-3 text-sm text-brand-900">
                    <span className="font-semibold block text-xs mb-0.5">
                      Response ({req.assignee?.name || 'Personnel'}):
                    </span>
                    {req.response_notes}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
