export function formatTaskDate(dateValue: string) {
  const date = new Date(`${dateValue}T12:00:00`);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);

  const isoToday = today.toISOString().slice(0, 10);
  const isoTomorrow = tomorrow.toISOString().slice(0, 10);

  if (dateValue === isoToday) return 'اليوم';
  if (dateValue === isoTomorrow) return 'غدًا';

  return new Intl.DateTimeFormat('ar-EG', {
    day: 'numeric',
    month: 'short',
  }).format(date);
}

export function isOverdue(dateValue: string | null, completed: boolean) {
  if (!dateValue || completed) return false;
  return dateValue < new Date().toISOString().slice(0, 10);
}

export function fullArabicDate() {
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());
}
