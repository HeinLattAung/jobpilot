/** Thrown by `IUserRepository.create` when the email already belongs to another user. */
export class EmailTakenError extends Error {
  constructor() {
    super('Email is already registered');
    this.name = 'EmailTakenError';
  }
}
