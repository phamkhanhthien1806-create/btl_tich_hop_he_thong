import type { ApiRequestError } from '../services/apiRequest';

export type LookupState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | {
      status:
        | 'not-found'
        | 'service-error'
        | 'network-error'
        | 'timeout'
        | 'error';
      error: ApiRequestError;
    };

export function createEmptyLookupState<T>(): LookupState<T> {
  return { status: 'idle' };
}

export function createLookupErrorState(
  error: ApiRequestError,
): LookupState<never> {
  if (error.status === 404) {
    return { status: 'not-found', error };
  }
  if (error.status === 503) {
    return { status: 'service-error', error };
  }
  if (error.kind === 'network') {
    return { status: 'network-error', error };
  }
  if (error.kind === 'timeout') {
    return { status: 'timeout', error };
  }
  return { status: 'error', error };
}
