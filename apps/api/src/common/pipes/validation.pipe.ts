import { ValidationError, ValidationPipe } from '@nestjs/common';
import { AppBadRequestException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';

function flatten(errors: ValidationError[]): string[] {
  return errors.flatMap((e) => [
    ...Object.values(e.constraints ?? {}),
    ...flatten(e.children ?? []),
  ]);
}

/** Global DTO validation: strips unknown fields and reports `VALIDATION_ERROR` with readable messages. */
export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) =>
      new AppBadRequestException(ErrorCode.VALIDATION_ERROR, flatten(errors).join('; ')),
  });
}
