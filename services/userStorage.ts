import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  profileImageUri: string | null;
  passwordUpdatedAt?: string | null;
}

const SESSION_KEY = '@confined_space_session';

export async function loadSession(): Promise<UserSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export async function saveSession(session: UserSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}
