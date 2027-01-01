export type Session = "pre" | "regular" | "post" | "closed";

export interface MarketStatus {
  session: Session;
  label: string;
  isOpen: boolean;
}

// Official US cash equity schedule, checked 2027-01-01.
// https://www.nasdaq.com/market-activity/stock-market-holiday-schedule
// Keep the exchange timezone independent of a visitor's display preferences.
export const EXCHANGE_ZONE = "America/New_York";
const holidays = new Set([
  "2026-01-01", "2026-01-19", "2026-02-16", "2026-04-03", "2026-05-25",
  "2026-06-19", "2026-07-03", "2026-09-07", "2026-11-26", "2026-12-25",
  "2027-01-01", "2027-01-18", "2027-02-15", "2027-03-26", "2027-05-31",
  "2027-06-18", "2027-07-05", "2027-09-06", "2027-11-25", "2027-12-24",
]);
const earlyCloses = new Set(["2026-11-27", "2026-12-24", "2027-11-26"]);
const eastern = new Intl.DateTimeFormat("en-US", {
  timeZone: EXCHANGE_ZONE, weekday: "short", year: "numeric", month: "2-digit",
  day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

function closed(label: string): MarketStatus {
  return { session: "closed", label, isOpen: false };
}

/** Scheduled regular hours only. Does not infer unexpected halts from the clock. */
export function getMarketSession(now: Date = new Date()): MarketStatus {
  const parts = Object.fromEntries(eastern.formatToParts(now).map(p => [p.type, p.value]));
  const day = [parts.year, parts.month, parts.day].join("-");
  const mins = Number(parts.hour) * 60 + Number(parts.minute);
  if (parts.weekday === "Sat" || parts.weekday === "Sun") return closed("Markets closed · weekend");
  if (holidays.has(day)) return closed("Markets closed · holiday");
  if (parts.year !== "2026" && parts.year !== "2027") return closed("Schedule unavailable");
  if (mins < 240 || mins >= 1200) return closed("Markets closed");
  if (mins < 570) return { session: "pre", label: "Pre-market", isOpen: false };
  if (earlyCloses.has(day) && mins >= 780) return closed("Regular session ended · early close");
  if (mins < 960) return { session: "regular", label: "Regular hours", isOpen: true };
  return { session: "post", label: "After-hours", isOpen: false };
}
