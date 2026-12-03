import { API_REQUEST_TIMEOUT_MS } from '../config/api';

export type ApiRequestErrorKind =
  | 'http'
  | 'network'
  | 'timeout'
  | 'invalid-response';

export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly kind: ApiRequestErrorKind,
    readonly status?: number,
    readonly errorCode?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

interface ApiErrorBody {
  errorCode?: string;
  message?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function isLookupData<T>(
  value: unknown,
  isData: (data: unknown) => data is T,
): value is { status: 'success'; service: string; data: T } {
  return (
    isRecord(value) &&
    value.status === 'success' &&
    typeof value.service === 'string' &&
    isData(value.data)
  );
}

function getApiErrorBody(value: unknown): ApiErrorBody {
  if (!isRecord(value)) {
    return {};
  }

  return {
    errorCode: typeof value.errorCode === 'string' ? value.errorCode : undefined,
    message: typeof value.message === 'string' ? value.message : undefined,
  };
}

export async function getJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    let body: unknown;
    try {
      body = await response.json();
    } catch {
      if (!response.ok) {
        throw new ApiRequestError(
          `The API returned HTTP ${response.status} without a valid JSON error body.`,
          'http',
          response.status,
        );
      }

      throw new ApiRequestError(
        'The API returned an invalid JSON response.',
        'invalid-response',
        response.status,
      );
    }

    if (!response.ok) {
      const apiError = getApiErrorBody(body);
      throw new ApiRequestError(
        apiError.message ?? `The API returned HTTP ${response.status}.`,
        'http',
        response.status,
        apiError.errorCode,
      );
    }

    return body;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }

    if (timedOut) {
      throw new ApiRequestError(
        `Request timed out after ${API_REQUEST_TIMEOUT_MS}ms.`,
        'timeout',
      );
    }

    throw new ApiRequestError(
      error instanceof Error ? error.message : 'Network request failed.',
      'network',
    );
  } finally {
    globalThis.clearTimeout(timeoutId);
  }
}

export function unwrapLookupData<T>(
  response: unknown,
  service: string,
  isData: (data: unknown) => data is T,
): T {
  if (
    !isLookupData(response, isData) ||
    response.service !== service
  ) {
    throw new ApiRequestError(
      `The ${service} API response does not match the expected JSON contract.`,
      'invalid-response',
    );
  }

  return response.data;
}
