import type { FormEvent } from 'react';

interface SearchBarProps {
  studentId: string;
  onStudentIdChange: (value: string) => void;
  onSearch: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}

export function SearchBar({
  studentId,
  onStudentIdChange,
  onSearch,
  onReset,
}: SearchBarProps) {
  return (
    <form className="search-panel" onSubmit={onSearch}>
      <label className="search-label" htmlFor="student-id">
        Mã sinh viên
      </label>
      <div className="search-controls">
        <div className="input-wrap">
          <svg
            className="input-icon"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="11" cy="8" r="3.2" />
            <path d="M4.8 19c.6-3.1 2.8-4.8 6.2-4.8s5.6 1.7 6.2 4.8" />
            <path d="M18 8h3m-1.5-1.5v3" />
          </svg>
          <input
            id="student-id"
            name="studentId"
            type="text"
            value={studentId}
            onChange={(event) => onStudentIdChange(event.target.value)}
            placeholder="Ví dụ: B24DCCC001"
            autoComplete="off"
          />
        </div>
        <button className="button button-primary" type="submit">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="8.8" cy="8.8" r="5.6" />
            <path d="m13 13 4 4" />
          </svg>
          Tra cứu
        </button>
        <button className="button button-secondary" type="button" onClick={onReset}>
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4.5 7A6 6 0 1 1 4 11" />
            <path d="M4.5 3.8V7H8" />
          </svg>
          Làm mới
        </button>
      </div>
    </form>
  );
}
