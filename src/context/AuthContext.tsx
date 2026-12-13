import { createContext, useContext, useState, type ReactNode } from 'react';
import {
  getCurrentSimulatedUser,
  loginSimulatedUser,
  logoutSimulatedUser,
  registerSimulatedUser,
} from '../services/authService';
import type { LoginInput, RegisterInput, SimulatedUser } from '../types/auth';

interface AuthContextValue {
  user: SimulatedUser | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => { ok: boolean; error?: string };
  register: (input: RegisterInput) => { ok: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SimulatedUser | null>(() => getCurrentSimulatedUser());

  const login = (input: LoginInput) => {
    const res = loginSimulatedUser(input);
    if (res.user) {
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const register = (input: RegisterInput) => {
    const res = registerSimulatedUser(input);
    if (res.user) {
      setUser(res.user);
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const logout = () => {
    logoutSimulatedUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        login,
        register,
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
