import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import Spinner from '../../components/common/Spinner';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center">
        {status === 'loading' && <Spinner size="lg" className="mx-auto" />}
        {status === 'success' && (
          <>
            <CheckCircleIcon className="h-20 w-20 text-emerald mx-auto mb-4" />
            <h1 className="font-heading text-3xl text-white mb-4">Email Verified!</h1>
            <p className="text-gray-400 mb-8">Your email has been verified. You can now log in.</p>
            <Link to="/login" className="btn-primary">Go to Login</Link>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircleIcon className="h-20 w-20 text-red-500 mx-auto mb-4" />
            <h1 className="font-heading text-3xl text-white mb-4">Verification Failed</h1>
            <p className="text-gray-400 mb-8">The link is invalid or has expired.</p>
            <Link to="/login" className="btn-primary">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}
