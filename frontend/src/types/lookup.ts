import type { ApiRequestError } from '../services/apiRequest';

export interface LookupResult<T> {
  data: T | null;
  error: ApiRequestError | null;
  loading: boolean;
}

export function createEmptyLookupResult<T>(): LookupResult<T> {
  return { data: null, error: null, loading: false };
}
