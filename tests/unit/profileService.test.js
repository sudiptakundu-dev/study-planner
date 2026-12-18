import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockMaybeSingle = vi.fn();
const mockSingle = vi.fn();
const mockEq = vi.fn(() => ({ maybeSingle: mockMaybeSingle, select: vi.fn(() => ({ single: mockSingle })) }));
const mockSelect = vi.fn(() => ({ eq: mockEq }));
const mockUpdate = vi.fn(() => ({ eq: mockEq }));
const mockFrom = vi.fn(() => ({ select: mockSelect, update: mockUpdate }));

vi.mock('../../src/lib/supabase', () => ({
  supabase: {
    from: mockFrom,
  },
}));

const { getProfile, updateProfile } = await import('../../src/services/profileService');

describe('profileService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns an error when userId is missing', async () => {
    const res = await getProfile(null);
    expect(res.error).toBe('User ID is required to fetch profile.');
  });

  it('handles missing profile record gracefully', async () => {
    mockMaybeSingle.mockResolvedValue({ data: null, error: null });
    const res = await getProfile('user-123');
    expect(res.data).toBeNull();
    expect(res.error).toContain('Profile record not found');
  });

  it('fetches profile for authenticated user', async () => {
    const profile = { user_id: 'user-123', full_name: 'Ada Lovelace', avatar_url: null };
    mockMaybeSingle.mockResolvedValue({ data: profile, error: null });

    const res = await getProfile('user-123');
    expect(res.error).toBeNull();
    expect(res.data).toEqual(profile);
  });

  it('updates only permitted profile fields', async () => {
    const updated = {
      user_id: 'user-123',
      full_name: 'Ada Byron',
      avatar_url: 'https://example.com/ada.png',
    };
    mockSingle.mockResolvedValue({ data: updated, error: null });

    const res = await updateProfile('user-123', {
      fullName: ' Ada Byron ',
      avatarUrl: ' https://example.com/ada.png ',
    });

    expect(mockUpdate).toHaveBeenCalledWith({
      full_name: 'Ada Byron',
      avatar_url: 'https://example.com/ada.png',
    });
    expect(res.error).toBeNull();
    expect(res.data).toEqual(updated);
  });
});
