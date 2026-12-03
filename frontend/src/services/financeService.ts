import { API_ENDPOINTS } from '../config/api';
import type { FinanceTuition } from '../types/portal';
import { getJson, unwrapLookupData } from './apiRequest';

function isFinanceTuition(value: unknown): value is FinanceTuition {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const tuition = value as Record<string, unknown>;
  return (
    typeof tuition.studentId === 'string' &&
    typeof tuition.semester === 'string' &&
    typeof tuition.totalFee === 'number' &&
    typeof tuition.paidAmount === 'number' &&
    typeof tuition.remainingDebt === 'number' &&
    typeof tuition.currency === 'string' &&
    typeof tuition.dueDate === 'string' &&
    typeof tuition.paymentStatus === 'string'
  );
}

export async function getFinanceTuition(
  studentId: string,
): Promise<FinanceTuition> {
  const response = await getJson(API_ENDPOINTS.financeTuition(studentId));
  return unwrapLookupData(response, 'finance-service', isFinanceTuition);
}
