export function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

export function formatCurrency(amount: number, currency: string): string {
  return `${amount.toLocaleString('vi-VN')} ${currency}`;
}
