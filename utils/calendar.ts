export type CalendarViewMode = 'month' | 'week' | 'day';

const DAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];
const MONTHS_JP = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];

export { DAYS_JP, MONTHS_JP };

export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getWeekDates(centerDate: Date): Date[] {
  const dates: Date[] = [];
  const day = centerDate.getDay();
  const start = new Date(centerDate);
  start.setDate(start.getDate() - day);
  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export function getMonthDates(year: number, month: number): Date[] {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay(); // 0=Sun
  const dates: Date[] = [];

  // Fill from previous month
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = new Date(year, month, -i);
    dates.push(d);
  }

  // Current month days
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  for (let i = 1; i <= daysInMonth; i++) {
    dates.push(new Date(year, month, i));
  }

  // Fill remaining to make 42 (6 rows)
  while (dates.length < 42) {
    const nextDay = dates.length - startOffset - daysInMonth + 1;
    dates.push(new Date(year, month + 1, nextDay));
  }

  return dates;
}

export function getHeaderLabel(
  date: Date,
  viewMode: CalendarViewMode
): string {
  const y = date.getFullYear();
  const monthLabel = MONTHS_JP[date.getMonth()];

  switch (viewMode) {
    case 'month':
      return `${y}年 ${monthLabel}`;
    case 'week': {
      const weekDates = getWeekDates(date);
      const start = weekDates[0];
      const end = weekDates[6];
      return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`;
    }
    case 'day':
      return `${y}年 ${date.getMonth() + 1}月${date.getDate()}日 (${DAYS_JP[date.getDay()]})`;
  }
}

export function navigate(date: Date, viewMode: CalendarViewMode, direction: number): Date {
  const next = new Date(date);
  switch (viewMode) {
    case 'month':
      next.setMonth(next.getMonth() + direction);
      break;
    case 'week':
      next.setDate(next.getDate() + direction * 7);
      break;
    case 'day':
      next.setDate(next.getDate() + direction);
      break;
  }
  return next;
}
