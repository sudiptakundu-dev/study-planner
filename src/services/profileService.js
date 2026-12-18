import { supabase } from '../lib/supabase';

export async function getProfile(userId) {
  if (!userId) {
    return { data: null, error: 'User ID is required to fetch profile.' };
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('user_id, full_name, avatar_url, created_at, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    return { data: null, error: error.message || 'Failed to load user profile.' };
  }

  if (!data) {
    return {
      data: null,
      error: 'Profile record not found. Please contact support if this persists.',
    };
  }

  return { data, error: null };
}

export async function updateProfile(userId, { fullName, avatarUrl }) {
  if (!userId) {
    return { data: null, error: 'User ID is required to update profile.' };
  }

  const updates = {
    full_name: fullName.trim(),
    avatar_url: avatarUrl ? avatarUrl.trim() : null,
  };

  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', userId)
    .select('user_id, full_name, avatar_url, created_at, updated_at')
    .single();

  if (error) {
    return { data: null, error: error.message || 'Failed to update profile.' };
  }

  return { data, error: null };
}
