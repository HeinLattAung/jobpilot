import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from './error-codes';

/** An HTTP exception that carries one of our machine-readable error codes. */
export class AppException extends HttpException {
  constructor(
    readonly code: ErrorCode,
    message: string,
    status: HttpStatus,
  ) {
    super({ code, message }, status);
  }
}

export class AppBadRequestException extends AppException {
  constructor(code: ErrorCode, message: string) {
    super(code, message, HttpStatus.BAD_REQUEST);
  }
}

export class AppUnauthorizedException extends AppException {
  constructor(code: ErrorCode = ErrorCode.UNAUTHORIZED, message = 'Unauthorized') {
    super(code, message, HttpStatus.UNAUTHORIZED);
  }
}

export class AppForbiddenException extends AppException {
  constructor(message = 'Forbidden', code: ErrorCode = ErrorCode.FORBIDDEN) {
    super(code, message, HttpStatus.FORBIDDEN);
  }
}

export class AppNotFoundException extends AppException {
  constructor(code: ErrorCode, message: string) {
    super(code, message, HttpStatus.NOT_FOUND);
  }
}

export class AppConflictException extends AppException {
  constructor(code: ErrorCode, message: string) {
    super(code, message, HttpStatus.CONFLICT);
  }
}
