import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Register() {
  const navigate = useNavigate();
  const { registerUser, authError, authLoading } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  const handleChange = (field) => (e) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const success = await registerUser(formData);
    if (success) {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen w-screen bg-[#EEF2FF] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-brand rounded-full flex items-center justify-center text-white mb-3"><ShoppingCart size={24} /></div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Create Admin Account</h1>
          <p className="text-sm text-slate-500">Register for RetailPOS admin access</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Name</label>
            <input type="text" value={formData.name} onChange={handleChange('name')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Email</label>
            <input type="email" value={formData.email} onChange={handleChange('email')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Phone</label>
            <input type="text" value={formData.phone} onChange={handleChange('phone')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1">Password</label>
            <input type="password" value={formData.password} onChange={handleChange('password')} className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand text-sm" required />
          </div>
          {authError && <div className="text-sm text-red-600">{authError}</div>}
          <button type="submit" disabled={authLoading} className="w-full bg-brand hover:bg-brand-hover text-white py-2.5 rounded-xl font-bold shadow-md shadow-indigo-100 transition-colors text-sm">
            {authLoading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500 mt-4">
          Already have an account? <Link to="/" className="text-brand font-semibold">Login</Link>
        </p>
      </div>
      <p className="text-center text-xs text-slate-400 mt-6">© 2026 RetailPOS. All rights reserved.</p>
    </div>
  );
}
