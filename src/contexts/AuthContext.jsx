import { createContext, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  getSession,
  loginUser,
  logoutUser,
  onAuthStateChange,
  registerUser,
  requestPasswordReset,
  resendVerificationEmail,
  updatePassword,
} from '../services/authService';
import { getProfile, updateProfile } from '../services/profileService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const mountedRef = useRef(true);
  const activeUserIdRef = useRef(null);

  const loadProfile = useCallback(async (userId) => {
    if (!userId) {
      setProfile(null);
      setProfileError(null);
      return;
    }
    const { data, error } = await getProfile(userId);
    if (!mountedRef.current) return;
    if (error) {
      setProfile(null);
      setProfileError(error);
    } else {
      setProfile(data);
      setProfileError(null);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    async function initSession() {
      try {
        const { data: currentSession } = await getSession();
        if (!mountedRef.current) return;

        setSession(currentSession);
        const currentUser = currentSession?.user ?? null;
        setUser(currentUser);
        activeUserIdRef.current = currentUser?.id ?? null;

        if (currentUser?.id) {
          await loadProfile(currentUser.id);
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    }

    initSession();

    const subscription = onAuthStateChange(async (event, nextSession) => {
      if (!mountedRef.current) return;

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
      }

      setSession(nextSession);
      const nextUser = nextSession?.user ?? null;
      setUser(nextUser);

      const nextUserId = nextUser?.id ?? null;
      if (nextUserId !== activeUserIdRef.current) {
        activeUserIdRef.current = nextUserId;
        await loadProfile(nextUserId);
      }
      if (mountedRef.current) {
        setLoading(false);
      }
    });

    return () => {
      mountedRef.current = false;
      subscription?.unsubscribe();
    };
  }, [loadProfile]);

  const register = useCallback(async (payload) => {
    return registerUser(payload);
  }, []);

  const login = useCallback(async (payload) => {
    return loginUser(payload);
  }, []);

  const logout = useCallback(async () => {
    const result = await logoutUser();
    if (!result.error) {
      setSession(null);
      setUser(null);
      setProfile(null);
      setProfileError(null);
      setIsPasswordRecovery(false);
      activeUserIdRef.current = null;
    }
    return result;
  }, []);

  const resendVerification = useCallback(async (email) => {
    return resendVerificationEmail(email);
  }, []);

  const forgotPassword = useCallback(async (email) => {
    return requestPasswordReset(email);
  }, []);

  const resetPassword = useCallback(async (newPassword) => {
    const result = await updatePassword(newPassword);
    if (!result.error) {
      setIsPasswordRecovery(false);
    }
    return result;
  }, []);

  const saveProfile = useCallback(
    async (updates) => {
      if (!user?.id) {
        return { data: null, error: 'You must be signed in to update your profile.' };
      }
      const result = await updateProfile(user.id, updates);
      if (!result.error && result.data) {
        setProfile(result.data);
        setProfileError(null);
      }
      return result;
    },
    [user?.id]
  );

  const refreshProfile = useCallback(async () => {
    if (user?.id) {
      await loadProfile(user.id);
    }
  }, [user?.id, loadProfile]);

  const isAuthenticated = Boolean(session && user);
  const isEmailVerified = Boolean(user?.email_confirmed_at);

  const value = useMemo(
    () => ({
      user,
      session,
      profile,
      profileError,
      loading,
      isAuthenticated,
      isEmailVerified,
      isPasswordRecovery,
      register,
      login,
      logout,
      resendVerification,
      forgotPassword,
      resetPassword,
      saveProfile,
      refreshProfile,
    }),
    [
      user,
      session,
      profile,
      profileError,
      loading,
      isAuthenticated,
      isEmailVerified,
      isPasswordRecovery,
      register,
      login,
      logout,
      resendVerification,
      forgotPassword,
      resetPassword,
      saveProfile,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
