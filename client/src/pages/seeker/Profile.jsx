import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

export default function SeekerProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '' });
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await api.put('/users/profile', form);
      updateUser(res.data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold text-white mb-8">My Profile</h1>
      <div className="card-dark p-8 rounded-2xl space-y-5 mb-8">
        <div>
          <label className="label">Full Name</label>
          <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="label">Phone Number</label>
          <input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        </div>
        <div>
          <label className="label">Email</label>
          <input className="input" value={user?.email || ''} disabled />
        </div>
        <button onClick={handleSave} disabled={loading} className="btn-primary w-full">
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Link to="/profile/saved" className="card-dark p-6 rounded-xl text-center hover:border-gold border border-navy-light transition-colors">
          <p className="text-3xl mb-2">❤️</p>
          <p className="text-white font-semibold">Saved Properties</p>
        </Link>
        <Link to="/profile/saved-searches" className="card-dark p-6 rounded-xl text-center hover:border-gold border border-navy-light transition-colors">
          <p className="text-3xl mb-2">🔔</p>
          <p className="text-white font-semibold">Saved Searches</p>
        </Link>
      </div>
    </div>
  );
}
