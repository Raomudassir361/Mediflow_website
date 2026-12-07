import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { apiRequest } from '../services/api';

export const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your email address…');
  const token = searchParams.get('token');

  useEffect(() => {
    let active = true;
    if (!token) {
      setStatus('error');
      setMessage('This verification link is missing its token.');
      return () => {
        active = false;
      };
    }

    apiRequest('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    }).then(() => {
      if (!active) return;
      setStatus('success');
      setMessage('Your email is verified. You can now sign in and place orders.');
    }).catch((error) => {
      if (!active) return;
      setStatus('error');
      setMessage(error.message);
    });

    return () => {
      active = false;
    };
  }, [token]);

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="rounded-3xl border border-border bg-white p-8 shadow-xs">
        {status === 'success' && <CheckCircle2 className="mx-auto mb-4 h-10 w-10 text-success" />}
        <h1 className="text-2xl font-bold text-navy">
          {status === 'success' ? 'Email Verified' : status === 'error' ? 'Could Not Verify Email' : 'Verifying Email'}
        </h1>
        <p role={status === 'error' ? 'alert' : 'status'} className="mt-3 text-sm text-muted">
          {message}
        </p>
        {status !== 'verifying' && (
          <Link
            to="/login"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-primary px-6 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Continue to Sign In
          </Link>
        )}
      </div>
    </div>
  );
};
