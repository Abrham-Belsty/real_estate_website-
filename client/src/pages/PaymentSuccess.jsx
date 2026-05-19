import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

export default function PaymentSuccess() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!ref) { setStatus('error'); return; }
    const verify = async () => {
      try {
        const res = await api.get(`/payments/verify/${ref}`);
        setStatus(res.data.status === 'success' ? 'success' : 'pending');
      } catch {
        setStatus('error');
      }
    };
    verify();
  }, [ref]);

  return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      {status === 'loading' && <Spinner size="lg" className="mx-auto" />}
      {status === 'success' && (
        <>
          <CheckCircleIcon className="h-20 w-20 text-emerald mx-auto mb-6" />
          <h1 className="font-heading text-3xl font-bold text-white mb-4">Payment Successful!</h1>
          <p className="text-gray-400 mb-8">Your featured listing plan is now active. Your listings will appear at the top of search results.</p>
          <Link to="/agent/dashboard" className="btn-primary">Go to Dashboard</Link>
        </>
      )}
      {status === 'pending' && (
        <>
          <div className="h-20 w-20 rounded-full bg-yellow-500/20 flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">⏳</span>
          </div>
          <h1 className="font-heading text-3xl font-bold text-white mb-4">Payment Processing</h1>
          <p className="text-gray-400 mb-8">Your payment is being processed. You'll receive an email confirmation shortly.</p>
          <Link to="/agent/dashboard" className="btn-primary">Go to Dashboard</Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircleIcon className="h-20 w-20 text-red-500 mx-auto mb-6" />
          <h1 className="font-heading text-3xl font-bold text-white mb-4">Payment Failed</h1>
          <p className="text-gray-400 mb-8">Something went wrong with your payment. Please try again.</p>
          <Link to="/pricing" className="btn-primary">Try Again</Link>
        </>
      )}
    </div>
  );
}
