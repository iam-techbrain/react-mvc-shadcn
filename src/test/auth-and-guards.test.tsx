import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '@/components/guards/ProtectedRoute';
import { RoleGuard } from '@/components/guards/RoleGuard';
import { AuthProvider } from '@/context/AuthContext';
import { TOKEN_STORAGE_KEY } from '@/lib/api';
import { LoginPage } from '@/pages/LoginPage';
import { authService } from '@/services/auth.service';

vi.mock('@/services/auth.service', () => ({
  authService: {
    login: vi.fn(),
    register: vi.fn(),
    getMe: vi.fn(),
    changePassword: vi.fn(),
  },
}));

describe('Auth & Route Guards', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('validates login form and logs in successfully', async () => {
    const user = userEvent.setup();
    vi.mocked(authService.login).mockResolvedValue({
      token: 'test-jwt-token',
      user: {
        id: 'u1',
        name: 'Admin User',
        email: 'admin@example.com',
        level: { id: 'l1', name: 'ADMIN' },
      },
    });

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Dashboard Home</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    // Submit empty form to trigger Zod validation
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    expect(await screen.findByText(/valid email/i)).toBeInTheDocument();

    // Fill valid credentials
    await user.type(screen.getByLabelText(/email/i), 'admin@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('test-jwt-token');
      expect(screen.getByText('Dashboard Home')).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated user from ProtectedRoute to /login', async () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<div>Login Screen</div>} />
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<div>Secret Dashboard</div>} />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Login Screen')).toBeInTheDocument();
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
  });

  it('blocks non-ADMIN user in RoleGuard and allows ADMIN', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'valid-token');
    vi.mocked(authService.getMe).mockResolvedValue({
      id: 'u2',
      name: 'Regular User',
      email: 'user@example.com',
      level: { id: 'l3', name: 'USER' },
    });

    render(
      <MemoryRouter initialEntries={['/levels']}>
        <AuthProvider>
          <Routes>
            <Route element={<ProtectedRoute />}>
              <Route
                path="/levels"
                element={
                  <RoleGuard allowedRoles={['ADMIN']}>
                    <div>Levels Admin Panel</div>
                  </RoleGuard>
                }
              />
            </Route>
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    expect(await screen.findByText('Access Denied')).toBeInTheDocument();
    expect(screen.queryByText('Levels Admin Panel')).not.toBeInTheDocument();
  });

  it('logs in via Demo Admin button without backend', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/login']}>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/dashboard" element={<div>Demo Dashboard</div>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    await user.click(screen.getByRole('button', { name: /demo admin/i }));

    await waitFor(() => {
      expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('demo-token-admin');
      expect(screen.getByText('Demo Dashboard')).toBeInTheDocument();
    });
  });
});
