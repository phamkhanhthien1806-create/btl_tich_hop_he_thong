import { useState, type FormEvent } from 'react';
import { validateStudentId } from '../utils/studentIdValidation';

interface SearchBarProps {
  studentId: string;
  isLoading: boolean;
  onStudentIdChange: (value: string) => void;
  onSearch: (studentId: string) => void;
  onReset: () => void;
}

export function SearchBar({
  studentId,
  isLoading,
  onStudentIdChange,
  onSearch,
  onReset,
}: SearchBarProps) {
  const [validationMessage, setValidationMessage] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading) {
      return;
    }

    const result = validateStudentId(studentId);
    if (!result.valid) {
      setValidationMessage(result.message);
      return;
    }

    setValidationMessage('');
    onSearch(result.studentId);
  }

  function handleStudentIdChange(value: string) {
    setValidationMessage('');
    onStudentIdChange(value);
  }

  function handleReset() {
    setValidationMessage('');
    onReset();
  }

  return (
    <form className="search-panel" onSubmit={handleSubmit} noValidate>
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
            onChange={(event) => handleStudentIdChange(event.target.value)}
            placeholder="Ví dụ: B24DCCC001"
            autoComplete="off"
            className={validationMessage ? 'input-invalid' : undefined}
            aria-invalid={Boolean(validationMessage)}
            aria-describedby={validationMessage ? 'student-id-error' : undefined}
          />
        </div>
        <button
          className="button button-primary"
          type="submit"
          disabled={isLoading}
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <circle cx="8.8" cy="8.8" r="5.6" />
            <path d="m13 13 4 4" />
          </svg>
          {isLoading ? 'Đang tra cứu...' : 'Tra cứu'}
        </button>
        <button
          className="button button-secondary"
          type="button"
          onClick={handleReset}
          disabled={isLoading}
        >
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4.5 7A6 6 0 1 1 4 11" />
            <path d="M4.5 3.8V7H8" />
          </svg>
          Làm mới
        </button>
      </div>
      {validationMessage && (
        <p className="search-error" id="student-id-error" role="alert">
          {validationMessage}
        </p>
      )}
    </form>
  );
}
