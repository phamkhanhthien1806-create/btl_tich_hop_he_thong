import { useRef, useState } from 'react';
import { AcademicCard } from './components/AcademicCard';
import { FinanceCard } from './components/FinanceCard';
import { SearchBar } from './components/SearchBar';
import { getAcademicStudent } from './services/academicService';
import { ApiRequestError } from './services/apiRequest';
import { getFinanceTuition } from './services/financeService';
import './styles/portal.css';
import type { LookupResult } from './types/lookup';
import { createEmptyLookupResult } from './types/lookup';
import type { AcademicStudent, FinanceTuition } from './types/portal';

export default function App() {
  const [studentId, setStudentId] = useState('');
  const [academicResult, setAcademicResult] = useState<LookupResult<AcademicStudent>>(
    createEmptyLookupResult<AcademicStudent>(),
  );
  const [financeResult, setFinanceResult] = useState<LookupResult<FinanceTuition>>(
    createEmptyLookupResult<FinanceTuition>(),
  );
  const [hasSearched, setHasSearched] = useState(false);
  const requestId = useRef(0);

  function handleStudentIdChange(value: string) {
    setStudentId(value);
    requestId.current += 1;
    setAcademicResult(createEmptyLookupResult());
    setFinanceResult(createEmptyLookupResult());
    setHasSearched(false);
  }

  async function handleSearch(normalizedStudentId: string) {
    const activeRequestId = ++requestId.current;
    setStudentId(normalizedStudentId);
    setAcademicResult({ data: null, error: null, loading: true });
    setFinanceResult({ data: null, error: null, loading: true });
    setHasSearched(false);

    const [academicResponse, financeResponse] = await Promise.allSettled([
      getAcademicStudent(normalizedStudentId),
      getFinanceTuition(normalizedStudentId),
    ]);

    if (activeRequestId !== requestId.current) {
      return;
    }

    setAcademicResult(
      academicResponse.status === 'fulfilled'
        ? { data: academicResponse.value, error: null, loading: false }
        : {
            data: null,
            error: toApiRequestError(academicResponse.reason),
            loading: false,
          },
    );
    setFinanceResult(
      financeResponse.status === 'fulfilled'
        ? { data: financeResponse.value, error: null, loading: false }
        : {
            data: null,
            error: toApiRequestError(financeResponse.reason),
            loading: false,
          },
    );
    setHasSearched(true);
  }

  function handleReset() {
    requestId.current += 1;
    setStudentId('');
    setAcademicResult(createEmptyLookupResult());
    setFinanceResult(createEmptyLookupResult());
    setHasSearched(false);
  }

  const isLoading = academicResult.loading || financeResult.loading;

  return (
    <div className="portal-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Student Portal - Trang chủ">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M4 12.5 16 6l12 6.5L16 19 4 12.5Z" />
              <path d="M9 15.4v6.2c4.3 3.2 9.7 3.2 14 0v-6.2" />
              <path d="M28 13v8" />
            </svg>
          </span>
          <span className="brand-name">Student Portal</span>
        </a>
        <span className="topbar-caption">CỔNG THÔNG TIN SINH VIÊN</span>
      </header>

      <main className="page-content">
        <section className="welcome-section" aria-labelledby="page-title">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            TRA CỨU THÔNG TIN
          </div>
          <h1 id="page-title">Xin chào, sinh viên</h1>
          <p className="page-intro">
            Xem nhanh hồ sơ học tập và tình hình học phí của bạn tại đây.
          </p>
        </section>

        <SearchBar
          studentId={studentId}
          isLoading={isLoading}
          onStudentIdChange={handleStudentIdChange}
          onSearch={handleSearch}
          onReset={handleReset}
        />
        <p className="demo-notice">
          Kết quả được tải trực tiếp từ dịch vụ học vụ và tài chính.
        </p>

        <section className="results-section" aria-labelledby="results-title">
          <div className="results-heading">
            <div>
              <span className="section-kicker">HỒ SƠ CỦA BẠN</span>
              <h2 id="results-title">Thông tin tổng hợp</h2>
            </div>
            {hasSearched && (
              <span className="sample-indicator">
                <span className="sample-indicator-dot" />
                Kết quả tra cứu
              </span>
            )}
          </div>

          <div className="results-grid">
            <AcademicCard
              data={academicResult.data}
              error={academicResult.error}
              loading={academicResult.loading}
            />
            <FinanceCard
              data={financeResult.data}
              error={financeResult.error}
              loading={financeResult.loading}
            />
          </div>
        </section>

        <footer className="page-footer">
          <span>Student Portal</span>
          <span>Tra cứu học vụ và học phí trong một nơi</span>
        </footer>
      </main>
    </div>
  );
}

function toApiRequestError(error: unknown): ApiRequestError {
  if (error instanceof ApiRequestError) {
    return error;
  }

  return new ApiRequestError(
    error instanceof Error ? error.message : 'Unexpected API request failure.',
    'invalid-response',
  );
}
