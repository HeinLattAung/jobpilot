import { ExecutionContext, createParamDecorator } from '@nestjs/common';

export interface CurrentUser {
  id: string;
}

/** Injects the logged-in user: `me(@AuthUser() user: CurrentUser)`. */
export const AuthUser = createParamDecorator(
  (_: unknown, context: ExecutionContext): CurrentUser =>
    context.switchToHttp().getRequest<{ user: CurrentUser }>().user,
);
