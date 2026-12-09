import type { SessionUser, User } from '../types';
import { read, update, write } from './storage';
import { uid } from '../utils/format';

/**
 * DEMO-ONLY authentication.
 * Credentials live in LocalStorage and roles are checked in the browser.
 * Replace with a server-issued session (e.g. HTTP-only cookie + JWT) for production.
 */

const toSession = ({ password: _password, ...rest }: User): SessionUser => rest;

export const authService = {
  current: () => read('session'),

  login(email: string, password: string): SessionUser {
    const user = read('users').find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) throw new Error('That email and password combination does not match our records.');
    const session = toSession(user);
    write('session', session);
    return session;
  },

  register(input: { name: string; email: string; phone: string; password: string }): SessionUser {
    const email = input.email.trim().toLowerCase();
    if (read('users').some((u) => u.email.toLowerCase() === email)) throw new Error('An account with this email already exists. Try signing in.');
    const user: User = {
      id: uid('u'),
      name: input.name.trim(),
      email,
      phone: input.phone.trim(),
      password: input.password,
      role: 'customer',
      createdAt: new Date().toISOString(),
    };
    update('users', (users) => [...users, user]);
    const session = toSession(user);
    write('session', session);
    return session;
  },

  logout() {
    write('session', null);
  },

  updateProfile(id: string, patch: Partial<Pick<User, 'name' | 'phone'>>) {
    update('users', (users) => users.map((u) => (u.id === id ? { ...u, ...patch } : u)));
    const s = read('session');
    if (s && s.id === id) write('session', { ...s, ...patch });
  },
};
