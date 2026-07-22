import React, { useState, useEffect } from 'react';
import { apiRequest } from '../api/apiClient';
import { User, UserRole } from '../types';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/common/Badge';
import { Modal } from '../components/common/Modal';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { UserCheck, Shield, Plus, Mail, Calendar, User as UserIcon } from 'lucide-react';

export const UsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'SALES' as UserRole
  });
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/users');
      setUsers(res.users);
    } catch (err: any) {
      showToast(err.message || 'Failed to fetch user accounts', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    try {
      await apiRequest(`/users/${userId}/role`, {
        method: 'PATCH',
        body: { role: newRole }
      });
      showToast(`User role updated to ${newRole}`, 'success');
      fetchUsers();
    } catch (err: any) {
      showToast(err.message || 'Failed to update user role', 'error');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      showToast('Please fill all fields', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      await apiRequest('/users', {
        method: 'POST',
        body: formData
      });
      showToast(`User account created for ${formData.name}!`, 'success');
      setIsModalOpen(false);
      fetchUsers();
    } catch (err: any) {
      showToast(err.message || 'Failed to create user account', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const getRoleVariant = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'admin';
      case 'SALES': return 'sales';
      case 'WAREHOUSE': return 'warehouse';
      case 'ACCOUNTS': return 'accounts';
      default: return 'lead';
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-purple-400" />
            RBAC User Access Control
          </h1>
          <p className="text-sm text-gray-400">Admin management of team permissions and staff roles</p>
        </div>

        <button
          onClick={() => {
            setFormData({ name: '', email: '', password: '', role: 'SALES' });
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm shadow-glow-indigo transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create New User Account</span>
        </button>
      </div>

      {/* Users Grid */}
      {loading ? (
        <LoadingSkeleton rows={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {users.map((u) => (
            <div key={u.id} className="glass-panel p-5 rounded-2xl border border-gray-800 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-900 to-indigo-900 border border-purple-500/30 flex items-center justify-center text-purple-200 font-bold text-lg">
                  {u.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">{u.name}</h3>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-gray-500" /> {u.email}
                  </p>
                  <div className="mt-2">
                    <Badge variant={getRoleVariant(u.role)}>{u.role}</Badge>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <label className="block text-[10px] text-gray-500 font-semibold uppercase mb-1">Modify Role</label>
                <select
                  value={u.role}
                  onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                  className="px-2.5 py-1 rounded-xl glass-input text-xs bg-gray-900 text-gray-200 font-medium"
                >
                  <option value="ADMIN">ADMIN</option>
                  <option value="SALES">SALES</option>
                  <option value="WAREHOUSE">WAREHOUSE</option>
                  <option value="ACCOUNTS">ACCOUNTS</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Provision New Staff Account"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Full Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Alice Morgan"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="alice@erp.com"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Password *</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-xl glass-input text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1">Assign Role *</label>
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="w-full px-3 py-2 rounded-xl glass-input text-sm bg-gray-900 text-gray-200"
            >
              <option value="ADMIN">ADMIN (Full Control)</option>
              <option value="SALES">SALES (CRM & Create Challans)</option>
              <option value="WAREHOUSE">WAREHOUSE (Stock & Confirm Challans)</option>
              <option value="ACCOUNTS">ACCOUNTS (Finance & Challans)</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl glass-panel hover:bg-gray-800 text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold shadow-glow-indigo disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
