import { HydrationEntry, IntervalBucket, WeeklyPoint } from '../types';

export const TARGET_ML = 1500;
export const REMINDER_HOURS = [7, 9, 11, 13, 15, 17, 19];

const INTERVALS = [
  { label: '07:00–10:00', start: 7, end: 10 },
  { label: '10:00–13:00', start: 10, end: 13 },
  { label: '13:00–16:00', start: 13, end: 16 },
  { label: '16:00–19:00', start: 16, end: 19 },
  { label: '19:00–20:00', start: 19, end: 20 }
];

function formatKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function sameDay(a: Date, b: Date): boolean {
  return formatKey(a) === formatKey(b);
}

export function getEntriesForDay(entries: HydrationEntry[], date: Date): HydrationEntry[] {
  return entries.filter((entry) => sameDay(new Date(entry.timestamp), date));
}

export function getDailyTotal(entries: HydrationEntry[], date: Date): number {
  return getEntriesForDay(entries, date).reduce((sum, entry) => sum + entry.amount, 0);
}

export function getWeekDays(reference: Date): Date[] {
  const days: Date[] = [];
  const start = new Date(reference);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - 6);

  for (let i = 0; i < 7; i += 1) {
    const next = new Date(start);
    next.setDate(start.getDate() + i);
    days.push(next);
  }

  return days;
}

export function getWeeklyChartPoints(entries: HydrationEntry[], reference: Date): WeeklyPoint[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return getWeekDays(reference).map((date) => {
    const total = getDailyTotal(entries, date);
    return {
      label: dayNames[date.getDay()],
      value: total,
      achieved: total >= TARGET_ML
    };
  });
}

export function getAverageDailyIntake(entries: HydrationEntry[], reference: Date): number {
  const weekly = getWeeklyChartPoints(entries, reference);
  const total = weekly.reduce((sum, point) => sum + point.value, 0);
  return total / 7 / 1000;
}

export function getGoalHistory(entries: HydrationEntry[], reference: Date): { date: string; achieved: boolean }[] {
  return getWeeklyChartPoints(entries, reference).map((point) => ({ date: point.label, achieved: point.achieved }));
}

export function getIntervalBuckets(entries: HydrationEntry[], date: Date): IntervalBucket[] {
  const buckets: IntervalBucket[] = INTERVALS.map((interval) => ({ label: interval.label, count: 0 }));

  getEntriesForDay(entries, date).forEach((entry) => {
    const hour = new Date(entry.timestamp).getHours();
    const bucket = INTERVALS.find((interval) => hour >= interval.start && hour < interval.end);
    if (bucket) {
      const target = buckets.find((item) => item.label === bucket.label);
      if (target) {
        target.count += 1;
      }
    }
  });

  return buckets;
}

export function getTopHydrationInterval(buckets: IntervalBucket[]): string {
  const maxBucket = buckets.reduce((best, current) => (current.count > best.count ? current : best), buckets[0]);
  return maxBucket.count > 0 ? maxBucket.label : 'No water logged yet';
}

export function getReminderResponseCount(entries: HydrationEntry[], reference: Date): number {
  let count = 0;
  const days = getWeekDays(reference);
  const windowMs = 30 * 60 * 1000;

  days.forEach((day) => {
    REMINDER_HOURS.forEach((hour) => {
      const windowStart = new Date(day);
      windowStart.setHours(hour, 0, 0, 0);
      const windowEnd = windowStart.getTime() + windowMs;
      if (entries.some((entry) => entry.timestamp >= windowStart.getTime() && entry.timestamp < windowEnd)) {
        count += 1;
      }
    });
  });

  return count;
}
