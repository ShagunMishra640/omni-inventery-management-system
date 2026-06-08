import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ENDPOINTS } from '../config';

const defaultFormData = { name: '', email: '', password: '', role: 'cashier', status: 'Active' };

export default function AddUserModal({ isOpen, onClose, user, onSaved }) {
  const { fetchUsers, updateUser } = useApp();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState(defaultFormData);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name ?? '',
        email: user.email ?? '',
        password: '',
        role: user.role ?? 'cashier',
        status: user.status ?? 'Active',
      });
    } else {
      setFormData(defaultFormData);
    }
  }, [user]);

  if (!isOpen) return null;

  const isEditing = Boolean(user?._id || user?.id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const body = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: formData.status,
      };

      if (formData.password) {
        body.password = formData.password;
      }

      if (isEditing) {
        await updateUser(user._id || user.id, body);
      } else {
        const response = await fetch(ENDPOINTS.USERS, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          const errorBody = await response.json().catch(() => null);
          throw new Error(errorBody?.message || 'Submission failed.');
        }

        await fetchUsers();
      }

      onClose();
      if (typeof onSaved === 'function') onSaved();
      setFormData(defaultFormData);
    } catch (err) { alert(err.message); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <h4 className="font-bold text-slate-800 text-base">{isEditing ? 'Edit User' : 'Add New User'}</h4>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
            <input type="text" placeholder="Enter full name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-brand" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
            <input type="email" placeholder="user@retailpos.com" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-brand" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
            <input type="password" placeholder={isEditing ? 'Leave blank to keep current password' : 'Enter password'} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:border-brand" required={!isEditing} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
            <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand">
              <option value="cashier">Cashier</option>
              <option value="inventory-manager">Manager</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
            <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-brand">
              <option>Active</option><option>Inactive</option>
            </select>
          </div>
          <div className="flex items-center space-x-3 pt-4 border-t border-slate-100 justify-end">
            <button type="submit" disabled={isSubmitting} className="bg-brand hover:bg-brand-hover disabled:bg-slate-400 text-white px-5 py-2.5 rounded-xl font-medium transition-colors shadow-sm">{isSubmitting ? (isEditing ? 'Saving...' : 'Adding...') : (isEditing ? 'Save Changes' : 'Add User')}</button>
            <button type="button" onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-5 py-2.5 rounded-xl font-medium transition-colors">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}