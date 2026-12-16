import type { UserRole } from './role.types';
import type { MockUser } from './user.types';

export type AuthStatus = 'unauthenticated' | 'authenticated' | 'pending_verification';

export interface AuthSession {
  user: MockUser | null;
  activeRole: UserRole | null;
  status: AuthStatus;
}

export interface MockLoginPayload {
  user: MockUser;
  role?: UserRole;
}
