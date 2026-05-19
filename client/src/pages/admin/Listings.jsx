import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatETB } from '../../utils/formatETB';
import Spinner from '../../components/common/Spinner';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import toast from 'react-hot-toast';
import { CheckIcon, XMarkIcon, EyeIcon } from '@heroicons/react/24/outline';

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [selected, setSelected] = useState([]);

  const fetchListings = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/listings/pending?page=${page}&limit=20`);
      setListings(res.data.listings);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      toast.error('Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchListings(); }, [page]);

  const handleVerify = async (id, status, reason = '') => {
    try {
      await api.put(`/admin/listings/${id}/verify`, { status, reason });
      setListings(prev => prev.filter(l => l._id !== id));
      setTotal(t => t - 1);
      toast.success(`Listing ${status}`);
    } catch {
      toast.error('Failed to update listing');
    }
  };

  const handleBulkApprove = async () => {
    if (!selected.length) return;
    await Promise.all(selected.map(id => handleVerify(id, 'verified')));
    setSelected([]);
  };

  const toggleSelect = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  if (loading) return <div className="flex justify-center items-center h-64"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-white">Pending Listings</h1>
          <p className="text-gray-400 mt-1">{total} listings awaiting review</p>
        </div>
        {selected.length > 0 && (
          <button onClick={handleBulkApprove} className="btn-primary flex items-center gap-2">
            <CheckIcon className="h-4 w-4" /> Approve Selected ({selected.length})
          </button>
        )}
      </div>

      {listings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">✅</p>
          <h3 className="font-heading text-2xl text-white">All caught up!</h3>
          <p className="text-gray-400">No pending listings to review.</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {listings.map(listing => (
              <div key={listing._id} className="card-dark p-5 rounded-xl">
                <div className="flex items-start gap-4">
                  <input type="checkbox" checked={selected.includes(listing._id)} onChange={() => toggleSelect(listing._id)}
                    className="mt-1 w-4 h-4 accent-gold" />
                  <img src={listing.images?.[0] || 'https://via.placeholder.com/80'} alt="" className="w-20 h-16 rounded-lg object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="text-white font-semibold">{listing.title}</h3>
                        <p className="text-gray-400 text-sm">{listing.location?.city}, {listing.location?.region} · {listing.propertyType}</p>
                        <p className="text-gold font-medium">{formatETB(listing.price)}</p>
                        <p className="text-gray-500 text-xs mt-1">
                          Agent: {listing.agentId?.name} · {listing.agentId?.tinVerified ? '✓ TIN Verified' : '⚠ TIN Unverified'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link to={`/properties/${listing._id}`} target="_blank" className="text-gray-400 hover:text-white" title="Preview">
                          <EyeIcon className="h-5 w-5" />
                        </Link>
                        <button onClick={() => handleVerify(listing._id, 'verified')}
                          className="flex items-center gap-1 bg-emerald/20 text-emerald hover:bg-emerald/30 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
                          <CheckIcon className="h-4 w-4" /> Approve
                        </button>
                        <button onClick={() => { setRejectModal(listing._id); setRejectReason(''); }}
                          className="flex items-center gap-1 bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors">
                          <XMarkIcon className="h-4 w-4" /> Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      {/* Reject Modal */}
      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject Listing">
        <div className="space-y-4">
          <div>
            <label className="label">Reason for rejection</label>
            <textarea className="input min-h-[100px] resize-none" placeholder="Explain why this listing is being rejected..."
              value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => { handleVerify(rejectModal, 'rejected', rejectReason); setRejectModal(null); }}
              className="btn-primary flex-1 bg-red-500 hover:bg-red-600">
              Reject Listing
            </button>
            <button onClick={() => setRejectModal(null)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
