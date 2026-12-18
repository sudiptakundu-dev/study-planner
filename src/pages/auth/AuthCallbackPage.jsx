import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';

export function AuthCallbackPage() {
  const { isAuthenticated, isEmailVerified, loading } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [callbackError, setCallbackError] = useState(null);

  useEffect(() => {
    const errorDescription =
      searchParams.get('error_description') || searchParams.get('error');
    if (errorDescription) {
      setCallbackError(errorDescription);
      return;
    }

    if (!loading && isAuthenticated && isEmailVerified) {
      navigate('/profile', { replace: true });
    }
  }, [searchParams, loading, isAuthenticated, isEmailVerified, navigate]);

  return (
    <AuthLayout
      title="Email verification"
      subtitle="Completing your verification request"
    >
      {callbackError ? (
        <div className="space-y-5">
          <Alert type="error" title="Verification link invalid or expired">
            {callbackError}
          </Alert>
          <div className="flex flex-col gap-2 text-center text-sm">
            <Link
              to="/verify-email"
              className="font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Request a new verification email
            </Link>
            <Link to="/login" className="text-slate-600 hover:text-slate-900">
              Back to sign in
            </Link>
          </div>
        </div>
      ) : (
        <div className="py-6">
          <Spinner size="md" label="Verifying your email..." />
        </div>
      )}
    </AuthLayout>
  );
}
