import { useState } from 'react';
import academicMock from './mocks/academic.json';
import financeMock from './mocks/finance.json';
import { AcademicCard } from './components/AcademicCard';
import { FinanceCard } from './components/FinanceCard';
import { SearchBar } from './components/SearchBar';
import './styles/portal.css';

export default function App() {
  const [studentId, setStudentId] = useState('');
  const [showMockData, setShowMockData] = useState(false);

  function handleStudentIdChange(value: string) {
    setStudentId(value);
    setShowMockData(false);
  }

  function handleSearch(normalizedStudentId: string) {
    setStudentId(normalizedStudentId);
    setShowMockData(true);
  }

  function handleReset() {
    setStudentId('');
    setShowMockData(false);
  }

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
          onStudentIdChange={handleStudentIdChange}
          onSearch={handleSearch}
          onReset={handleReset}
        />
        <p className="demo-notice">
          FE-02 dùng mock B24DCCC001 để xem trước giao diện; chưa kết nối API.
        </p>

        <section className="results-section" aria-labelledby="results-title">
          <div className="results-heading">
            <div>
              <span className="section-kicker">HỒ SƠ CỦA BẠN</span>
              <h2 id="results-title">Thông tin tổng hợp</h2>
            </div>
            {showMockData && (
              <span className="sample-indicator">
                <span className="sample-indicator-dot" />
                Dữ liệu mẫu
              </span>
            )}
          </div>

          <div className="results-grid">
            <AcademicCard data={showMockData ? academicMock.data : null} />
            <FinanceCard data={showMockData ? financeMock.data : null} />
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
