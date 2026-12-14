export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  isDemo: boolean;
  createdAt: Date;
}

export type NewUser = Pick<User, 'email' | 'passwordHash' | 'name'>;
