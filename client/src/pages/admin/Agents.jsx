import { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import Spinner from '../../components/common/Spinner';
import { CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

export default function AdminAgents() {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/agents/unverified').then(res => setAgents(res.data)).finally(() => setLoading(false));
  }, []);

  const handleTin = async (id, verified) => {
    try {
      await api.put(`/admin/agents/${id}/tin`, { verified });
      setAgents(prev => prev.filter(a => a._id !== id));
      toast.success(`TIN ${verified ? 'verified' : 'rejected'}`);
    } catch {
      toast.error('Failed to update TIN status');
    }
  };

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-heading text-3xl font-bold text-white mb-8">Agent TIN Verification</h1>
      <p className="text-gray-400 mb-6">{agents.length} agents pending TIN verification</p>

      {agents.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">✅</p>
          <h3 className="font-heading text-2xl text-white">All agents verified!</h3>
        </div>
      ) : (
        <div className="space-y-4">
          {agents.map(agent => (
            <div key={agent._id} className="card-dark p-5 rounded-xl flex items-center justify-between gap-4">
              <div>
                <p className="text-white font-semibold">{agent.name}</p>
                <p className="text-gray-400 text-sm">{agent.email} · {agent.phone}</p>
                {agent.agencyName && <p className="text-gray-400 text-sm">{agent.agencyName}</p>}
                <div className="mt-2">
                  <span className="text-gray-400 text-xs">TIN: </span>
                  <span className="text-white font-mono text-sm">{agent.tinNumber || '—'}</span>
                </div>
                <p className="text-gray-500 text-xs mt-1">Registered: {new Date(agent.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => handleTin(agent._id, true)}
                  className="flex items-center gap-1 bg-emerald/20 text-emerald hover:bg-emerald/30 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                  <CheckIcon className="h-4 w-4" /> Verify
                </button>
                <button onClick={() => handleTin(agent._id, false)}
                  className="flex items-center gap-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
                  <XMarkIcon className="h-4 w-4" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
