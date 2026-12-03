import type { AcademicStudent } from '../types/portal';
import type { ApiRequestError } from '../services/apiRequest';
import type { LookupState } from '../types/lookup';
import { formatDate } from '../utils/formatters';

interface AcademicCardProps {
  state: LookupState<AcademicStudent>;
  studentId: string;
  onRetry: () => void;
}

function getErrorMessage(error: ApiRequestError, studentId: string): string {
  if (error.kind === 'timeout') {
    return 'Dịch vụ Đào tạo không phản hồi trong thời gian chờ 5000ms.';
  }
  if (error.kind === 'network') {
    return 'Không thể kết nối tới dịch vụ Đào tạo. Kiểm tra Backend và CORS.';
  }
  if (error.kind === 'invalid-response') {
    return 'Dịch vụ Đào tạo trả về dữ liệu không đúng API Contract.';
  }
  if (error.status === 400) {
    return 'Dịch vụ Đào tạo từ chối mã sinh viên (HTTP 400).';
  }
  if (error.status === 404) {
    return `Không tìm thấy thông tin học vụ cho mã ${studentId}.`;
  }
  if (error.status === 503) {
    return 'Dịch vụ Đào tạo tạm thời không phản hồi (HTTP 503).';
  }
  return `Dịch vụ Đào tạo trả về lỗi HTTP ${error.status ?? 'không xác định'}.`;
}

export function AcademicCard({ state, studentId, onRetry }: AcademicCardProps) {
  const data = state.status === 'success' ? state.data : null;
  return (
    <article className="result-card academic-card" aria-labelledby="academic-title">
      <header className="card-header">
        <div className="card-heading-group">
          <span className="card-icon academic-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path d="M4 9.5 12 5l8 4.5-8 4.5-8-4.5Z" />
              <path d="M7.5 11.6v4.1c2.8 2 6.2 2 9 0v-4.1" />
              <path d="M20 10v5" />
            </svg>
          </span>
          <div>
            <span className="card-kicker">ACADEMIC</span>
            <h3 id="academic-title">Thông tin học vụ</h3>
          </div>
        </div>
        {data && (
          <span
            className={`status-badge ${
              data.academicStatus === 'Đang học' ? 'status-blue' : 'status-neutral'
            }`}
          >
            <span className="status-dot" />
            {data.academicStatus}
          </span>
        )}
      </header>

      {state.status === 'loading' ? (
        <div className="service-state" role="status" aria-live="polite">
          <span className="loading-spinner" aria-hidden="true" />
          <span>Đang tải thông tin học vụ...</span>
        </div>
      ) : state.status !== 'idle' && state.status !== 'success' ? (
        <div className="service-state service-error-state" role="alert">
          <strong>
            {state.status === 'not-found'
              ? 'Không tìm thấy thông tin học vụ'
              : 'Không thể tải thông tin học vụ'}
          </strong>
          <span>{getErrorMessage(state.error, studentId)}</span>
          <button
            className="button button-retry"
            type="button"
            onClick={onRetry}
            aria-label="Thử lại thông tin học vụ"
          >
            Thử lại
          </button>
        </div>
      ) : data ? (
        <dl className="detail-list">
          <div className="detail-row detail-row-emphasis">
            <dt>Mã sinh viên</dt>
            <dd className="student-id-value">{data.studentId}</dd>
          </div>
          <div className="detail-row">
            <dt>Họ và tên</dt>
            <dd className="student-name">{data.fullName}</dd>
          </div>
          <div className="detail-row">
            <dt>Ngày sinh</dt>
            <dd>{formatDate(data.dateOfBirth)}</dd>
          </div>
          <div className="detail-row">
            <dt>Giới tính</dt>
            <dd>{data.gender}</dd>
          </div>
          <div className="detail-row">
            <dt>Lớp hành chính</dt>
            <dd>{data.className}</dd>
          </div>
          <div className="detail-row">
            <dt>Ngành học</dt>
            <dd>{data.major}</dd>
          </div>
          <div className="detail-row">
            <dt>Tình trạng học tập</dt>
            <dd>{data.academicStatus}</dd>
          </div>
        </dl>
      ) : (
        <div className="empty-state" role="status">
          <span className="empty-icon academic-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M5 12.5 16 6l11 6.5L16 19 5 12.5Z" />
              <path d="M9 15v6c4.2 3 9.8 3 14 0v-6" />
            </svg>
          </span>
          <strong>Chưa có thông tin học vụ</strong>
          <span>Nhập mã sinh viên và chọn Tra cứu để xem hồ sơ.</span>
        </div>
      )}
    </article>
  );
}
