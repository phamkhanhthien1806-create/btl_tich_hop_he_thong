export const STUDENT_ID_VALIDATION_MESSAGE =
  'Mã sinh viên không hợp lệ. Vui lòng nhập đúng định dạng (VD: B24DCCC001).';

type StudentIdValidationResult =
  | { valid: true; studentId: string }
  | { valid: false; message: string };

const STUDENT_ID_PATTERN = /^B\d{2}[A-Z]{4}\d{3}$/;

export function validateStudentId(value: string): StudentIdValidationResult {
  const studentId = value.trim().toUpperCase();

  if (studentId.length !== 10 || !STUDENT_ID_PATTERN.test(studentId)) {
    return { valid: false, message: STUDENT_ID_VALIDATION_MESSAGE };
  }

  return { valid: true, studentId };
}
