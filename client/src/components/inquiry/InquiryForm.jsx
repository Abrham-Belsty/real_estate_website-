import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function InquiryForm({ propertyId, propertyTitle }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ message: '', viewingRequested: false, viewingDate: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (!form.message.trim()) { toast.error('Please enter a message'); return; }

    setLoading(true);
    try {
      await api.post('/inquiries', { propertyId, ...form });
      toast.success('Inquiry sent successfully');
      setForm({ message: '', viewingRequested: false, viewingDate: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send inquiry');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="card-dark p-6 rounded-xl text-center">
        <p className="text-gray-400 mb-4">Login to send an inquiry</p>
        <button onClick={() => navigate('/login')} className="btn-primary">Login</button>
      </div>
    );
  }

  if (user.role !== 'seeker') return null;

  return (
    <div className="card-dark p-6 rounded-xl">
      <h3 className="font-heading text-xl font-semibold text-white mb-4">Send Inquiry</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Message *</label>
          <textarea
            className="input min-h-[100px] resize-none"
            placeholder={`I'm interested in "${propertyTitle}". Please contact me with more details.`}
            value={form.message}
            onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
            required
          />
        </div>

        <div className="flex items-center gap-3">
          <input
            type="checkbox"
            id="viewingReq"
            checked={form.viewingRequested}
            onChange={e => setForm(f => ({ ...f, viewingRequested: e.target.checked }))}
            className="w-4 h-4 accent-gold"
          />
          <label htmlFor="viewingReq" className="text-gray-300 text-sm cursor-pointer">
            Request a property viewing
          </label>
        </div>

        {form.viewingRequested && (
          <div>
            <label className="label">Preferred Viewing Date</label>
            <input
              type="datetime-local"
              className="input"
              value={form.viewingDate}
              onChange={e => setForm(f => ({ ...f, viewingDate: e.target.value }))}
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Sending...' : 'Send Inquiry'}
        </button>
      </form>
    </div>
  );
}
