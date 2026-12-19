import { describe, expect, it } from '@jest/globals';

import { parsePlanEntry } from './plan-entry';

/** "naslov | početak-kraj | trajanje" za kratku tablicu. */
function read(text: string): string {
  const entry = parsePlanEntry(text);
  return entry === null ? 'null' : `${entry.title} | ${entry.start ?? ''}-${entry.end ?? ''} | ${entry.minutes ?? ''}`;
}

describe('unos kako se govori', () => {
  it.each([
    // riječ "sati" uz vrijeme ne ostaje u naslovu
    ['Zubar u 15 sati', 'Zubar | 15:00- | '],
    ['Zubar u 15.30 sati', 'Zubar | 15:30- | '],
    ['Trening od 18 do 19 sati', 'Trening | 18:00-19:00 | '],
    ['Trening od 18 sati do 19 sati', 'Trening | 18:00-19:00 | '],
    ['Kino 22-23 sata', 'Kino | 22:00-23:00 | '],
    ['Učenje 2 sata u 18 sati', 'Učenje | 18:00- | 120'],
    // doba dana pomiče sat
    ['Zubar u 4 popodne', 'Zubar | 16:00- | '],
    ['Večeras u 8 kino', 'kino | 20:00- | '],
    ['Trening od 6 do 7 navečer', 'Trening | 18:00-19:00 | '],
    ['Druženje od 10 do 12 navečer', 'Druženje | 22:00-23:59 | '],
    ['Trening u 7 ujutro', 'Trening | 07:00- | '],
    ['Ručak u 12 popodne', 'Ručak | 12:00- | '],
    ['Kino u 20 navečer', 'Kino | 20:00- | '],
    ['Spavanje u 0:30 navečer', 'Spavanje | 00:30- | '],
    // am/pm
    ['Dentist at 3 pm', 'Dentist | 15:00- | '],
    ['Run at 7am', 'Run | 07:00- | '],
    ['Gym 6:30 p.m.', 'Gym | 18:30- | '],
    ['Lunch at 12 pm', 'Lunch | 12:00- | '],
    ['Call 9am', 'Call | 09:00- | '],
    ['Meeting 3-5pm', 'Meeting | 15:00-17:00 | '],
    ['Meeting 11-1pm', 'Meeting | 11:00-13:00 | '],
    ['Shift from 9am to 5pm', 'Shift | 09:00-17:00 | '],
    // raspon trajanja nije raspon sati
    ['Vježbe 10-15 min', 'Vježbe | - | 15'],
    ['Čitanje 5 do 10 minuta', 'Čitanje | - | 10'],
    ['Učenje 1-2 sata', 'Učenje | - | 120'],
    ['Study 2-3 hours at 10', 'Study | 10:00- | 180'],
    // i dalje kao prije
    ['Učenje 2 sata do 18', 'Učenje do 18 | - | 120'],
    ['Trening 18-19', 'Trening | 18:00-19:00 | '],
    ['Zubar u 15 h', 'Zubar | 15:00- | '],
    ['Posao 9-17h', 'Posao | 09:00-17:00 | '],
  ])('%s', (text, expected) => {
    expect(read(text)).toBe(expected);
  });
});
