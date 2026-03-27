import type { EntityId } from "./common.js";

export type UserRole = "client" | "professional" | "admin" | "operations" | "support";

export type AuthProvider = "clerk" | "internal";

export interface AuthIdentity {
  userId: EntityId;
  provider: AuthProvider;
  providerUserId: string;
  email: string;
  emailVerified: boolean;
  roles: UserRole[];
  displayName: string;
}
