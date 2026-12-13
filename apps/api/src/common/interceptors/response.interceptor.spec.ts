import { CallHandler, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { lastValueFrom, of } from 'rxjs';
import {
  RESPONSE_MESSAGE_KEY,
  SKIP_RESPONSE_WRAP_KEY,
} from '../decorators/response-message.decorator';
import { ResponseInterceptor } from './response.interceptor';

function run(metadata: Record<string, unknown>, value: unknown): Promise<unknown> {
  const reflector = {
    getAllAndOverride: (key: string) => metadata[key],
  } as unknown as Reflector;
  const context = { getHandler: () => null, getClass: () => null } as unknown as ExecutionContext;
  const next: CallHandler = { handle: () => of(value) };
  return lastValueFrom(new ResponseInterceptor(reflector).intercept(context, next));
}

describe('ResponseInterceptor', () => {
  it('wraps data with a default message', async () => {
    await expect(run({}, { id: 1 })).resolves.toEqual({
      success: true,
      message: 'OK',
      data: { id: 1 },
    });
  });

  it('uses the @ResponseMessage message', async () => {
    await expect(run({ [RESPONSE_MESSAGE_KEY]: 'Job created' }, null)).resolves.toEqual({
      success: true,
      message: 'Job created',
      data: null,
    });
  });

  it('passes the value through when @SkipResponseWrap is set', async () => {
    await expect(run({ [SKIP_RESPONSE_WRAP_KEY]: true }, { ok: true })).resolves.toEqual({
      ok: true,
    });
  });
});
