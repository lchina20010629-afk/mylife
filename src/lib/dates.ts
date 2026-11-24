const SHANGHAI = "Asia/Shanghai";

export function todayInBeijing(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SHANGHAI,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function beijingDayFromInstant(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return todayInBeijing(date);
}

export function isDayKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export function dayParts(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  const instant = new Date(Date.UTC(year, month - 1, date, 4, 0, 0));
  const weekday = new Intl.DateTimeFormat("zh-CN", {
    timeZone: SHANGHAI,
    weekday: "short",
  }).format(instant);
  return {
    year,
    month,
    date,
    weekday,
    title: `${month}月${date}日`,
    full: `${year}年${month}月${date}日`,
    monthKey: `${year}-${String(month).padStart(2, "0")}`,
    monthLabel: `${year}年${month}月`,
  };
}

export function formatClock(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: SHANGHAI,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(date);
}

export function toIso(value: Date | string) {
  const date = value instanceof Date ? value : new Date(value);
  return date.toISOString();
}
