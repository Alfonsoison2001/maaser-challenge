// Currency formatter for MXN
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

// Short currency format (e.g., $15K)
export function formatCurrencyShort(amount: number): string {
  if (amount >= 1000000) {
    return `$${(amount / 1000000).toFixed(1)}M`;
  }
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
}

// Format month for display (e.g., "2024-01" -> "Enero 2024")
export function formatMonth(month: string): string {
  if (!month) return '';
  const [year, monthNum] = month.split('-');
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString('es-MX', {
    month: 'long',
    year: 'numeric',
  });
}

// Format month short (e.g., "2024-01" -> "Ene")
export function formatMonthShort(month: string): string {
  if (!month) return '';
  const [year, monthNum] = month.split('-');
  const date = new Date(parseInt(year), parseInt(monthNum) - 1);
  return date.toLocaleDateString('es-MX', {
    month: 'short',
  });
}

// Format percentage
export function formatPercentage(value: number): string {
  return `${value.toFixed(1)}%`;
}

// Format number with commas
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('es-MX').format(num);
}
