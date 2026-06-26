import { create } from 'zustand';
import { DEFAULT_SESSION_USER } from '../constants/seedData';
import { loadSession, saveSession, type UserSession } from '../services/userStorage';

function mergeSession(saved: UserSession | null): UserSession {
  if (!saved) return { ...DEFAULT_SESSION_USER };
  return {
    ...DEFAULT_SESSION_USER,
    ...saved,
    email: saved.email ?? DEFAULT_SESSION_USER.email,
    profileImageUri: saved.profileImageUri ?? DEFAULT_SESSION_USER.profileImageUri,
  };
}

interface UserStore {
  currentUser: UserSession;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  resetPassword: (newPassword: string) => Promise<void>;
}

export const useUserStore = create<UserStore>((set, get) => ({
  currentUser: mergeSession(null),
  isHydrated: false,
  hydrate: async () => {
    const saved = await loadSession();
    set({ currentUser: mergeSession(saved), isHydrated: true });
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
