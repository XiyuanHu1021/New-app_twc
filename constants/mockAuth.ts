import { DEFAULT_SESSION_USER } from './seedData';

export interface MockLoginProfile {
  id: string;
  name: string;
  email: string;
  profileImageUri: string | null;
}

export interface MockLoginAccount {
  role: string;
  email: string;
  password: string;
  profile: MockLoginProfile;
}

export const MOCK_LOGIN_ACCOUNTS: MockLoginAccount[] = [
  {
    role: 'Supervisor',
    email: 'sarah.mitchell@contractor.co.uk',
    password: 'confined123',
    profile: {
      id: DEFAULT_SESSION_USER.id,
      name: DEFAULT_SESSION_USER.name,
      email: DEFAULT_SESSION_USER.email,
      profileImageUri: DEFAULT_SESSION_USER.profileImageUri,
    },
  },
];

export function validateMockLogin(
  email: string,
  password: string,
): MockLoginProfile | null {
  const normalizedEmail = email.trim().toLowerCase();
  const match = MOCK_LOGIN_ACCOUNTS.find(
    (account) =>
      account.email.toLowerCase() === normalizedEmail && account.password === password,
  );
  return match?.profile ?? null;
}
