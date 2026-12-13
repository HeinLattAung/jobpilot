import { SetMetadata } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'response:message';
export const SKIP_RESPONSE_WRAP_KEY = 'response:skipWrap';

/** Sets the `message` of the `{ success, message, data }` envelope for a route. */
export const ResponseMessage = (message: string) => SetMetadata(RESPONSE_MESSAGE_KEY, message);

/** Returns the handler's value as-is (used by GET /health, which must stay `{ ok: true }`). */
export const SkipResponseWrap = () => SetMetadata(SKIP_RESPONSE_WRAP_KEY, true);
