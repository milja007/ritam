/**
 * Vrijeme i trajanje kako se govore → oblik koji `parsePlanEntry` razumije: "pola sata" → "30 min",
 * "1h 30min" → "90 min", "u pola 8" → "u 7:30", "u podne" → "u 12:00", "od 9 ujutro do 5" →
 * "od 09:00 do 17:00". Ostatak teksta ostaje kakav je. Čista logika: bez React importa.
 */
import { formatClock, MINUTES_PER_DAY, parseClock } from '../time/clock';

const NOON = 12 * 60;
const LAST_MINUTE = MINUTES_PER_DAY - 1;
const END = String.raw`(?=\s|[,;]|$)`;
const HOUR_UNIT = '(?:hours|hour|hrs|hr|sata|sati|sat|h)';
const MINUTE_UNIT = '(?:minutes|minute|minuta|mins|min)';
/** "i pol", "i pola", "ipo". */
const AND_HALF = String.raw`i\s*po(?:la|l)?`;

/** Doba dana kao riječ u rečenici. */
export const PART_PATTERNS = {
  morning: 'ujutro|ujutru|jutros|in the morning|morning',
  afternoon: 'poslijepodne|popodne|poslije podne|in the afternoon|afternoon',
  evening: 'navečer|navecer|uvečer|uvecer|večeras|veceras|in the evening|evening|tonight',
} as const;
type Part = keyof typeof PART_PATTERNS;

/** Iza ovih riječi broj sati je vrijeme ("u 14 h 30 min"), a ne trajanje. */
const CLOCK_BEFORE = /(?:^|\s)(?:u|at|@|do|to|until)\s*$/iu;
/** "za pola sata", "svakih sat vremena" nije trajanje aktivnosti. */
const NOT_LENGTH_BEFORE = /(?:^|\s)(?:za|in|svaki|svakih|svako|every|within|unutar|nakon|after|prije|before|per)\s*$/iu;
/** Početak raspona je već naveden, pa "do pola 8" zatvara raspon. */
const RANGE_OPEN = /(?:^|\s)(?:od|from|u|at)\s+\d/iu;

const clock = (minutes: number): string => formatClock(minutes) ?? '00:00';

/** Pravila trajanja: uzorak bez vodećeg razmaka i minute iz njegovih skupina. */
const LENGTHS: readonly [string, (a: number, b: number) => number][] = [
  [String.raw`(\d{1,2})\s*${HOUR_UNIT}\s*(?:i\s+|and\s+)?(\d{1,2})\s*${MINUTE_UNIT}`, (h, m) => h * 60 + m],
  [String.raw`(?:(?:jedan\s+)?sat\s+i|(?:an|one)\s+hour(?:\s+and)?)\s+(\d{1,2})\s*${MINUTE_UNIT}`, (m) => 60 + m],
  [String.raw`(\d{1,2})\s+${AND_HALF}\s+(?:sata|sati|sat|h)`, (h) => h * 60 + 30],
  [String.raw`(\d{1,2})\s*(?:sata|sati|sat|h)\s+${AND_HALF}`, (h) => h * 60 + 30],
  [String.raw`(\d{1,2})\s+and\s+a\s+half\s+hours?`, (h) => h * 60 + 30],
  [String.raw`(\d{1,2})\s+hours?\s+and\s+a\s+half`, (h) => h * 60 + 30],
  [String.raw`(?:jedan\s+)?sat\s+${AND_HALF}`, () => 90],
  [String.raw`(?:an|one)\s+hour\s+and\s+a\s+half`, () => 90],
  [String.raw`(\d{1,2})\s*(?:sata|sati|sat)\s+vremena`, (h) => h * 60],
  [String.raw`(?:jedan\s+)?sat\s+vremena`, () => 60],
  [String.raw`(?:pola\s+(?:sata|h)|half(?:\s+an?|-|\s)\s*hour)`, () => 30],
  [String.raw`(?:an|one)\s+hour`, () => 60],
];

const LENGTH_RULES = LENGTHS.map(
  ([source, minutes]) => [new RegExp(String.raw`(^|\s)${source}\.?${END}`, 'giu'), minutes] as const,
);
/** Najdulje trajanje koje `parsePlanEntry` prima (12 h); dulje ostaje u nazivu. */
const MAX_LENGTH = 12 * 60;

type ReplaceArgs = (string | number | undefined)[];

/** Tekst ispred pogotka, s vodećim razmakom. `args` su argumenti povratne funkcije za `replace`. */
function textBefore(args: ReplaceArgs, lead: string): string {
  const offset = args[args.length - 2];
  const whole = args[args.length - 1];
  return typeof offset === 'number' && typeof whole === 'string' ? whole.slice(0, offset) + lead : '';
}

function spokenLengths(text: string): string {
  let out = text;
  for (const [pattern, minutesOf] of LENGTH_RULES) {
    out = out.replace(pattern, (match: string, lead: string, ...args: ReplaceArgs) => {
      const before = textBefore(args, lead);
      if (CLOCK_BEFORE.test(before) || NOT_LENGTH_BEFORE.test(before)) return match;
      const groups = args.slice(0, -2).map(Number);
      const minutes = minutesOf(groups[0] ?? 0, groups[1] ?? 0);
      return minutes > 0 && minutes <= MAX_LENGTH ? `${lead}${minutes} min` : match;
    });
  }
  // "1h30" je trajanje, "u 14h30" i "14h30" su vrijeme.
  return out.replace(
    new RegExp(String.raw`(^|\s)(\d{1,2})h([0-5]\d)${END}`, 'giu'),
    (match: string, lead: string, h: string, m: string, ...args: ReplaceArgs) => {
      const hours = Number(h);
      if (hours > 23) return match;
      const isClock = hours >= 12 || CLOCK_BEFORE.test(textBefore(args, lead));
      return isClock ? `${lead}${hours}:${m}` : `${lead}${hours * 60 + Number(m)} min`;
    },
  );
}

const HOUR_WORDS: Readonly<Record<string, number>> = {
  jedan: 1, dva: 2, tri: 3, četiri: 4, cetiri: 4, pet: 5, šest: 6, sest: 6, sedam: 7, osam: 8, devet: 9,
  deset: 10, jedanaest: 11, dvanaest: 12,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
};
const HOUR = String.raw`(\d{1,2}|${Object.keys(HOUR_WORDS).join('|')})`;

function hourOf(text: string): number | null {
  const hour = HOUR_WORDS[text.toLocaleLowerCase()] ?? Number(text);
  return Number.isInteger(hour) && hour >= 1 && hour <= 23 ? hour : null;
}

/** Sat prije navedenog; "pola 1" je 12:30. */
const hourBefore = (hour: number): number => (hour === 1 ? 12 : hour - 1);
const spokenClock = (hour: number, minutes: string): string => `${hour}:${minutes}`;

const HALF_TO = new RegExp(String.raw`(^|\s)(u|od|do|oko)\s+pola\s+${HOUR}${END}`, 'giu');
const HOUR_AND = new RegExp(String.raw`(^|\s)(u|od|do|oko)\s+(\d{1,2})\s+i\s+(15|30|45|pola|pol|po)${END}`, 'giu');
const PAST_TO = new RegExp(
  String.raw`(^|\s)((?:at|from|to|until|around)\s+)?(half\s+past|quarter\s+past|quarter\s+to)\s+${HOUR}${END}`,
  'giu',
);
const NOON_START = new RegExp(String.raw`(^|\s)(u|at|od|from|oko|around)\s+(?:podne|noon|midday)${END}`, 'giu');
const ANY_PART = Object.values(PART_PATTERNS).join('|');
const NOON_END = new RegExp(
  String.raw`(^|\s)((?:od|from|u|at)\s+\d{1,2}(?:[:.]\d{2})?\s*(?:h|sati|sata|sat)?(?:\s+(?:${ANY_PART}))?\s*(?:-|do|to|until)\s*)(?:podne|noon|midday)${END}`,
  'giu',
);

/** "do pola 8" mijenja se samo kad zatvara raspon; "Predaj do pola 8" je rok i ostaje u nazivu. */
const isOpenEnd = (word: string, before: string): boolean =>
  /^(?:do|to|until)$/iu.test(word.trim()) && !RANGE_OPEN.test(before);

function spokenClocks(text: string): string {
  return text
    .replace(NOON_START, (_match: string, lead: string, word: string) => `${lead}${word} 12:00`)
    .replace(HALF_TO, (match: string, lead: string, word: string, spoken: string, ...args: ReplaceArgs) => {
      const hour = hourOf(spoken);
      if (hour === null || isOpenEnd(word, textBefore(args, lead))) return match;
      return `${lead}${word} ${spokenClock(hourBefore(hour), '30')}`;
    })
    .replace(HOUR_AND, (match: string, lead: string, word: string, h: string, rest: string, ...args: ReplaceArgs) => {
      if (Number(h) > 23 || isOpenEnd(word, textBefore(args, lead))) return match;
      return `${lead}${word} ${spokenClock(Number(h), /^\d/.test(rest) ? rest : '30')}`;
    })
    .replace(
      PAST_TO,
      (match: string, lead: string, word: string | undefined, kind: string, spoken: string, ...args: ReplaceArgs) => {
        const hour = hourOf(spoken);
        if (hour === null || (word !== undefined && isOpenEnd(word, textBefore(args, lead)))) return match;
        const to = /to$/iu.test(kind);
        const minutes = to ? '45' : /^half/iu.test(kind) ? '30' : '15';
        return `${lead}${word ?? ''}${spokenClock(to ? hourBefore(hour) : hour, minutes)}`;
      },
    )
    .replace(NOON_END, (_match: string, lead: string, head: string) => `${lead}${head}12:00`);
}

/** Sat od 1 do 11 uz doba dana čita se kako se i kaže: "u 4 popodne" = 16:00, "u 7 navečer" = 19:00. */
export function spokenShift(start: string | null, part: Part | null): number {
  const minutes = start === null ? null : parseClock(start);
  if (minutes === null || minutes >= NOON) return 0;
  if (part === 'afternoon' && minutes >= 60 && minutes < 7 * 60) return NOON;
  return part === 'evening' && minutes >= 4 * 60 ? NOON : 0;
}

const PART_LIST = (Object.keys(PART_PATTERNS) as Part[]).map(
  (part) => [part, new RegExp(`^(?:${PART_PATTERNS[part]})$`, 'iu')] as const,
);
const partOfWord = (word: string | undefined): Part | null =>
  word === undefined ? null : (PART_LIST.find(([, pattern]) => pattern.test(word))?.[0] ?? null);

const RANGE_TIME = String.raw`(\d{1,2})(?:[:.](\d{2}))?(?:\s*(?:h|sati|sata|sat))?(?:\s+(${ANY_PART}))?`;
const SPOKEN_RANGE = new RegExp(
  String.raw`(^|\s)(od|from|u|at)\s+${RANGE_TIME}\s*(?:-|do\s|to\s|until\s)\s*${RANGE_TIME}${END}`,
  'iu',
);

function minutesOf(h: string | undefined, m: string | undefined): number | null {
  const minutes = h === undefined ? null : Number(h) * 60 + Number(m ?? 0);
  return minutes !== null && Number(h) <= 23 && Number(m ?? 0) <= 59 ? minutes : null;
}

const shifted = (minutes: number, part: Part | null): number => minutes + spokenShift(clock(minutes), part);

/**
 * Raspon čiji je kraj rečen kraće: "od 9 ujutro do 5" (17:00), "od 10 do 2 popodne" (14:00),
 * "from 9 to 5" (17:00). Raspon koji se i ovako razumije (i onaj preko ponoći) ostaje kakav je.
 */
function spokenRange(text: string): string {
  return text.replace(
    SPOKEN_RANGE,
    (
      match: string,
      lead: string,
      word: string,
      h1: string,
      m1: string | undefined,
      p1: string | undefined,
      h2: string,
      m2: string | undefined,
      p2: string | undefined,
    ) => {
      const from = minutesOf(h1, m1);
      const to = minutesOf(h2, m2);
      if (from === null || to === null) return match;
      const first = partOfWord(p1);
      const last = partOfWord(p2);
      if (first === null && from < to) return match;
      // "u 9-5" bez "od" nije dovoljno jasno.
      if (first === null && last === null && !/^(?:od|from)$/iu.test(word)) return match;
      const start = shifted(from, first);
      let end = shifted(to, last ?? first);
      if (to === NOON && (last ?? first) === 'evening') end = LAST_MINUTE;
      else if (end <= start && end < NOON) end += NOON;
      return end > start ? `${lead}od ${clock(start)} do ${clock(end)}` : match;
    },
  );
}

/** Cijeli unos s vremenima i trajanjima u prepoznatljivom obliku. */
export function normalizeSpoken(text: string): string {
  return spokenRange(spokenClocks(spokenLengths(text.replace(/[–—]/g, '-'))));
}
