import { useRef, useState } from 'react';
import { AcademicCard } from './components/AcademicCard';
import { FinanceCard } from './components/FinanceCard';
import { SearchBar } from './components/SearchBar';
import { getAcademicStudent } from './services/academicService';
import { ApiRequestError } from './services/apiRequest';
import { getFinanceTuition } from './services/financeService';
import './styles/portal.css';
import type { LookupState } from './types/lookup';
import {
  createEmptyLookupState,
  createLookupErrorState,
} from './types/lookup';
import type { AcademicStudent, FinanceTuition } from './types/portal';

type LookupService = 'academic' | 'finance';

export default function App() {
  const [studentId, setStudentId] = useState('');
  const [academicState, setAcademicState] = useState<LookupState<AcademicStudent>>(
    createEmptyLookupState<AcademicStudent>(),
  );
  const [financeState, setFinanceState] = useState<LookupState<FinanceTuition>>(
    createEmptyLookupState<FinanceTuition>(),
  );
  const [hasSearched, setHasSearched] = useState(false);
  const searchGeneration = useRef(0);
  const requestAttempts = useRef({ academic: 0, finance: 0 });
  const activeRequests = useRef({ academic: false, finance: false });
  const currentLookupStudentId = useRef('');

  function handleStudentIdChange(value: string) {
    setStudentId(value);
    invalidateActiveLookup();
    setAcademicState(createEmptyLookupState());
    setFinanceState(createEmptyLookupState());
    setHasSearched(false);
  }

  async function handleSearch(normalizedStudentId: string) {
    if (activeRequests.current.academic || activeRequests.current.finance) {
      return;
    }

    const generation = ++searchGeneration.current;
    currentLookupStudentId.current = normalizedStudentId;
    setStudentId(normalizedStudentId);
    setAcademicState({ status: 'loading' });
    setFinanceState({ status: 'loading' });
    setHasSearched(true);

    await Promise.allSettled([
      loadService(
        'academic',
        normalizedStudentId,
        generation,
        getAcademicStudent,
        setAcademicState,
      ),
      loadService(
        'finance',
        normalizedStudentId,
        generation,
        getFinanceTuition,
        setFinanceState,
      ),
    ]);
  }

  function handleRetry(service: LookupService) {
    const lookupStudentId = currentLookupStudentId.current;
    if (!lookupStudentId || activeRequests.current[service]) {
      return;
    }

    const generation = searchGeneration.current;
    if (service === 'academic') {
      setAcademicState({ status: 'loading' });
      void loadService(
        service,
        lookupStudentId,
        generation,
        getAcademicStudent,
        setAcademicState,
      );
      return;
    }

    setFinanceState({ status: 'loading' });
    void loadService(
      service,
      lookupStudentId,
      generation,
      getFinanceTuition,
      setFinanceState,
    );
  }

  function handleReset() {
    invalidateActiveLookup();
    setStudentId('');
    setAcademicState(createEmptyLookupState());
    setFinanceState(createEmptyLookupState());
    setHasSearched(false);
  }

  async function loadService<T>(
    service: LookupService,
    lookupStudentId: string,
    generation: number,
    request: (id: string) => Promise<T>,
    setState: (state: LookupState<T>) => void,
  ) {
    const attempt = ++requestAttempts.current[service];
    activeRequests.current[service] = true;

    try {
      const data = await request(lookupStudentId);
      if (isCurrentRequest(service, generation, attempt)) {
        setState({ status: 'success', data });
      }
    } catch (error) {
      if (isCurrentRequest(service, generation, attempt)) {
        setState(createLookupErrorState(toApiRequestError(error)));
      }
    } finally {
      if (requestAttempts.current[service] === attempt) {
        activeRequests.current[service] = false;
      }
    }
  }

  function isCurrentRequest(
    service: LookupService,
    generation: number,
    attempt: number,
  ) {
    return (
      searchGeneration.current === generation &&
      requestAttempts.current[service] === attempt
    );
  }

  function invalidateActiveLookup() {
    searchGeneration.current += 1;
    requestAttempts.current.academic += 1;
    requestAttempts.current.finance += 1;
    activeRequests.current.academic = false;
    activeRequests.current.finance = false;
    currentLookupStudentId.current = '';
  }

  const isLoading =
    academicState.status === 'loading' || financeState.status === 'loading';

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
              state={academicState}
              studentId={studentId}
              onRetry={() => handleRetry('academic')}
            />
            <FinanceCard
              state={financeState}
              studentId={studentId}
              onRetry={() => handleRetry('finance')}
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
