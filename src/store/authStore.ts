import { create } from 'zustand';
import type { AuthState, UserRole } from '../types';
import { storage } from '../utils/storage';

interface AuthStore extends AuthState {
  login: (role: UserRole, username: string) => void;
  logout: () => void;
  initAuth: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isLoggedIn: false,
  role: null,
  username: null,

  login: (role, username) => {
    const auth: AuthState = { isLoggedIn: true, role, username };
    storage.set(storage.keys.AUTH, auth);
    set(auth);
  },

  logout: () => {
    storage.remove(storage.keys.AUTH);
    set({ isLoggedIn: false, role: null, username: null });
  },

  initAuth: () => {
    const auth = storage.get<AuthState>(storage.keys.AUTH, {
      isLoggedIn: false,
      role: null,
      username: null,
    });
    set(auth);
  },
}));
