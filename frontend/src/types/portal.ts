export interface AcademicStudent {
  studentId: string;
  fullName: string;
  dateOfBirth: string;
  gender: string;
  className: string;
  major: string;
  academicStatus: string;
}

export interface FinanceTuition {
  studentId: string;
  semester: string;
  totalFee: number;
  paidAmount: number;
  remainingDebt: number;
  currency: string;
  dueDate: string;
  paymentStatus: string;
}
