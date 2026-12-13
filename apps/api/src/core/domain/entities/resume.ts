export interface Resume {
  id: string;
  userId: string;
  fileName: string | null;
  text: string;
  isActive: boolean;
  createdAt: Date;
}

export type NewResume = Pick<Resume, 'userId' | 'fileName' | 'text'>;
