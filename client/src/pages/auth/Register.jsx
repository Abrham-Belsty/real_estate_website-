import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'seeker', tinNumber: '', agencyName: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    if (!/\d/.test(form.password)) { toast.error('Password must contain at least one number'); return; }
    if (form.role === 'agent' && !form.tinNumber) { toast.error('TIN number is required for agents'); return; }
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      const data = await login(form.email, form.password);
      toast.success(`Welcome, ${data.user.name}! Account created successfully.`);
      if (data.user.role === 'admin') navigate('/admin', { replace: true });
      else if (data.user.role === 'agent') navigate('/agent/dashboard', { replace: true });
      else navigate('/', { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl font-bold text-white mb-2">Create Account</h1>
          <p className="text-gray-400">Join Ethiopia's premier real estate platform</p>
        </div>

        <div className="card-dark p-8 rounded-xl">
          {/* Role Selector */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {[
              { value: 'seeker', label: '🔍 Property Seeker', desc: 'Browse & save properties' },
              { value: 'agent', label: '🏢 Agent / Owner', desc: 'List & manage properties' },
            ].map(r => (
              <button key={r.value} type="button" onClick={() => setForm(f => ({ ...f, role: r.value }))}
                className={`p-3 rounded-xl border text-left transition-all ${form.role === r.value ? 'border-gold bg-gold/10' : 'border-navy-light hover:border-gold/50'}`}>
                <p className="text-white text-sm font-medium">{r.label}</p>
                <p className="text-gray-400 text-xs mt-1">{r.desc}</p>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input type="text" className="input" placeholder="Abebe Kebede" required
                value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div>
              <label className="label">Email Address</label>
              <input type="email" className="input" placeholder="you@example.com" required
                value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div>
              <label className="label">Phone Number</label>
              <input type="tel" className="input" placeholder="+251 9XX XXX XXX" required
                value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} className="input pr-10"
                  placeholder="Min 8 chars, 1 number" required
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white">
                  {showPass ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {form.role === 'agent' && (
              <>
                <div>
                  <label className="label">TIN Number *</label>
                  <input type="text" className="input" placeholder="Your Tax Identification Number" required
                    value={form.tinNumber} onChange={e => setForm(f => ({ ...f, tinNumber: e.target.value }))} />
                </div>
                <div>
                  <label className="label">Agency Name (optional)</label>
                  <input type="text" className="input" placeholder="Your agency or company name"
                    value={form.agencyName} onChange={e => setForm(f => ({ ...f, agencyName: e.target.value }))} />
                </div>
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
              {loading ? 'Creating account...' : 'Create Account & Continue'}
            </button>
          </form>

          <p className="text-center text-gray-400 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-gold hover:text-gold-light font-medium">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
