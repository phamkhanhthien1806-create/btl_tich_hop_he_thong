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
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('logs a successful response without exposing the student ID', async () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify(academicMock)),
    );

    await getAcademicStudent('B24DCCC001');

    expect(infoSpy).toHaveBeenCalledWith(
      '[Student Portal API] Request started',
      expect.objectContaining({
        method: 'GET',
        url: 'http://localhost:8001/api/academic/students/:studentId',
        timeoutMs: API_REQUEST_TIMEOUT_MS,
      }),
    );
    expect(infoSpy).toHaveBeenCalledWith(
      '[Student Portal API] Response received',
      expect.objectContaining({
        url: 'http://localhost:8001/api/academic/students/:studentId',
        status: 200,
        reachable: true,
      }),
    );
    expect(JSON.stringify(infoSpy.mock.calls)).not.toContain('B24DCCC001');
  });

  it('logs HTTP errors as responses received from the API', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.mocked(fetch).mockResolvedValueOnce(
      new Response(JSON.stringify({ message: 'Not found' }), { status: 404 }),
    );

    await expect(
      getJson('http://localhost:8001/api/academic/students/B24DCCC001'),
    ).rejects.toMatchObject({ kind: 'http', status: 404 });

    expect(warnSpy).toHaveBeenCalledWith(
      '[Student Portal API] HTTP error response received',
      expect.objectContaining({ status: 404, reachable: true }),
    );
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
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError('Failed to fetch'));

    await expect(getJson('http://localhost:8001/unavailable')).rejects.toMatchObject({
      name: 'ApiRequestError',
      kind: 'network',
    });
    expect(errorSpy).toHaveBeenCalledWith(
      '[Student Portal API] Request failed',
      expect.objectContaining({
        kind: 'network',
        hint: 'Check backend status, port, and CORS configuration.',
      }),
    );
  });

  it('aborts a request at the configured timeout', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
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
    expect(errorSpy).toHaveBeenCalledWith(
      '[Student Portal API] Request failed',
      expect.objectContaining({ kind: 'timeout' }),
    );
  });
});
