import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import { ideasApi, publicApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useToast } from '../../contexts/ToastContext';
import type { BusinessCategory } from '../../types';
import { btnPrimary, btnSecondary, inputClass, LoadingSkeleton, PageHeader } from '../../components/ui';

export function BusinessIdeaFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState<BusinessCategory[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);

  const [businessName, setBusinessName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [productsServices, setProductsServices] = useState('');
  const [proposedLocation, setProposedLocation] = useState('');
  const [estimatedCapital, setEstimatedCapital] = useState('');
  const [targetCustomers, setTargetCustomers] = useState('');
  const [businessGoals, setBusinessGoals] = useState('');
  const [status, setStatus] = useState<'draft' | 'submitted'>('submitted');

  useEffect(() => {
    publicApi
      .getCategories()
      .then((list) => {
        setCategories(list);
        if (!isEditing && list.length > 0) {
          setCategoryId(String(list[0].id));
        }
      })
      .catch(() => {});

    if (isEditing && id) {
      ideasApi
        .get(id)
        .then((idea) => {
          setBusinessName(idea.business_name);
          setCategoryId(String(idea.category_id));
          setDescription(idea.description);
          setProductsServices(idea.products_services);
          setProposedLocation(idea.proposed_location);
          setEstimatedCapital(String(idea.estimated_capital));
          setTargetCustomers(idea.target_customers);
          setBusinessGoals(idea.business_goals);
          setStatus(idea.status === 'draft' ? 'draft' : 'submitted');
        })
        .catch((err) => {
          showToast(getErrorMessage(err), 'error');
          navigate('/entrepreneur/ideas');
        })
        .finally(() => setLoading(false));
    }
  }, [id, isEditing, navigate, showToast]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        business_name: businessName.trim(),
        category_id: Number(categoryId),
        description: description.trim(),
        products_services: productsServices.trim(),
        proposed_location: proposedLocation.trim(),
        estimated_capital: Number(estimatedCapital),
        target_customers: targetCustomers.trim(),
        business_goals: businessGoals.trim(),
        status,
      };

      if (isEditing && id) {
        await ideasApi.update(id, payload);
        showToast('Business idea updated.', 'success');
        navigate(`/entrepreneur/ideas/${id}/evaluation`);
      } else {
        const res = await ideasApi.create(payload);
        showToast('Business idea submitted! You can now run an AI evaluation.', 'success');
        navigate(`/entrepreneur/ideas/${res.data.id}/evaluation`);
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={isEditing ? 'Edit Business Idea' : 'Submit a Business Idea'}
        subtitle="Provide clear, realistic details about your concept to get higher-quality AI advisory evaluations."
        actions={
          <Link to="/entrepreneur/ideas" className={btnSecondary}>
            <ArrowLeft className="h-4 w-4" />
            Back to Ideas
          </Link>
        }
      />

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="business_name" className="block text-sm font-medium text-slate-700 mb-1">
                Business Name *
              </label>
              <input
                id="business_name"
                type="text"
                required
                minLength={3}
                maxLength={160}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g., Tagoloan Native Kakanin Hub"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="category_id" className="block text-sm font-medium text-slate-700 mb-1">
                Business Category *
              </label>
              <select
                id="category_id"
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className={inputClass}
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
              Business Concept Description * (min. 20 characters)
            </label>
            <textarea
              id="description"
              rows={4}
              required
              minLength={20}
              maxLength={3000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what the business does, how it operates, and what local need it addresses..."
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="products_services" className="block text-sm font-medium text-slate-700 mb-1">
              Products or Services Offered *
            </label>
            <textarea
              id="products_services"
              rows={3}
              required
              minLength={10}
              maxLength={2000}
              value={productsServices}
              onChange={(e) => setProductsServices(e.target.value)}
              placeholder="List your primary products, service packages, or menu offerings..."
              className={inputClass}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="proposed_location" className="block text-sm font-medium text-slate-700 mb-1">
                Proposed Location in Tagoloan *
              </label>
              <input
                id="proposed_location"
                type="text"
                required
                minLength={3}
                value={proposedLocation}
                onChange={(e) => setProposedLocation(e.target.value)}
                placeholder="e.g., Near Poblacion Public Market, Tagoloan"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="estimated_capital" className="block text-sm font-medium text-slate-700 mb-1">
                Estimated Starting Capital (PHP) *
              </label>
              <input
                id="estimated_capital"
                type="number"
                required
                min={0}
                step="0.01"
                value={estimatedCapital}
                onChange={(e) => setEstimatedCapital(e.target.value)}
                placeholder="35000"
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="target_customers" className="block text-sm font-medium text-slate-700 mb-1">
              Target Customers *
            </label>
            <textarea
              id="target_customers"
              rows={2}
              required
              minLength={10}
              value={targetCustomers}
              onChange={(e) => setTargetCustomers(e.target.value)}
              placeholder="Who are your primary buyers (commuters, households, students, local offices, resellers)?"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="business_goals" className="block text-sm font-medium text-slate-700 mb-1">
              Short-Term &amp; Long-Term Goals *
            </label>
            <textarea
              id="business_goals"
              rows={2}
              required
              minLength={10}
              value={businessGoals}
              onChange={(e) => setBusinessGoals(e.target.value)}
              placeholder="What milestones do you aim to achieve in the first 3 to 12 months?"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Save Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as 'draft' | 'submitted')} className={inputClass}>
              <option value="submitted">Ready for AI Evaluation (Submitted)</option>
              <option value="draft">Save as Draft</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Link to="/entrepreneur/ideas" className={btnSecondary}>
              Cancel
            </Link>
            <button type="submit" disabled={submitting} className={btnPrimary}>
              <Save className="h-4 w-4" />
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Submit Business Idea'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
