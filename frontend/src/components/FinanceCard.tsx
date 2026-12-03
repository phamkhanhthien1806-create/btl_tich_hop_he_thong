import type { FinanceTuition } from '../types/portal';
import { formatCurrency, formatDate } from '../utils/formatters';

interface FinanceCardProps {
  data: FinanceTuition | null;
}

export function FinanceCard({ data }: FinanceCardProps) {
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

      {data ? (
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
