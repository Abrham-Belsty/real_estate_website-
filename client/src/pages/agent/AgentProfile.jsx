import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';

export default function AgentProfile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', bio: '', agencyName: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', phone: user.phone || '', bio: user.bio || '', agencyName: user.agencyName || '' });
      setPhotoPreview(user.profilePhoto || '');
    }
  }, [user]);

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setPhotoPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => formData.append(k, v));
      if (photoFile) formData.append('profilePhoto', photoFile);
      const res = await api.put('/users/profile', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser(res.data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold text-white mb-8">My Profile</h1>
      <div className="card-dark p-8 rounded-2xl space-y-6">
        {/* Photo */}
        <div className="flex items-center gap-6">
          <div className="relative">
            {photoPreview ? (
              <img src={photoPreview} alt="Profile" className="w-20 h-20 rounded-full object-cover border-2 border-gold" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gold/20 flex items-center justify-center text-gold text-3xl font-bold border-2 border-gold">
                {user?.name?.[0]}
              </div>
            )}
          </div>
          <div>
            <label className="btn-secondary text-sm py-2 px-4 cursor-pointer">
              Change Photo
              <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
            </label>
            <p className="text-gray-500 text-xs mt-1">JPEG, PNG, WebP · Max 5MB</p>
          </div>
        </div>

        <div>
          <label className="label">Full Name</label>
          <input className="input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="label">Phone Number</label>
          <input className="input" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
        </div>
        <div>
          <label className="label">Agency Name</label>
          <input className="input" value={form.agencyName} onChange={e => setForm(f => ({ ...f, agencyName: e.target.value }))} />
        </div>
        <div>
          <label className="label">Bio</label>
          <textarea className="input min-h-[100px] resize-none" placeholder="Tell buyers about yourself..." value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))} />
        </div>

        {/* TIN Status */}
        <div className="bg-navy-light rounded-xl p-4">
          <p className="text-gray-400 text-sm">TIN Number</p>
          <p className="text-white font-medium">{user?.tinNumber || '—'}</p>
          <p className="mt-1">
            {user?.tinVerified
              ? <span className="badge-verified">✓ Verified by Admin</span>
              : <span className="badge-pending">⏳ Pending Verification</span>}
          </p>
        </div>

        <button onClick={handleSave} disabled={loading} className="btn-primary w-full">
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </div>
    </div>
  );
}
