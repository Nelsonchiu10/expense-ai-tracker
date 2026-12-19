export const TIME_ZONE = "Asia/Taipei";

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];

// 日期一律用 YYYY-MM-DD 字串，計算時走 UTC，避免時區造成差一天
function toUtcDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function getToday() {
  // en-CA 的日期格式就是 YYYY-MM-DD
  return new Date().toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
}

export function addDays(date: string, days: number) {
  const result = toUtcDate(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export function monthOf(date: string) {
  return date.slice(0, 7);
}

export function yearOf(date: string) {
  return date.slice(0, 4);
}

export function monthsInYear(year: string) {
  return Array.from(
    { length: 12 },
    (_, index) => `${year}-${String(index + 1).padStart(2, "0")}`,
  );
}

export function addMonths(month: string, count: number) {
  const result = toUtcDate(`${month}-01`);
  result.setUTCMonth(result.getUTCMonth() + count);
  return result.toISOString().slice(0, 7);
}

export function daysInMonth(month: string) {
  const days: string[] = [];
  for (let day = `${month}-01`; monthOf(day) === month; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}

export function weekdayOf(date: string) {
  return WEEKDAYS[toUtcDate(date).getUTCDay()];
}

export function formatMonth(month: string) {
  const [year, value] = month.split("-").map(Number);
  return `${year} 年 ${value} 月`;
}

export function formatDay(date: string) {
  const [, month, day] = date.split("-").map(Number);
  return `${month} 月 ${day} 日 週${weekdayOf(date)}`;
}
