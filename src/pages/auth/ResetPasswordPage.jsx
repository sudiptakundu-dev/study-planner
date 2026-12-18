import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { PasswordInput } from '../../components/common/PasswordInput';
import { Spinner } from '../../components/common/Spinner';
import { useAuth } from '../../hooks/useAuth';
import { AuthLayout } from '../../layouts/AuthLayout';
import { validateConfirmPassword, validatePassword } from '../../utils/validation';

export function ResetPasswordPage() {
  const { isAuthenticated, isPasswordRecovery, loading, resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const linkError = searchParams.get('error_description') || searchParams.get('error');

  if (loading) {
    return (
      <AuthLayout title="Set a new password">
        <div className="py-6">
          <Spinner size="md" label="Validating recovery session..." />
        </div>
      </AuthLayout>
    );
  }

  if (linkError || (!isAuthenticated && !isPasswordRecovery)) {
    return (
      <AuthLayout
        title="Recovery link invalid or expired"
        subtitle="Please request a new password reset link"
      >
        <div className="space-y-5">
          <Alert type="error">
            {linkError ||
              'Your password recovery session is missing or has expired. Please request a new link.'}
          </Alert>
          <div className="flex flex-col gap-2 text-center text-sm">
            <Link
              to="/forgot-password"
              className="font-semibold text-indigo-600 hover:text-indigo-500"
            >
              Request new recovery link
            </Link>
            <Link to="/login" className="text-slate-600 hover:text-slate-900">
              Back to sign in
            </Link>
          </div>
        </div>
      </AuthLayout>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;

    const errors = {};
    const passErr = validatePassword(password);
    if (passErr) errors.password = passErr;

    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) errors.confirmPassword = confirmErr;

    setFieldErrors(errors);
    setFormError(null);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    const { error } = await resetPassword(password);
    setSubmitting(false);

    if (error) {
      setFormError(error);
      return;
    }

    navigate('/login', {
      replace: true,
      state: { message: 'Your password has been updated. Please sign in with your new password.' },
    });
  }

  return (
    <AuthLayout
      title="Set a new password"
      subtitle="Choose a strong password for your account"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && <Alert type="error">{formError}</Alert>}

        <PasswordInput
          id="reset-password"
          name="password"
          label="New password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          hint="Use at least 8 characters with a letter and a number."
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          disabled={submitting}
          required
        />

        <PasswordInput
          id="reset-confirm-password"
          name="confirmPassword"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          error={fieldErrors.confirmPassword}
          disabled={submitting}
          required
        />

        <Button type="submit" loading={submitting} className="w-full">
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
