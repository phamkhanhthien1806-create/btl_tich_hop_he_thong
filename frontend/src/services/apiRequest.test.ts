// Runtime validation coverage for: Student Portal API requests
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import academicMock from '../mocks/academic.json';
import financeMock from '../mocks/finance.json';
import { API_REQUEST_TIMEOUT_MS } from '../config/api';
import { getAcademicStudent } from './academicService';
import { getJson } from './apiRequest';
import { getFinanceTuition } from './financeService';

describe('Academic and Finance API services', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('loads camelCase data from both API response envelopes', async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce(new Response(JSON.stringify(academicMock)))
      .mockResolvedValueOnce(new Response(JSON.stringify(financeMock)));

    const [academic, finance] = await Promise.all([
      getAcademicStudent('B24DCCC001'),
      getFinanceTuition('B24DCCC001'),
    ]);

    expect(academic).toEqual(academicMock.data);
    expect(finance).toEqual(financeMock.data);
    expect(vi.mocked(fetch).mock.calls.map(([url]) => url)).toEqual([
      'http://localhost:8001/api/academic/students/B24DCCC001',
      'http://localhost:8002/api/finance/tuition/B24DCCC001',
    ]);
  });

  it('preserves HTTP status and API error code', async () => {
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          status: 'error',
          errorCode: 'STUDENT_NOT_FOUND',
          message: 'Not found',
        }),
        { status: 404 },
      ),
    );

    await expect(getJson('http://localhost:8001/not-found')).rejects.toMatchObject({
      name: 'ApiRequestError',
      kind: 'http',
      status: 404,
      errorCode: 'STUDENT_NOT_FOUND',
    });
  });

  it('classifies connection failures as network errors', async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(getJson('http://localhost:8001/unavailable')).rejects.toMatchObject({
      name: 'ApiRequestError',
      kind: 'network',
    });
  });

  it('aborts a request at the configured timeout', async () => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockImplementationOnce(
      (_input, init) =>
        new Promise<Response>((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('Aborted', 'AbortError'));
          });
        }),
    );

    const request = getJson('http://localhost:8001/slow');
    const assertion = expect(request).rejects.toMatchObject({
      kind: 'timeout',
    });

    await vi.advanceTimersByTimeAsync(API_REQUEST_TIMEOUT_MS);
    await assertion;
  });
});
