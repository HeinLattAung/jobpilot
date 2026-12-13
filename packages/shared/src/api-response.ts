import type { ErrorCode } from './errors';

export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  code: ErrorCode;
  message: string;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;
