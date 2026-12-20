import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  changePasswordWithApi,
  fetchCurrentUserWithApi,
  getCurrentSimulatedUser,
  loginUserWithApi,
  logoutUserWithApi,
  registerUserWithApi,
  updateProfileWithApi,
} from '../services/authService';
import type { LoginInput, RegisterInput, SimulatedUser } from '../types/auth';

interface AuthContextValue {
  user: SimulatedUser | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<{ ok: boolean; error?: string }>;
  register: (input: RegisterInput) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (input: { fullName: string; phone: string }) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (input: { currentPassword: string; newPassword: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SimulatedUser | null>(() => getCurrentSimulatedUser());

  useEffect(() => {
    let active = true;
    fetchCurrentUserWithApi().then((freshUser) => {
      if (active) setUser(freshUser);
    });
    return () => {
      active = false;
    };
  }, []);

  const login = async (input: LoginInput) => {
    const res = await loginUserWithApi(input);
    if (res.user) {
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const register = async (input: RegisterInput) => {
    const res = await registerUserWithApi(input);
    if (res.user) {
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const updateProfile = async (input: { fullName: string; phone: string }) => {
    const res = await updateProfileWithApi(input);
    if (res.user) {
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const changePassword = async (input: { currentPassword: string; newPassword: string }) => {
    return changePasswordWithApi(input);
  };

  const logout = async () => {
    await logoutUserWithApi();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
        updateProfile,
        changePassword,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
