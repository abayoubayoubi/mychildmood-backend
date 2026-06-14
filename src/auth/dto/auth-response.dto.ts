import { Child, Guardian } from '@prisma/client';

/** Profil responsable sans champs sensibles. */
export type GuardianProfile = Omit<Guardian, 'passwordHash'> & { children: Child[] };

export class AuthResponseDto {
  accessToken: string;
  guardian: GuardianProfile;
}

/** Supprime le passwordHash d'un Guardian Prisma. */
export function toGuardianProfile(guardian: Guardian & { children: Child[] }): GuardianProfile {
  const { passwordHash, ...profile } = guardian;
  return profile;
}
