import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('OTP sent to your email');
    } catch {
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="font-heading text-4xl font-bold text-white mb-2">Forgot Password</h1>
          <p className="text-gray-400">Enter your email to receive a reset OTP</p>
        </div>
        <div className="card-dark p-8 rounded-2xl">
          {sent ? (
            <div className="text-center">
              <p className="text-6xl mb-4">📧</p>
              <p className="text-white mb-4">OTP sent to <strong>{email}</strong></p>
              <Link to="/reset-password" className="btn-primary block">Enter OTP</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <input type="email" className="input" placeholder="you@example.com" required
                  value={email} onChange={e => setEmail(e.target.value)} />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
              <Link to="/login" className="block text-center text-gray-400 text-sm hover:text-gold">Back to Login</Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
