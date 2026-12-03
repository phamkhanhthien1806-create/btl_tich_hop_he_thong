import type { AcademicStudent } from '../types/portal';
import { formatDate } from '../utils/formatters';

interface AcademicCardProps {
  data: AcademicStudent | null;
}

export function AcademicCard({ data }: AcademicCardProps) {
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

      {data ? (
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
