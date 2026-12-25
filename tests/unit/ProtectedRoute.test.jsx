
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../src/contexts/AuthContext';
import { GuestRoute } from '../../src/routes/GuestRoute';
import { ProtectedRoute } from '../../src/routes/ProtectedRoute';

function renderWithAuth(authValue, initialEntry) {
  return render(
    <AuthContext.Provider value={authValue}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<div>Login Page</div>} />
          </Route>

          <Route path="/verify-email" element={<div>Verify Email Page</div>} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<div>Dashboard Page</div>} />
            <Route path="/profile" element={<div>Profile Page</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe('Route guards', () => {
  it('redirects unauthenticated users from protected routes to /login', () => {
    renderWithAuth(
      { isAuthenticated: false, isEmailVerified: false, loading: false },
      '/profile'
    );

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('redirects unverified users from protected routes to /verify-email', () => {
    renderWithAuth(
      { isAuthenticated: true, isEmailVerified: false, loading: false },
      '/profile'
    );

    expect(screen.getByText('Verify Email Page')).toBeInTheDocument();
  });

  it('allows authenticated and verified users to access protected routes', () => {
    renderWithAuth(
      {
        isAuthenticated: true,
        isEmailVerified: true,
        loading: false,
        logout: vi.fn(),
      },
      '/profile'
    );

    expect(screen.getByText('Profile Page')).toBeInTheDocument();
  });

  it('redirects authenticated and verified users away from guest routes', () => {
    renderWithAuth(
      { isAuthenticated: true, isEmailVerified: true, loading: false },
      '/login'
    );

    expect(screen.getByText('Dashboard Page')).toBeInTheDocument();
  });
});
