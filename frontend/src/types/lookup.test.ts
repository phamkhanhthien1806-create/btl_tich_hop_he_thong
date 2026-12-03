import { describe, expect, it } from 'vitest';
import { ApiRequestError } from '../services/apiRequest';
import { createEmptyLookupState, createLookupErrorState } from './lookup';

describe('lookup UI state mapping', () => {
  it('starts in the initial state', () => {
    expect(createEmptyLookupState()).toEqual({ status: 'idle' });
  });

  it('keeps 404 and 503 as distinct service states', () => {
    expect(
      createLookupErrorState(new ApiRequestError('Not found', 'http', 404)),
    ).toMatchObject({ status: 'not-found' });
    expect(
      createLookupErrorState(
        new ApiRequestError('Unavailable', 'http', 503),
      ),
    ).toMatchObject({ status: 'service-error' });
  });

  it('keeps network and timeout failures distinct from HTTP failures', () => {
    expect(
      createLookupErrorState(new ApiRequestError('Offline', 'network')),
    ).toMatchObject({ status: 'network-error' });
    expect(
      createLookupErrorState(new ApiRequestError('Expired', 'timeout')),
    ).toMatchObject({ status: 'timeout' });
    expect(
      createLookupErrorState(new ApiRequestError('Invalid input', 'http', 400)),
    ).toMatchObject({ status: 'error' });
  });
});
