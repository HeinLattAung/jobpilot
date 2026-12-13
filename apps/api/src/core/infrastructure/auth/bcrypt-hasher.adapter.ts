import { Injectable } from '@nestjs/common';
import { compare, hash } from 'bcrypt';
import type { IHasher } from '../../domain/ports/hasher.port';

const ROUNDS = 10;

@Injectable()
export class BcryptHasherAdapter implements IHasher {
  hash(value: string): Promise<string> {
    return hash(value, ROUNDS);
  }

  compare(value: string, hashed: string): Promise<boolean> {
    return compare(value, hashed);
  }
}
