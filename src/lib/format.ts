// Dates in the data are ISO days ("2027-01-14") and times are 24-hour local times ("18:30").
// Everything is formatted in UTC so a day never shifts with the build machine's time zone.

const locale = "en-CA";

const day = (iso: string) => new Date(`${iso}T12:00:00Z`);

const formatDay = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(day(iso));

/** "Thu", or "Thursday" with `long` */
export const weekday = (iso: string, style: "short" | "long" = "short") =>
  formatDay(iso, { weekday: style });

/** "Jan 14" */
export const shortDate = (iso: string) => formatDay(iso, { month: "short", day: "numeric" });

/** "6:30 p.m." */
export function clockTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2000, 0, 1, hours, minutes)));
}

/** "6:30–8:30 p.m.", or "11:30 a.m.–1:00 p.m." across noon */
export function timeRange(start: string, end?: string) {
  const from = clockTime(start);
  if (!end) return from;
  const to = clockTime(end);
  const period = / [ap]\.m\.$/;
  const sameHalf = from.match(period)?.[0] === to.match(period)?.[0];
  return `${sameHalf ? from.replace(period, "") : from}–${to}`;
}

/** "2,140" */
export const count = (value: number) => value.toLocaleString(locale);
