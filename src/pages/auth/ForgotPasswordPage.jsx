import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { validateEmail } from '../../utils/validation';

export function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();

  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [formError, setFormError] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const emailErr = validateEmail(email);
    setFieldError(emailErr);
    setFormError(null);
    if (emailErr) return;

    setSubmitting(true);
    const { error } = await forgotPassword(email);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    setSubmitted(true);
  }

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address and we'll send you a recovery link"
    >
      {submitted ? (
        <div className="space-y-5">
          <Alert type="success" title="Check your email">
            If an account exists for <span className="font-semibold">{email.trim()}</span>, we
            have sent password recovery instructions to that address.
          </Alert>
          <p className="text-center text-sm text-slate-600">
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Back to sign in
            </Link>
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError && <Alert type="error">{formError}</Alert>}

          <Input
            id="forgot-email"
            name="email"
            type="email"
            label="Email address"
            autoComplete="email"
            placeholder="you@university.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldError}
            disabled={submitting}
            required
          />

          <Button type="submit" loading={submitting} className="w-full">
            Send recovery link
          </Button>

          <p className="text-center text-sm text-slate-600">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
}
