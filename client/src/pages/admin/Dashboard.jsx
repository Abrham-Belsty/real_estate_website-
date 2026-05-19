import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatETB } from '../../utils/formatETB';
import Spinner from '../../components/common/Spinner';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold text-white mb-8">Admin Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Listings', value: stats?.listings?.total, icon: '🏠', color: 'text-white' },
          { label: 'Pending Review', value: stats?.listings?.pending, icon: '⏳', color: 'text-yellow-400' },
          { label: 'Verified', value: stats?.listings?.verified, icon: '✓', color: 'text-emerald' },
          { label: 'Total Revenue', value: formatETB(stats?.revenue), icon: '💰', color: 'text-gold' },
          { label: 'Total Users', value: stats?.users?.total, icon: '👥', color: 'text-white' },
          { label: 'Agents', value: stats?.users?.agents, icon: '🏢', color: 'text-blue-400' },
          { label: 'Seekers', value: stats?.users?.seekers, icon: '🔍', color: 'text-purple-400' },
        ].map(s => (
          <div key={s.label} className="card-dark p-5 rounded-xl">
            <p className="text-3xl mb-2">{s.icon}</p>
            <p className={`font-heading text-2xl font-bold ${s.color}`}>{s.value ?? '—'}</p>
            <p className="text-gray-400 text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/admin/listings', label: 'Review Listings', desc: 'Approve or reject pending listings', icon: '📋', badge: stats?.listings?.pending },
          { to: '/admin/agents', label: 'Verify Agents', desc: 'Verify agent TIN numbers', icon: '🪪' },
          { to: '/admin/revenue', label: 'Revenue Reports', desc: 'View payment analytics', icon: '📊' },
          { to: '/search', label: 'Browse Platform', desc: 'View the platform as a user', icon: '🌐' },
        ].map(link => (
          <Link key={link.to} to={link.to} className="card-dark p-6 rounded-xl hover:border-gold border border-navy-light transition-colors group">
            <div className="flex items-start justify-between mb-3">
              <p className="text-3xl">{link.icon}</p>
              {link.badge > 0 && (
                <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{link.badge}</span>
              )}
            </div>
            <p className="text-white font-semibold group-hover:text-gold transition-colors">{link.label}</p>
            <p className="text-gray-400 text-sm mt-1">{link.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
