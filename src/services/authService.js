import { supabase } from '../lib/supabase';

/**
 * Normalizes Supabase auth responses into a consistent { data, error } shape.
 */
function toResult(data, error) {
  return {
    data: data ?? null,
    error: error ? error.message || 'An unexpected authentication error occurred.' : null,
    rawError: error ?? null,
  };
}

export async function registerUser({ fullName, email, password }) {
  const emailRedirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      emailRedirectTo,
      data: {
        full_name: fullName.trim(),
      },
    },
  });

  if (error) {
    return toResult(null, error);
  }

  // Supabase returns a user with empty identities when email already exists (if email enumeration protection is on)
  if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    return {
      data: null,
      error: 'An account with this email address already exists.',
      rawError: null,
    };
  }

  return toResult(data, null);
}

export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });
  return toResult(data, error);
}

export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  return toResult(null, error);
}

export async function resendVerificationEmail(email) {
  const emailRedirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await supabase.auth.resend({
    type: 'signup',
    email: email.trim(),
    options: {
      emailRedirectTo,
    },
  });
  return toResult(data, error);
}

export async function requestPasswordReset(email) {
  const redirectTo = `${window.location.origin}/reset-password`;
  const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });
  return toResult(data, error);
}

export async function updatePassword(newPassword) {
  const { data, error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  return toResult(data, error);
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  return toResult(data?.session ?? null, error);
}

export function onAuthStateChange(callback) {
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange(callback);
  return subscription;
}
