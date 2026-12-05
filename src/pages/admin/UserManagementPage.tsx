import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Plus, Search, Shield } from 'lucide-react';
import { adminApi } from '../../api/endpoints';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import type { User, UserRole } from '../../types';
import {
  btnPrimary,
  btnSecondary,
  ConfirmModal,
  formatDate,
  inputClass,
  LoadingSkeleton,
  PageHeader,
} from '../../components/ui';

export function UserManagementPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [toggleTarget, setToggleTarget] = useState<User | null>(null);
  const [toggling, setToggling] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('municipal_personnel');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (search.trim()) params.search = search.trim();
      if (roleFilter) params.role = roleFilter;
      const res = await adminApi.users(params);
      setUsers(res.data || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, showToast]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await adminApi.createUser({ name: name.trim(), email: email.trim(), password, role });
      setName('');
      setEmail('');
      setPassword('');
      setShowCreate(false);
      showToast('User account created.', 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleRoleChange = async (target: User, nextRole: UserRole) => {
    try {
      await adminApi.updateUser(target.id, { role: nextRole });
      showToast(`Updated role for ${target.name}.`, 'success');
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleToggleActive = async () => {
    if (!toggleTarget) return;
    setToggling(true);
    try {
      await adminApi.updateUser(toggleTarget.id, { is_active: !toggleTarget.is_active });
      showToast(`${toggleTarget.name} is now ${!toggleTarget.is_active ? 'active' : 'deactivated'}.`, 'success');
      setToggleTarget(null);
      void load();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User & Role Management"
        subtitle="Create municipal personnel or administrator accounts and manage user access."
        actions={
          <button type="button" onClick={() => setShowCreate((v) => !v)} className={btnPrimary}>
            <Plus className="h-4 w-4" />
            {showCreate ? 'Close Form' : 'Add User Account'}
          </button>
        }
      />

      {showCreate && (
        <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">Create New Account</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input type="text" required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
            <input type="email" required placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            <input type="password" required minLength={8} placeholder="Temporary Password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
            <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={inputClass}>
              <option value="entrepreneur">Entrepreneur</option>
              <option value="municipal_personnel">Municipal Personnel</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCreate(false)} className={btnSecondary}>
              Cancel
            </button>
            <button type="submit" disabled={creating} className={btnPrimary}>
              {creating ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-4 grid sm:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or email..."
            className={`${inputClass} pl-9`}
          />
        </div>
        <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className={inputClass}>
          <option value="">All Roles</option>
          <option value="entrepreneur">Entrepreneur</option>
          <option value="municipal_personnel">Municipal Personnel</option>
          <option value="admin">Administrator</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => {
                const isSelf = u.id === currentUser?.id;
                return (
                  <tr key={u.id}>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 flex items-center gap-1.5">
                        {u.name}
                        {isSelf && <Shield className="h-3.5 w-3.5 text-brand-700" />}
                      </p>
                      <p className="text-xs text-slate-500">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        disabled={isSelf}
                        value={u.role}
                        onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                        className={`${inputClass} py-1.5 text-xs w-44`}
                      >
                        <option value="entrepreneur">Entrepreneur</option>
                        <option value="municipal_personnel">Municipal Personnel</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          u.is_active ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                        }`}
                      >
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">{formatDate(u.last_login_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => setToggleTarget(u)}
                        className={btnSecondary}
                      >
                        {u.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(toggleTarget)}
        title={toggleTarget?.is_active ? 'Deactivate User Account?' : 'Activate User Account?'}
        message={
          toggleTarget?.is_active
            ? `Deactivating "${toggleTarget.name}" (${toggleTarget.email}) will immediately revoke their active sessions and block future sign-ins until reactivated.`
            : `Reactivating "${toggleTarget?.name}" (${toggleTarget?.email}) will restore their access to NegosyoConnect AI.`
        }
        confirmLabel={toggleTarget?.is_active ? 'Deactivate Account' : 'Activate Account'}
        danger={Boolean(toggleTarget?.is_active)}
        loading={toggling}
        onConfirm={handleToggleActive}
        onClose={() => setToggleTarget(null)}
      />
    </div>
  );
}
