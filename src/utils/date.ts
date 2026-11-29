export function getLocalIsoDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTaskDate(dateValue: string) {
  const date = new Date(`${dateValue}T12:00:00`);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const isoToday = getLocalIsoDate(today);
  const isoTomorrow = getLocalIsoDate(tomorrow);

  if (dateValue === isoToday) return 'اليوم';
  if (dateValue === isoTomorrow) return 'غدًا';

  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function isOverdue(dateValue: string | null, completed: boolean) {
  if (!dateValue || completed) return false;
  return dateValue < getLocalIsoDate();
}

export function fullArabicDate() {
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}
