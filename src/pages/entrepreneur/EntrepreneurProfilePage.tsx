import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, Save, UserCheck } from 'lucide-react';
import { authApi, profileApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { btnPrimary, inputClass, LoadingSkeleton, PageHeader } from '../../components/ui';

export function EntrepreneurProfilePage() {
  const { user, settings, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Account fields
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');

  // Profile fields
  const [phone, setPhone] = useState('');
  const [barangay, setBarangay] = useState('');
  const [addressDetails, setAddressDetails] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [interestsText, setInterestsText] = useState('');
  const [experience, setExperience] = useState('');
  const [availableCapital, setAvailableCapital] = useState('');
  const [educationLevel, setEducationLevel] = useState('');

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    profileApi
      .get()
      .then((profile) => {
        setPhone(profile.phone || '');
        setBarangay(profile.barangay || '');
        setAddressDetails(profile.address_details || '');
        setSkillsText((profile.skills || []).join(', '));
        setInterestsText((profile.interests || []).join(', '));
        setExperience(profile.business_experience || '');
        setAvailableCapital(profile.available_capital !== null ? String(profile.available_capital) : '');
        setEducationLevel(profile.education_level || '');
      })
      .catch((err) => showToast(getErrorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const skills = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const interests = interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await profileApi.update({
        phone: phone.trim() || null,
        barangay: barangay || null,
        address_details: addressDetails.trim() || null,
        skills,
        interests,
        business_experience: experience.trim() || null,
        available_capital: availableCapital !== '' ? Number(availableCapital) : null,
        education_level: educationLevel.trim() || null,
      });
      await refreshUser();
      showToast('Entrepreneur profile saved.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveAccount = async (e: FormEvent) => {
    e.preventDefault();
    setSavingAccount(true);
    try {
      await authApi.updateAccount({ name: name.trim(), email: email.trim() });
      await refreshUser();
      showToast('Account information updated.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleSavePassword = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPassword(true);
    try {
      await authApi.updatePassword({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Entrepreneur Profile & Account"
        subtitle="Manage your personal entrepreneurship profile, barangay details, and account security."
      />

      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSaveProfile}
            className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900">Entrepreneur Profile Details</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Barangay ({settings.municipality_name})</label>
                <select value={barangay} onChange={(e) => setBarangay(e.target.value)} className={inputClass}>
                  <option value="">Select barangay</option>
                  {settings.barangays.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mobile Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0917-000-0000"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Purok / Street Address</label>
              <input
                type="text"
                value={addressDetails}
                onChange={(e) => setAddressDetails(e.target.value)}
                placeholder="Purok 2, Poblacion, Tagoloan"
                className={inputClass}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Available Starting Capital (PHP)</label>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  value={availableCapital}
                  onChange={(e) => setAvailableCapital(e.target.value)}
                  placeholder="35000"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Educational Background</label>
                <input
                  type="text"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  placeholder="e.g., High School, Vocational, College"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Skills (comma-separated)</label>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Cooking, Bookkeeping, Sales, Tailoring"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Business Interests (comma-separated)</label>
              <input
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                placeholder="Food & Beverage, Online Selling, Agriculture"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Prior Business or Work Experience</label>
              <textarea
                rows={4}
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Describe any past experience running or helping in a small business..."
                className={inputClass}
              />
            </div>

            <button type="submit" disabled={savingProfile} className={btnPrimary}>
              <Save className="h-4 w-4" />
              {savingProfile ? 'Saving Profile...' : 'Save Profile'}
            </button>
          </form>

          <div className="space-y-6">
            <form onSubmit={handleSaveAccount} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Account Details</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
              </div>
              <button type="submit" disabled={savingAccount} className={`${btnPrimary} w-full`}>
                <UserCheck className="h-4 w-4" />
                {savingAccount ? 'Updating...' : 'Update Account'}
              </button>
            </form>

            <form onSubmit={handleSavePassword} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button type="submit" disabled={savingPassword} className={`${btnPrimary} w-full`}>
                <KeyRound className="h-4 w-4" />
                {savingPassword ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
