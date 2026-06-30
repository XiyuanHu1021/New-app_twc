import { create } from 'zustand';
import { validateMockLogin } from '../constants/mockAuth';
import { loadSession, saveSession, type UserSession } from '../services/userStorage';

const GUEST_USER: UserSession = {
  id: '',
  name: '',
  email: '',
  profileImageUri: null,
};

function mergeSession(saved: UserSession | null): UserSession {
  if (!saved) return { ...GUEST_USER };
  return {
    ...GUEST_USER,
    passwordUpdatedAt: saved.passwordUpdatedAt ?? null,
  };
}

interface UserStore {
  currentUser: UserSession;
  isAuthenticated: boolean;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  resetPassword: (newPassword: string) => Promise<void>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  currentUser: { ...GUEST_USER },
  isAuthenticated: false,
  isHydrated: false,
  hydrate: async () => {
    const saved = await loadSession();
    set({
      currentUser: mergeSession(saved),
      isAuthenticated: false,
      isHydrated: true,
    });
  },
  login: async (email, password) => {
    const profile = validateMockLogin(email, password);
    if (!profile) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    const saved = await loadSession();
    const session: UserSession = {
      ...profile,
      passwordUpdatedAt: saved?.passwordUpdatedAt ?? null,
    };
    set({ currentUser: session, isAuthenticated: true });
    return { ok: true };
  },
  logout: async () => {
    set({ currentUser: { ...GUEST_USER }, isAuthenticated: false });
  },
  resetPassword: async (_newPassword) => {
    const session: UserSession = {
      ...get().currentUser,
      passwordUpdatedAt: new Date().toISOString(),
    };
    await saveSession(session);
    set({ currentUser: session });
  },
}));
