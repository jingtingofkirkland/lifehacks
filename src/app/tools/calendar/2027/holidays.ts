/* ─────────────────── Holiday Data for 2027 ─────────────────── */

export type HolidayType = 'holiday' | 'bsd';

export interface Holiday {
  date: string;
  name: string;
  color: string;
  sticker?: string;
  type?: HolidayType;
  dayOff?: boolean; // true = company/federal day off, false/undefined = observance only
}

export const HOLIDAYS: Holiday[] = [
  /* ── US Holidays (days off) ── */
  { date: '2027-01-01', name: "New Year's Day",             color: 'blue',   sticker: 'fireworks', dayOff: true },
  { date: '2027-01-18', name: 'MLK Jr. Day',                color: 'purple', sticker: 'dove',      dayOff: true },
  { date: '2027-02-15', name: "Presidents' Day",            color: 'blue',   sticker: 'scroll',    dayOff: true },
  { date: '2027-05-31', name: 'Memorial Day',               color: 'red',    sticker: 'flag',      dayOff: true },
  { date: '2027-06-18', name: 'Juneteenth (observed)',      color: 'green',  sticker: 'fist',      dayOff: true },
  { date: '2027-07-05', name: 'Independence Day (observed)', color: 'red',   sticker: 'flag',      dayOff: true },
  { date: '2027-09-06', name: 'Labor Day',                  color: 'blue',   sticker: 'star',      dayOff: true },
  { date: '2027-11-11', name: 'Veterans Day',               color: 'red',    sticker: 'poppy',     dayOff: true },
  { date: '2027-11-25', name: 'Thanksgiving',               color: 'orange', sticker: 'turkey',    dayOff: true },
  { date: '2027-12-24', name: 'Christmas (observed)',       color: 'green',  sticker: 'tree',      dayOff: true },

  /* ── Observances (sticker only, no cell highlight) ── */
  { date: '2027-02-14', name: "Valentine's Day",            color: 'pink',   sticker: 'heart' },
  { date: '2027-03-28', name: 'Easter Sunday',              color: 'pink',   sticker: 'bunny' },
  { date: '2027-06-19', name: 'Juneteenth',                 color: 'green',  sticker: 'fist' },
  { date: '2027-07-04', name: 'Independence Day',           color: 'red',    sticker: 'flag' },
  { date: '2027-10-11', name: 'Columbus Day',               color: 'orange', sticker: 'scroll' },
  { date: '2027-10-31', name: 'Halloween',                  color: 'orange', sticker: 'cat' },
  { date: '2027-12-25', name: 'Christmas Day',              color: 'green',  sticker: 'tree' },
  { date: '2027-12-31', name: "New Year's Eve",             color: 'blue',   sticker: 'partyHat' },

  /* ── BSD 405 No-School Days (2026-2027, Jan–Jun 2027) ──
     Source: BSD official 2026-2027 district calendar (bsd405.org). */
  { date: '2027-01-29', name: 'BSD No School',              color: 'yellow', type: 'bsd' },
  { date: '2027-02-16', name: 'BSD Mid-Winter Break',       color: 'yellow', type: 'bsd' },
  { date: '2027-02-17', name: 'BSD Mid-Winter Break',       color: 'yellow', type: 'bsd' },
  { date: '2027-02-18', name: 'BSD Mid-Winter Break',       color: 'yellow', type: 'bsd' },
  { date: '2027-02-19', name: 'BSD Mid-Winter Break',       color: 'yellow', type: 'bsd' },
  { date: '2027-03-19', name: 'BSD Non-School Day',         color: 'yellow', type: 'bsd' },
  { date: '2027-04-12', name: 'BSD Spring Break',           color: 'yellow', type: 'bsd' },
  { date: '2027-04-13', name: 'BSD Spring Break',           color: 'yellow', type: 'bsd' },
  { date: '2027-04-14', name: 'BSD Spring Break',           color: 'yellow', type: 'bsd' },
  { date: '2027-04-15', name: 'BSD Spring Break',           color: 'yellow', type: 'bsd' },
  { date: '2027-04-16', name: 'BSD Spring Break',           color: 'yellow', type: 'bsd' },
  { date: '2027-06-01', name: 'BSD Non-School Day',         color: 'yellow', type: 'bsd' },

  /* ── BSD 405 Markers (no highlight, info only) ── */
  { date: '2027-01-28', name: 'BSD End of 1st Semester',     color: 'gray' },
  { date: '2027-04-09', name: 'BSD End of Q3',               color: 'gray' },
  { date: '2027-06-17', name: 'BSD Preschool Conf. Day',     color: 'gray' },
  { date: '2027-06-23', name: 'BSD Last Day',                color: 'gray' },

  /* ── BSD 405 2027-2028 School Year ──
     First day per Jing Mei Dec 2026 newsletter; full fall calendar
     not yet published by the district as of Dec 2026. */
  { date: '2027-08-31', name: 'BSD First Day (2027-28)',     color: 'gray' },
];

/* ─────────────────── Style Maps ─────────────────── */
export const DOT: Record<string, string> = {
  red: 'bg-red-500', blue: 'bg-blue-500', green: 'bg-green-600',
  purple: 'bg-purple-500', orange: 'bg-orange-500', pink: 'bg-pink-500', yellow: 'bg-yellow-500',
  gray: 'bg-gray-400',
};

export const BADGE: Record<string, string> = {
  red:    'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800',
  blue:   'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800',
  green:  'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/50 dark:text-green-300 dark:border-green-800',
  purple: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800',
  orange: 'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
  pink:   'bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-950/50 dark:text-pink-300 dark:border-pink-800',
};

/* ─────────────────── Constants ─────────────────── */
export const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];
export const DAY_LABELS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

/* ─────────────────── Helpers ─────────────────── */
export function daysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
export function startDay(y: number, m: number) { return new Date(y, m, 1).getDay(); }
export function pad(n: number) { return n.toString().padStart(2, '0'); }
export function dk(y: number, m: number, d: number) { return `${y}-${pad(m + 1)}-${pad(d)}`; }
