import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { validateEmail } from '../../utils/validation';

export function VerifyEmailPage() {
  const { user, resendVerification } = useAuth();
  const location = useLocation();

  const initialEmail = location.state?.email || user?.email || '';
  const [email, setEmail] = useState(initialEmail);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  async function handleResend(e) {
    e.preventDefault();
    if (sending) return;

    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      setFeedback(null);
      return;
    }

    setSending(true);
    setError(null);
    setFeedback(null);
    const { error: resendErr } = await resendVerification(email);
    setSending(false);

    if (resendErr) {
      setError(resendErr);
    } else {
      setFeedback('Verification email sent. Please check your inbox and spam folder.');
    }
  }

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="One last step before you can access your account"
    >
      <div className="space-y-5">
        <Alert type="info" title="Check your inbox">
          We sent a verification link to{' '}
          <span className="font-semibold">{email || 'your email address'}</span>. Click the link
          in that email to activate your account.
        </Alert>

        {feedback && <Alert type="success">{feedback}</Alert>}
        {error && <Alert type="error">{error}</Alert>}

        <form onSubmit={handleResend} noValidate className="space-y-4">
          {!initialEmail && (
            <Input
              id="verify-email-input"
              type="email"
              label="Email address"
              placeholder="you@university.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={sending}
              required
            />
          )}

          <Button type="submit" variant="secondary" loading={sending} className="w-full">
            Resend verification email
          </Button>
        </form>

        <p className="text-center text-sm text-slate-600">
          Already verified?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
            Sign in
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
}
