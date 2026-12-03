const DEFAULT_ACADEMIC_API_BASE_URL = 'http://localhost:8001';
const DEFAULT_FINANCE_API_BASE_URL = 'http://localhost:8002';

function normalizeBaseUrl(value: string | undefined, fallback: string): string {
  return (value?.trim() || fallback).replace(/\/+$/, '');
}

export const API_BASE_URLS = {
  academic: normalizeBaseUrl(
    import.meta.env.VITE_ACADEMIC_API_BASE_URL,
    DEFAULT_ACADEMIC_API_BASE_URL,
  ),
  finance: normalizeBaseUrl(
    import.meta.env.VITE_FINANCE_API_BASE_URL,
    DEFAULT_FINANCE_API_BASE_URL,
  ),
} as const;

export const API_ENDPOINTS = {
  academicStudent: (studentId: string) =>
    `${API_BASE_URLS.academic}/api/academic/students/${encodeURIComponent(studentId)}`,
  financeTuition: (studentId: string) =>
    `${API_BASE_URLS.finance}/api/finance/tuition/${encodeURIComponent(studentId)}`,
} as const;

export const API_REQUEST_TIMEOUT_MS = 5000;
