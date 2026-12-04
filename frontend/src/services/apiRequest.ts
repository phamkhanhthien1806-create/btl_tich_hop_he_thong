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

function getSafeRequestUrl(url: string): string {
  try {
    const parsedUrl = new URL(url);
    parsedUrl.pathname = parsedUrl.pathname.replace(
      /(\/api\/(?:academic\/students|finance\/tuition)\/)[^/]+(?=\/?$)/i,
      '$1:studentId',
    );
    return `${parsedUrl.origin}${parsedUrl.pathname}`;
  } catch {
    return '[unparseable URL]';
  }
}

export async function getJson(url: string): Promise<unknown> {
  const controller = new AbortController();
  const safeUrl = getSafeRequestUrl(url);
  const startedAt = Date.now();
  let timedOut = false;
  const timeoutId = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, API_REQUEST_TIMEOUT_MS);

  if (import.meta.env.DEV) {
    console.info('[Student Portal API] Request started', {
      method: 'GET',
      url: safeUrl,
      timeoutMs: API_REQUEST_TIMEOUT_MS,
    });
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (import.meta.env.DEV) {
      const responseDetails = {
        url: safeUrl,
        status: response.status,
        reachable: true,
        durationMs: Date.now() - startedAt,
      };

      if (response.ok) {
        console.info('[Student Portal API] Response received', responseDetails);
      } else {
        console.warn(
          '[Student Portal API] HTTP error response received',
          responseDetails,
        );
      }
    }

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
      if (error.kind === 'invalid-response' && import.meta.env.DEV) {
        console.error('[Student Portal API] Invalid response', {
          url: safeUrl,
          status: error.status,
          message: error.message,
        });
      }
      throw error;
    }

    if (timedOut) {
      const timeoutError = new ApiRequestError(
        `Request timed out after ${API_REQUEST_TIMEOUT_MS}ms.`,
        'timeout',
      );
      if (import.meta.env.DEV) {
        console.error('[Student Portal API] Request failed', {
          url: safeUrl,
          kind: timeoutError.kind,
          durationMs: Date.now() - startedAt,
          message: timeoutError.message,
        });
      }
      throw timeoutError;
    }

    const networkError = new ApiRequestError(
      error instanceof Error ? error.message : 'Network request failed.',
      'network',
    );
    if (import.meta.env.DEV) {
      console.error('[Student Portal API] Request failed', {
        url: safeUrl,
        kind: networkError.kind,
        durationMs: Date.now() - startedAt,
        message: networkError.message,
        hint: 'Check backend status, port, and CORS configuration.',
      });
    }
    throw networkError;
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
