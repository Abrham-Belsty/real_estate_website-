import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatETB } from '../../utils/formatETB';
import Spinner from '../../components/common/Spinner';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { PlusIcon, PencilIcon, TrashIcon, EyeIcon, ChatBubbleLeftIcon } from '@heroicons/react/24/outline';

const STATUS_BADGE = {
  pending: 'badge-pending',
  verified: 'badge-verified',
  rejected: 'badge-rejected',
};

export default function AgentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings');
  const [quota, setQuota] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [listRes, inqRes] = await Promise.all([
          api.get('/properties/agent/my-listings'),
          api.get('/inquiries/agent'),
        ]);
        setListings(listRes.data.properties);
        setQuota(listRes.data.quota);
        setInquiries(inqRes.data);
      } catch (err) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing?')) return;
    try {
      await api.delete(`/properties/${id}`);
      setListings(prev => prev.filter(p => p._id !== id));
      toast.success('Listing deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleMarkSold = async (id) => {
    try {
      await api.put(`/properties/${id}`, { status: 'sold' });
      setListings(prev => prev.map(p => p._id === id ? { ...p, status: 'sold' } : p));
      toast.success('Marked as sold');
    } catch {
      toast.error('Failed to update');
    }
  };

  const totalViews = listings.reduce((sum, p) => sum + (p.viewCount || 0), 0);
  const totalInquiries = inquiries.length;
  const featuredCount = listings.filter(p => p.isFeatured).length;

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Agent Dashboard</h1>
          <p className="text-gray-400 mt-1">Welcome back, {user?.name}</p>
        </div>
        {quota?.canAddMore === false ? (
          <Link to="/pricing" className="btn-primary flex items-center gap-2 bg-gradient-to-r from-gold-dark to-gold">
            🔒 Upgrade to Add More
          </Link>
        ) : (
          <Link to="/agent/listings/new" className="btn-primary flex items-center gap-2">
            <PlusIcon className="h-5 w-5" /> New Listing
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Listings', value: listings.length, icon: '🏠' },
          { label: 'Total Views', value: totalViews.toLocaleString(), icon: '👁' },
          { label: 'Inquiries', value: totalInquiries, icon: '💬' },
          { label: 'Featured', value: featuredCount, icon: '⭐' },
        ].map(stat => (
          <div key={stat.label} className="card-dark p-5 rounded-xl">
            <p className="text-3xl mb-2">{stat.icon}</p>
            <p className="font-heading text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-gray-400 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Free tier upgrade banner */}
      {quota && !quota.hasPaidPlan && (
        <div className="bg-gradient-to-r from-navy-card to-navy-light border border-gold/30 rounded-2xl p-5 mb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-gold/10 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">🔒</div>
            <div>
              <p className="text-white font-semibold">Free Plan — {quota.used}/{quota.limit} listing used</p>
              <p className="text-gray-400 text-sm mt-0.5">
                Upgrade to list more properties, get featured placement, and reach more buyers.
              </p>
            </div>
          </div>
          <Link to="/pricing" className="btn-primary text-sm py-2.5 px-5 whitespace-nowrap flex-shrink-0">
            Upgrade Now →
          </Link>
        </div>
      )}

      {/* Active paid plan */}
      {user?.featuredPlan?.expiresAt && (
        <div className="card-dark p-5 rounded-2xl mb-8 border border-gold/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gold font-semibold">⭐ {user.featuredPlan.plan?.charAt(0).toUpperCase() + user.featuredPlan.plan?.slice(1)} Plan Active</p>
              <p className="text-gray-400 text-sm mt-1">
                {user.featuredPlan.slotsUsed}/{user.featuredPlan.slotsTotal === 999 ? '∞' : user.featuredPlan.slotsTotal} slots used ·
                Expires {new Date(user.featuredPlan.expiresAt).toLocaleDateString()}
              </p>
            </div>
            <Link to="/pricing" className="btn-secondary text-sm py-2">Upgrade</Link>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-4 border-b border-navy-light mb-6">
        {['listings', 'inquiries'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`pb-3 px-1 text-sm font-medium capitalize transition-colors border-b-2 ${activeTab === tab ? 'border-gold text-gold' : 'border-transparent text-gray-400 hover:text-white'}`}>
            {tab} {tab === 'inquiries' && inquiries.filter(i => i.status === 'pending').length > 0 && (
              <span className="ml-1 bg-gold text-white text-xs px-1.5 py-0.5 rounded-full">
                {inquiries.filter(i => i.status === 'pending').length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Listings Table */}
      {activeTab === 'listings' && (
        <div className="overflow-x-auto">
          {listings.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">🏠</p>
              <p className="text-white text-lg mb-4">No listings yet</p>
              <Link to="/agent/listings/new" className="btn-primary">Create Your First Listing</Link>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-navy-light text-gray-400 text-left">
                  <th className="pb-3 pr-4">Property</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 pr-4">Verification</th>
                  <th className="pb-3 pr-4">Views</th>
                  <th className="pb-3 pr-4">Price</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map(p => (
                  <tr key={p._id} className="border-b border-navy-light/50 hover:bg-navy-light/20">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0] || 'https://via.placeholder.com/48'} alt="" className="w-12 h-10 rounded object-cover flex-shrink-0" />
                        <div>
                          <p className="text-white font-medium line-clamp-1">{p.title}</p>
                          <p className="text-gray-400 text-xs">{p.location?.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.status === 'sold' ? 'bg-emerald/20 text-emerald' : p.status === 'for_rent' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                        {p.status?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={STATUS_BADGE[p.verificationStatus]}>
                        {p.verificationStatus}
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-gray-300">{p.viewCount || 0}</td>
                    <td className="py-3 pr-4 text-gold font-medium">{formatETB(p.price)}</td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Link to={`/properties/${p._id}`} className="text-gray-400 hover:text-white" title="View">
                          <EyeIcon className="h-4 w-4" />
                        </Link>
                        <Link to={`/agent/listings/${p._id}/edit`} className="text-gray-400 hover:text-gold" title="Edit">
                          <PencilIcon className="h-4 w-4" />
                        </Link>
                        {p.status !== 'sold' && (
                          <button onClick={() => handleMarkSold(p._id)} className="text-xs text-emerald hover:text-emerald/80" title="Mark Sold">
                            Sold
                          </button>
                        )}
                        <button onClick={() => handleDelete(p._id)} className="text-gray-400 hover:text-red-400" title="Delete">
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Inquiries */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-4">💬</p>
              <p className="text-white text-lg">No inquiries yet</p>
            </div>
          ) : (
            inquiries.map(inq => (
              <div key={inq._id} className="card-dark p-5 rounded-xl">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <p className="text-white font-medium">{inq.userId?.name}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${inq.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' : inq.status === 'responded' ? 'bg-emerald/20 text-emerald' : 'bg-gray-500/20 text-gray-400'}`}>
                        {inq.status}
                      </span>
                      {inq.viewingRequested && <span className="text-xs text-blue-400">📅 Viewing requested</span>}
                    </div>
                    <p className="text-gray-400 text-sm mb-1">Re: {inq.propertyId?.title}</p>
                    <p className="text-gray-300 text-sm">{inq.message}</p>
                    {inq.agentReply && (
                      <div className="mt-3 pl-3 border-l-2 border-gold">
                        <p className="text-xs text-gray-400 mb-1">Your reply:</p>
                        <p className="text-gray-300 text-sm">{inq.agentReply}</p>
                      </div>
                    )}
                  </div>
                  <p className="text-gray-500 text-xs flex-shrink-0">{new Date(inq.createdAt).toLocaleDateString()}</p>
                </div>
                {inq.status === 'pending' && (
                  <ReplyForm inquiryId={inq._id} onReplied={(reply) => {
                    setInquiries(prev => prev.map(i => i._id === inq._id ? { ...i, agentReply: reply, status: 'responded' } : i));
                  }} />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

function ReplyForm({ inquiryId, onReplied }) {
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const handleReply = async () => {
    if (!reply.trim()) return;
    setLoading(true);
    try {
      await api.put(`/inquiries/${inquiryId}/reply`, { reply });
      onReplied(reply);
      setOpen(false);
      toast.success('Reply sent');
    } catch {
      toast.error('Failed to send reply');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return (
    <button onClick={() => setOpen(true)} className="mt-3 text-sm text-gold hover:text-gold-light flex items-center gap-1">
      <ChatBubbleLeftIcon className="h-4 w-4" /> Reply
    </button>
  );

  return (
    <div className="mt-3 space-y-2">
      <textarea className="input min-h-[80px] resize-none text-sm" placeholder="Type your reply..." value={reply} onChange={e => setReply(e.target.value)} />
      <div className="flex gap-2">
        <button onClick={handleReply} disabled={loading} className="btn-primary text-sm py-2 px-4">{loading ? 'Sending...' : 'Send Reply'}</button>
        <button onClick={() => setOpen(false)} className="text-gray-400 text-sm hover:text-white">Cancel</button>
      </div>
    </div>
  );
}
