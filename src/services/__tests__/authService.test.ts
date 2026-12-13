import { beforeEach, describe, expect, it } from 'vitest';
import {
  getCurrentSimulatedUser,
  loginSimulatedUser,
  logoutSimulatedUser,
  registerSimulatedUser,
} from '../authService';

describe('authService (simulated frontend auth)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('registers a user, persists session, and rejects duplicate emails', () => {
    const res = registerSimulatedUser({
      fullName: 'طارق عادل',
      email: 'tarek@example.com',
      phone: '01273872335',
      password: 'secret123',
    });

    expect(res.user).toBeDefined();
    expect(res.user?.email).toBe('tarek@example.com');
    expect(getCurrentSimulatedUser()?.fullName).toBe('طارق عادل');

    const dup = registerSimulatedUser({
      fullName: 'مستخدم آخر',
      email: 'tarek@example.com',
      phone: '01000377523',
      password: 'secret123',
    });
    expect(dup.error).toBeDefined();
    expect(dup.user).toBeUndefined();
  });

  it('logs out, rejects invalid credentials, and logs back in cleanly', () => {
    registerSimulatedUser({
      fullName: 'نور الهدى',
      email: 'nour@example.com',
      phone: '01000377523',
      password: 'password99',
    });

    logoutSimulatedUser();
    expect(getCurrentSimulatedUser()).toBeNull();

    const badLogin = loginSimulatedUser({
      email: 'nour@example.com',
      password: 'wrong',
    });
    expect(badLogin.error).toBeDefined();

    const goodLogin = loginSimulatedUser({
      email: 'nour@example.com',
      password: 'password99',
    });
    expect(goodLogin.user?.email).toBe('nour@example.com');
    expect(getCurrentSimulatedUser()?.email).toBe('nour@example.com');
  });
});
