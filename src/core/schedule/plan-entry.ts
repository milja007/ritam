/**
 * Tipkani unos plana: "što" + od–do, početak, trajanje i/ili doba dana. Bez LLM-a; LLM
 * `parse-input` (korak 21) i glas (korak 30) kasnije zamjenjuju ovo.
 * Čista logika: bez React importa.
 */
import { formatClock, MINUTES_PER_DAY, parseClock } from '../time/clock';

const clock = (minutes: number): string => formatClock(minutes) ?? '00:00';

export type TypedEntry = {
  title: string;
  /** "HH:MM" ako je u tekstu prepoznato vrijeme, inače `null`. */
  start: string | null;
  end: string | null;
};

/** Sat, minute i (engleski) am/pm; sat smije imati "h". */
const TIME = String.raw`(\d{1,2})(?:[:.](\d{2}))?\s*(?:([ap])\.?m\.?|h)?`;
/** Isto, i s riječju iza broja: "15 sati", "22 sata". */
const TIME_WORDS = String.raw`(\d{1,2})(?:[:.](\d{2}))?\s*(?:([ap])\.?m\.?|h|sati|sata|sat)?`;
const END = String.raw`(?=\s|[,;]|$)`;
const TO = String.raw`\s*(?:-|do\s|to\s|until\s)\s*`;
/**
 * "od 18 sati do 19 sati"; bez "od": "9-11", "18.00–19.30", "3-5pm". Riječ "sata" uz prvi broj vrijedi
 * samo uz "od" — "Učenje 2 sata do 18" je trajanje, ne raspon.
 */
const RANGES = [
  new RegExp(String.raw`(?:^|\s)(?:od|from)\s+${TIME_WORDS}${TO}${TIME_WORDS}${END}`, 'iu'),
  new RegExp(String.raw`(?:^|\s)${TIME}${TO}${TIME_WORDS}${END}`, 'iu'),
];
/** "u 15", "u 15 sati", "at 9:30", "@ 18h", ili samostalno "18:00", "7pm". */
const SINGLES = [
  new RegExp(String.raw`(?:^|\s)(?:u|at|@)\s*${TIME_WORDS}${END}`, 'iu'),
  new RegExp(String.raw`(?:^|\s)(\d{1,2})[:.](\d{2})\s*(?:([ap])\.?m\.?|h)?${END}`, 'iu'),
  new RegExp(String.raw`(?:^|\s)(\d{1,2})()\s*([ap])\.?m\.?${END}`, 'iu'),
];

/** Minute od ponoći; uz `meridiem` ("a"/"p") sat je 1–12. */
function toMinutes(hours: string | undefined, minutes: string | undefined, meridiem?: string): number | null {
  if (hours === undefined) return null;
  const h = Number(hours);
  const m = minutes === undefined || minutes === '' ? 0 : Number(minutes);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h > 23 || m > 59) return null;
  if (meridiem === undefined) return h * 60 + m;
  if (h < 1 || h > 12) return null;
  return ((h % 12) + (meridiem.toLowerCase() === 'p' ? 12 : 0)) * 60 + m;
}

/** Raspon iz pogotka; "3-5pm" → oba poslijepodne, "11-1pm" → 11:00–13:00. */
function rangeOf(match: RegExpExecArray): { start: number; end: number } | null {
  const end = toMinutes(match[4], match[5], match[6]);
  if (end === null) return null;
  const starts =
    match[3] === undefined && match[6] !== undefined
      ? [toMinutes(match[1], match[2], match[6]), toMinutes(match[1], match[2])]
      : [toMinutes(match[1], match[2], match[3])];
  const start = starts.find((value) => value !== null && value < end);
  return start === undefined || start === null ? null : { start, end };
}

function cleanTitle(text: string): string {
  return text
    .replace(/\s+/g, ' ')
    .replace(/^[\s,;:\-–—]+|[\s,;:\-–—]+$/g, '')
    .trim();
}

/**
 * Tipkani unos → naziv + (opcionalno) vrijeme. Prepoznaje raspon ("Trening 18-19",
 * "sastanak od 9:30 do 11", "3-5pm") ili početak ("zubar u 15 sati", "at 9:30", "ručak 13:00").
 * Neispravno vrijeme (npr. 25:00, kraj prije početka) ostaje dio naziva. Prazan naziv → `null`.
 */
export function parseTypedEntry(text: string): TypedEntry | null {
  const normalized = text.replace(/[–—]/g, '-').replace(/\s+/g, ' ').trim();
  if (normalized.length === 0) return null;

  for (const pattern of RANGES) {
    const match = pattern.exec(normalized);
    const range = match === null ? null : rangeOf(match);
    if (match === null || range === null) continue;
    const title = cleanTitle(normalized.replace(match[0], ' '));
    return title ? { title, start: clock(range.start), end: clock(range.end) } : null;
  }

  for (const pattern of SINGLES) {
    const match = pattern.exec(normalized);
    const start = match === null ? null : toMinutes(match[1], match[2], match[3]);
    if (match === null || start === null) continue;
    const title = cleanTitle(normalized.replace(match[0], ' '));
    return title ? { title, start: clock(start), end: null } : null;
  }

  const title = cleanTitle(normalized);
  return title ? { title, start: null, end: null } : null;
}


/** Doba dana (za ideje i tipkani unos). */
export const DAY_PARTS = ['morning', 'afternoon', 'evening'] as const;
export type DayPart = (typeof DAY_PARTS)[number];

/** Početak doba dana za slaganje termina ("poslijepodne" → od 12:00). */
export const DAY_PART_START: Record<DayPart, number> = {
  morning: 8 * 60,
  afternoon: 12 * 60,
  evening: 17 * 60,
};

/** Najkraće i najdulje prepoznato trajanje. */
export const MIN_ENTRY_MINUTES = 5;
export const MAX_ENTRY_MINUTES = 12 * 60;

/** "45 min", "45min", "1h", "1,5 h", "2 sata", "90 minuta", "1 hour". */
const DURATION = new RegExp(
  String.raw`(?:^|\s)(\d{1,3}(?:[.,]\d{1,2})?)\s*(min|mins|minuta|minute|minutes|h|sat|sata|sati|hr|hrs|hour|hours)\.?(?=\s|[,;]|$)`,
  'iu',
);

/** Raspon trajanja: "10-15 min", "1-2 sata", "2-3 hours" (ne sat — "22-23 sata" ostaje vrijeme). */
const MINUTES_RANGE = /(^|\s)\d{1,3}\s*(?:-|do\s|to\s)\s*(\d{1,3}\s*(?:min|mins|minuta|minute|minutes)\.?)(?=\s|[,;]|$)/iu;
const HOURS_RANGE = /(^|\s)\d(?:[.,]\d)?\s*-\s*((?:[1-4](?:[.,]\d)?\s*(?:sat|sata))|(?:\d{1,2}\s*(?:hr|hrs|hour|hours)))(?=\s|[,;]|$)/iu;

/** "10-15 min" → "15 min": planira se dulje, da posao stane u termin. */
function upperDuration(text: string): string {
  return text.replace(/[–—]/g, '-').replace(MINUTES_RANGE, '$1$2').replace(HOURS_RANGE, '$1$2');
}

const NOON = 12 * 60;

/** Sat od 1 do 11 uz doba dana čita se kako se i kaže: "u 4 popodne" = 16:00, "u 7 navečer" = 19:00. */
function spokenShift(start: string | null, part: DayPart | null): number {
  const minutes = start === null ? null : parseClock(start);
  if (minutes === null || minutes >= NOON) return 0;
  if (part === 'afternoon' && minutes >= 60 && minutes < 7 * 60) return NOON;
  return part === 'evening' && minutes >= 4 * 60 ? NOON : 0;
}

function shiftTime(end: string | null, shift: number): string | null {
  const minutes = end === null ? null : parseClock(end);
  return minutes === null ? null : clock(Math.min(minutes + shift, MINUTES_PER_DAY - 1));
}

const PART_WORDS: readonly [DayPart, RegExp][] = [
  ['morning', /(?:^|\s)(?:ujutro|ujutru|jutros|in the morning|morning)(?=\s|[,;]|$)/iu],
  ['afternoon', /(?:^|\s)(?:poslijepodne|popodne|poslije podne|in the afternoon|afternoon)(?=\s|[,;]|$)/iu],
  ['evening', /(?:^|\s)(?:navečer|navecer|uvečer|uvecer|večeras|veceras|in the evening|evening|tonight)(?=\s|[,;]|$)/iu],
];

export type PlanEntry = TypedEntry & {
  /** Trajanje u minutama ako je navedeno ("45 min"), inače `null`. */
  minutes: number | null;
  /** Doba dana ako je navedeno ("poslijepodne"), inače `null`. */
  part: DayPart | null;
};

/**
 * Tipkani unos s trajanjem i dobom dana: "Ponavljanje kemije 45 min poslijepodne",
 * "Trening 1h", "Zubar u 16", "Trening 18-19". Vrijeme se čita prvo (kao `parseTypedEntry`),
 * zatim se iz ostatka naziva miču trajanje i doba dana. Prazan naziv → `null`.
 */
export function parsePlanEntry(text: string): PlanEntry | null {
  const base = parseTypedEntry(upperDuration(text));
  if (!base) return null;
  let title = base.title;
  let minutes: number | null = null;
  const duration = DURATION.exec(title);
  if (duration) {
    const amount = Number((duration[1] ?? '').replace(',', '.'));
    const unit = (duration[2] ?? '').toLocaleLowerCase();
    const value = Math.round(/^(h|sat|sata|sati|hr|hrs|hour|hours)$/.test(unit) ? amount * 60 : amount);
    if (Number.isFinite(value) && value >= MIN_ENTRY_MINUTES && value <= MAX_ENTRY_MINUTES) {
      minutes = value;
      title = cleanTitle(title.replace(duration[0], ' '));
    }
  }
  let part: DayPart | null = null;
  for (const [candidate, pattern] of PART_WORDS) {
    const match = pattern.exec(title);
    if (match) {
      part = candidate;
      title = cleanTitle(title.replace(match[0], ' '));
      break;
    }
  }
  // Unos samo od trajanja/doba dana ("45 min") ostaje kakav je — naziv ne smije biti prazan.
  if (title.length === 0) return { ...base, minutes: null, part: null };
  const shift = spokenShift(base.start, part);
  return { title, start: shiftTime(base.start, shift), end: shiftTime(base.end, shift), minutes, part };
}
