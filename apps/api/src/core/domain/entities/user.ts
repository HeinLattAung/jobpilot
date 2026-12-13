export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  refreshTokenHash: string | null;
  isDemo: boolean;
  createdAt: Date;
}

export type NewUser = Pick<User, 'email' | 'passwordHash' | 'name'>;
