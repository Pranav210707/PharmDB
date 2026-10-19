export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
    minimumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return dateString;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  } catch {
    return dateString;
  }
};

export const getDaysToExpiry = (expiryDateStr: string): number => {
  const today = new Date('2026-10-19'); // Consistent reference date matching current local mock time
  const expiry = new Date(expiryDateStr);
  const diffTime = expiry.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isExpiringSoon = (expiryDateStr: string, thresholdDays = 30): boolean => {
  const days = getDaysToExpiry(expiryDateStr);
  return days >= 0 && days <= thresholdDays;
};

export const isExpired = (expiryDateStr: string): boolean => {
  return getDaysToExpiry(expiryDateStr) < 0;
};
