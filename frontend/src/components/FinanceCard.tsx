import type { FinanceTuition } from '../types/portal';
import type { ApiRequestError } from '../services/apiRequest';
import type { LookupState } from '../types/lookup';
import { formatCurrency, formatDate } from '../utils/formatters';

interface FinanceCardProps {
  state: LookupState<FinanceTuition>;
  studentId: string;
  onRetry: () => void;
}

function getErrorMessage(error: ApiRequestError, studentId: string): string {
  if (error.kind === 'timeout') {
    return 'Dịch vụ Tài chính không phản hồi trong thời gian chờ 5000ms.';
  }
  if (error.kind === 'network') {
    return 'Không thể kết nối tới dịch vụ Tài chính. Kiểm tra Backend và CORS.';
  }
  if (error.kind === 'invalid-response') {
    return 'Dịch vụ Tài chính trả về dữ liệu không đúng API Contract.';
  }
  if (error.status === 400) {
    return 'Dịch vụ Tài chính từ chối mã sinh viên (HTTP 400).';
  }
  if (error.status === 404) {
    return `Không tìm thấy thông tin học phí cho mã ${studentId}.`;
  }
  if (error.status === 503) {
    return 'Dịch vụ Tài chính tạm thời không phản hồi (HTTP 503).';
  }
  return `Dịch vụ Tài chính trả về lỗi HTTP ${error.status ?? 'không xác định'}.`;
}

export function FinanceCard({ state, studentId, onRetry }: FinanceCardProps) {
  const data = state.status === 'success' ? state.data : null;
  return (
    <article className="result-card finance-card" aria-labelledby="finance-title">
      <header className="card-header">
        <div className="card-heading-group">
          <span className="card-icon finance-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <rect x="4" y="6" width="16" height="13" rx="2" />
              <path d="M4 10h16m-12 5h4" />
              <path d="M8 3.8v2.1m8-2.1v2.1" />
            </svg>
          </span>
          <div>
            <span className="card-kicker">FINANCE</span>
            <h3 id="finance-title">Thông tin học phí</h3>
          </div>
        </div>
        {data && (
          <span
            className={`status-badge ${
              data.paymentStatus === 'Đã hoàn thành'
                ? 'status-green'
                : 'status-amber'
            }`}
          >
            <span className="status-dot" />
            {data.paymentStatus}
          </span>
        )}
      </header>

      {state.status === 'loading' ? (
        <div className="service-state" role="status" aria-live="polite">
          <span className="loading-spinner" aria-hidden="true" />
          <span>Đang tải thông tin học phí...</span>
        </div>
      ) : state.status !== 'idle' && state.status !== 'success' ? (
        <div className="service-state service-error-state" role="alert">
          <strong>
            {state.status === 'not-found'
              ? 'Không tìm thấy thông tin học phí'
              : 'Không thể tải thông tin học phí'}
          </strong>
          <span>{getErrorMessage(state.error, studentId)}</span>
          <button
            className="button button-retry"
            type="button"
            onClick={onRetry}
            aria-label="Thử lại thông tin học phí"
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
            <dt>Học kỳ</dt>
            <dd>{data.semester}</dd>
          </div>
          <div className="detail-row">
            <dt>Tổng học phí</dt>
            <dd>{formatCurrency(data.totalFee, data.currency)}</dd>
          </div>
          <div className="detail-row">
            <dt>Đã thanh toán</dt>
            <dd>{formatCurrency(data.paidAmount, data.currency)}</dd>
          </div>
          <div className="detail-row debt-row">
            <dt>Số tiền còn nợ</dt>
            <dd>{formatCurrency(data.remainingDebt, data.currency)}</dd>
          </div>
          <div className="detail-row">
            <dt>Hạn nộp</dt>
            <dd>{formatDate(data.dueDate)}</dd>
          </div>
          <div className="detail-row">
            <dt>Trạng thái thanh toán</dt>
            <dd>{data.paymentStatus}</dd>
          </div>
        </dl>
      ) : (
        <div className="empty-state" role="status">
          <span className="empty-icon finance-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <rect x="5" y="7" width="22" height="18" rx="3" />
              <path d="M5 12h22m-15 7h6" />
            </svg>
          </span>
          <strong>Chưa có thông tin học phí</strong>
          <span>Kết quả học phí sẽ hiển thị độc lập tại khu vực này.</span>
        </div>
      )}
    </article>
  );
}
