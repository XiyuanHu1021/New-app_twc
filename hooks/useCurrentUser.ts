import { useUserStore } from '../store/userStore';

export function useCurrentUser() {
  return useUserStore((s) => s.currentUser);
}

export function useCurrentUserName(): string {
  return useUserStore((s) => s.currentUser.name);
}
