// D-day and alert level for a task due date (dates as YYYY-MM-DD, compared by calendar day).
export function daysUntil(due: string, today: string): number {
  return Math.round((Date.parse(due + "T00:00:00Z") - Date.parse(today + "T00:00:00Z")) / 86_400_000);
}
export type Alert = "완료" | "기한 초과" | "오늘 마감" | "임박" | "여유";
export function alertLevel(due: string, today: string, status: string): Alert {
  if (status === "완료") return "완료";
  const d = daysUntil(due, today);
  if (d < 0) return "기한 초과";
  if (d === 0) return "오늘 마감";
  if (d <= 3) return "임박";
  return "여유";
}
export function dLabel(due: string, today: string): string {
  const d = daysUntil(due, today);
  return d === 0 ? "D-Day" : d > 0 ? `D-${d}` : `D+${-d}`;
}
export function todayKST(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
}

// Next weekly summary run: Monday 09:00 KST (= Monday 00:00 UTC), strictly after `now`.
export function nextWeeklyRun(now = new Date()): Date {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const add = (8 - d.getUTCDay()) % 7; // days until Monday
  d.setUTCDate(d.getUTCDate() + add);
  if (d.getTime() <= now.getTime()) d.setUTCDate(d.getUTCDate() + 7);
  return d;
}
