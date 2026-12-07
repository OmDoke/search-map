const DAY = 86_400_000;

export function istDate(d: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(d);
}

export function addDays(iso: string, n: number) {
  return new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

export function weekday(iso: string) {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

export function upcomingWeekend(today: string) {
  const dow = weekday(today);
  const sat = dow === 6 ? today : dow === 0 ? addDays(today, -1) : addDays(today, 6 - dow);
  return { sat, sun: addDays(sat, 1) };
}

export type Holiday = { date: string; name: string };

export function longWeekendFor(sat: string, holidays: Holiday[]) {
  const fri = addDays(sat, -1);
  const sun = addDays(sat, 1);
  const mon = addDays(sat, 2);
  const bridge = holidays.filter((h) => h.date === fri || h.date === mon);
  if (bridge.length) {
    return {
      value: 1,
      info: { name: bridge[0].name, dates: [bridge[0].date === fri ? fri : sat, bridge[0].date === mon ? mon : sun] },
    };
  }
  if (holidays.some((h) => h.date === sat || h.date === sun)) return { value: 0.6, info: null };
  return { value: 0.3, info: null };
}

export function nextLongWeekend(today: string, holidays: Holiday[]) {
  const h = holidays
    .filter((x) => x.date >= today && (weekday(x.date) === 5 || weekday(x.date) === 1))
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  return h ? { name: h.name, date: h.date } : null;
}

const dayFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const timeFmt = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

export function formatDay(iso: string) {
  return dayFmt.format(new Date(`${iso}T00:00:00Z`));
}

export function formatTime(isoDateTime: string) {
  return timeFmt.format(new Date(isoDateTime));
}
