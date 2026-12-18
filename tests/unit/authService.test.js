import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockAuth = {
  signUp: vi.fn(),
  signInWithPassword: vi.fn(),
  signOut: vi.fn(),
  resend: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
  getSession: vi.fn(),
};

vi.mock('../../src/lib/supabase', () => ({
  supabase: {
    auth: mockAuth,
  },
}));

const {
  registerUser,
  loginUser,
  logoutUser,
  resendVerificationEmail,
  requestPasswordReset,
  updatePassword,
  getSession,
} = await import('../../src/services/authService');

describe('authService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers a user with trimmed email and full_name metadata', async () => {
    mockAuth.signUp.mockResolvedValue({
      data: { user: { id: 'u1', identities: [{ id: 'id1' }] }, session: null },
      error: null,
    });

    const result = await registerUser({
      fullName: '  Ada Lovelace ',
      email: ' ada@example.com ',
      password: 'Password1',
    });

    expect(mockAuth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({
        email: 'ada@example.com',
        password: 'Password1',
        options: expect.objectContaining({
          data: { full_name: 'Ada Lovelace' },
        }),
      })
    );
    expect(result.error).toBeNull();
    expect(result.data.user.id).toBe('u1');
  });

  it('handles duplicate email when identities array is empty', async () => {
    mockAuth.signUp.mockResolvedValue({
      data: { user: { id: 'u1', identities: [] }, session: null },
      error: null,
    });

    const result = await registerUser({
      fullName: 'Ada',
      email: 'ada@example.com',
      password: 'Password1',
    });

    expect(result.data).toBeNull();
    expect(result.error).toBe('An account with this email address already exists.');
  });

  it('logs in a user and handles invalid credentials', async () => {
    mockAuth.signInWithPassword.mockResolvedValue({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    });

    const result = await loginUser({ email: 'ada@example.com', password: 'wrong' });
    expect(result.error).toBe('Invalid login credentials');
  });

  it('logs out, resends verification, requests reset, updates password, and gets session', async () => {
    mockAuth.signOut.mockResolvedValue({ error: null });
    mockAuth.resend.mockResolvedValue({ data: {}, error: null });
    mockAuth.resetPasswordForEmail.mockResolvedValue({ data: {}, error: null });
    mockAuth.updateUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    mockAuth.getSession.mockResolvedValue({ data: { session: { access_token: 'tok' } }, error: null });

    expect((await logoutUser()).error).toBeNull();
    expect((await resendVerificationEmail('ada@example.com')).error).toBeNull();
    expect((await requestPasswordReset('ada@example.com')).error).toBeNull();
    expect((await updatePassword('NewPass123')).error).toBeNull();
    expect((await getSession()).data.access_token).toBe('tok');
  });
});
