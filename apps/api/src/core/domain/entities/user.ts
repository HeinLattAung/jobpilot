export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  refreshTokenHash: string | null;
  /** The token swapped out last, and when. It is accepted for a short time after that. */
  previousRefreshTokenHash: string | null;
  refreshTokenRotatedAt: Date | null;
  isDemo: boolean;
  createdAt: Date;
}

export type RefreshTokenState = Pick<
  User,
  'refreshTokenHash' | 'previousRefreshTokenHash' | 'refreshTokenRotatedAt'
>;

export type NewUser = Pick<User, 'email' | 'passwordHash' | 'name'>;
