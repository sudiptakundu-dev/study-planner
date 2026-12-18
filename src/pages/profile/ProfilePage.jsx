import { useEffect, useState } from 'react';
import { Alert } from '../../components/common/Alert';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useAuth } from '../../hooks/useAuth';
import { validateFullName, validateOptionalUrl } from '../../utils/validation';

export function ProfilePage() {
  const { user, profile, profileError, saveProfile, refreshProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setAvatarUrl(profile.avatar_url || '');
    }
  }, [profile]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;

    const errors = {};
    const nameErr = validateFullName(fullName);
    if (nameErr) errors.fullName = nameErr;

    const urlErr = validateOptionalUrl(avatarUrl);
    if (urlErr) errors.avatarUrl = urlErr;

    setFieldErrors(errors);
    setFormError(null);
    setSuccessMessage(null);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    const { error } = await saveProfile({ fullName, avatarUrl });
    setSaving(false);

    if (error) {
      setFormError(error);
    } else {
      setSuccessMessage('Profile updated successfully.');
    }
  }

  const initials = (profile?.full_name || user?.email || 'S')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Account &amp; Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Manage your personal details for StudyPlanner.
        </p>
      </div>

      {profileError && (
        <Alert type="warning" title="Profile unavailable">
          <p>{profileError}</p>
          <Button variant="secondary" onClick={refreshProfile} className="mt-3">
            Retry loading profile
          </Button>
        </Alert>
      )}

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex items-center gap-4 border-b border-slate-100 pb-6">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || 'User avatar'}
              className="h-16 w-16 rounded-full border border-slate-200 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-indigo-700">
              {initials}
            </div>
          )}
          <div>
            <p className="text-base font-semibold text-slate-900">
              {profile?.full_name || 'Unnamed Student'}
            </p>
            <p className="text-sm text-slate-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          {formError && <Alert type="error">{formError}</Alert>}
          {successMessage && <Alert type="success">{successMessage}</Alert>}

          <Input
            id="profile-email"
            type="email"
            label="Email address"
            value={user?.email || ''}
            disabled
            hint="Email is managed by authentication settings and cannot be changed here."
          />

          <Input
            id="profile-full-name"
            name="fullName"
            type="text"
            label="Full name"
            placeholder="Ada Lovelace"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            error={fieldErrors.fullName}
            disabled={saving || Boolean(profileError)}
            required
          />

          <Input
            id="profile-avatar-url"
            name="avatarUrl"
            type="url"
            label="Avatar URL"
            placeholder="https://example.com/avatar.jpg"
            hint="Optional public image URL for your profile picture."
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            error={fieldErrors.avatarUrl}
            disabled={saving || Boolean(profileError)}
          />

          <div className="flex justify-end pt-2">
            <Button type="submit" loading={saving} disabled={Boolean(profileError)}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
