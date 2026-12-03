import { API_ENDPOINTS } from '../config/api';
import type { AcademicStudent } from '../types/portal';
import { getJson, unwrapLookupData } from './apiRequest';

function isAcademicStudent(value: unknown): value is AcademicStudent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const student = value as Record<string, unknown>;
  return (
    typeof student.studentId === 'string' &&
    typeof student.fullName === 'string' &&
    typeof student.dateOfBirth === 'string' &&
    typeof student.gender === 'string' &&
    typeof student.className === 'string' &&
    typeof student.major === 'string' &&
    typeof student.academicStatus === 'string'
  );
}

export async function getAcademicStudent(
  studentId: string,
): Promise<AcademicStudent> {
  const response = await getJson(API_ENDPOINTS.academicStudent(studentId));
  return unwrapLookupData(response, 'academic-service', isAcademicStudent);
}
