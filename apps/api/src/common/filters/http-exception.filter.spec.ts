import { ArgumentsHost, HttpException, HttpStatus, NotFoundException } from '@nestjs/common';
import { AppConflictException, AppNotFoundException } from '../errors/app.exception';
import { ErrorCode } from '../errors/error-codes';
import { HttpExceptionFilter } from './http-exception.filter';

function catchWith(exception: unknown): { status: number; body: unknown } {
  const captured: { status: number; body: unknown } = { status: 0, body: undefined };
  const res = {
    status(code: number) {
      captured.status = code;
      return this;
    },
    json(body: unknown) {
      captured.body = body;
    },
  };
  const host = {
    switchToHttp: () => ({ getResponse: () => res }),
  } as unknown as ArgumentsHost;
  new HttpExceptionFilter().catch(exception, host);
  return captured;
}

describe('HttpExceptionFilter', () => {
  it('keeps the code and message of an AppException', () => {
    expect(
      catchWith(new AppConflictException(ErrorCode.EMAIL_TAKEN, 'Email already registered')),
    ).toEqual({
      status: 409,
      body: { success: false, code: 'EMAIL_TAKEN', message: 'Email already registered' },
    });
    expect(
      catchWith(new AppNotFoundException(ErrorCode.JOB_NOT_FOUND, 'Job not found')).body,
    ).toMatchObject({
      code: 'JOB_NOT_FOUND',
    });
  });

  it('maps a plain Nest exception to a default code', () => {
    expect(catchWith(new NotFoundException('Cannot GET /nope'))).toEqual({
      status: 404,
      body: { success: false, code: 'NOT_FOUND', message: 'Cannot GET /nope' },
    });
  });

  it('joins array messages', () => {
    const ex = new HttpException(
      { message: ['a is required', 'b is too short'] },
      HttpStatus.BAD_REQUEST,
    );
    expect(catchWith(ex).body).toEqual({
      success: false,
      code: 'VALIDATION_ERROR',
      message: 'a is required; b is too short',
    });
  });

  it('maps 429 to RATE_LIMITED', () => {
    expect(
      catchWith(new HttpException('Too many', HttpStatus.TOO_MANY_REQUESTS)).body,
    ).toMatchObject({
      code: 'RATE_LIMITED',
    });
  });

  it('hides details of unknown errors behind a 500', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const result = catchWith(new Error('db password is hunter2'));
    expect(result).toEqual({
      status: 500,
      body: { success: false, code: 'INTERNAL_ERROR', message: 'Something went wrong' },
    });
  });
});
