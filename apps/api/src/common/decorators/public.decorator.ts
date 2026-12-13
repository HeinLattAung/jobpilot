import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'auth:isPublic';

/** Opens a route to visitors who are not logged in. Every other route needs an access token. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
