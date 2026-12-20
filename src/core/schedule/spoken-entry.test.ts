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
    ['Ispit od 5 zadataka', 'Ispit od 5 zadataka | - | '],
    ['Lijek u 8 i 20', 'Lijek i 20 | 08:00- | '],
    ['Posao 22-6', 'Posao 22-6 | - | '],
    // sati i minute zajedno
    ['Učenje 1h 30min', 'Učenje | - | 90'],
    ['Učenje 1 h i 30 min', 'Učenje | - | 90'],
    ['Učenje 1h30', 'Učenje | - | 90'],
    ['Učenje 2 sata i 15 minuta', 'Učenje | - | 135'],
    ['Study 1 hour 20 minutes', 'Study | - | 80'],
    ['Učenje sat i 15 min', 'Učenje | - | 75'],
    ['Učenje sat i pol', 'Učenje | - | 90'],
    ['Učenje 2 i pol sata', 'Učenje | - | 150'],
    ['Učenje 2 sata i pol', 'Učenje | - | 150'],
    ['Učenje pola sata', 'Učenje | - | 30'],
    ['Učenje sat vremena u 18', 'Učenje | 18:00- | 60'],
    ['Read half an hour', 'Read | - | 30'],
    ['Read for an hour and a half', 'Read | - | 90'],
    ['Read 2 and a half hours', 'Read | - | 150'],
    ['Gym 6pm for 45 min', 'Gym | 18:00- | 45'],
    ['Film od 2 sata u 20', 'Film | 20:00- | 120'],
    ['Šetnja oko 30 min', 'Šetnja | - | 30'],
    ['Nazovi za pola sata', 'Nazovi za pola sata | - | '],
    // vrijeme kako se kaže
    ['Let u 14h30', 'Let | 14:30- | '],
    ['Let 14h30', 'Let | 14:30- | '],
    ['Ručak u podne', 'Ručak | 12:00- | '],
    ['Lunch at noon for 45 min', 'Lunch | 12:00- | 45'],
    ['Učenje od 9 do podne', 'Učenje | 09:00-12:00 | '],
    ['Posao od podne do 16', 'Posao | 12:00-16:00 | '],
    ['Ustajanje u pola 8', 'Ustajanje | 07:30- | '],
    ['Ručak u pola 2 popodne', 'Ručak | 13:30- | '],
    ['Ručak u pola jedan', 'Ručak | 12:30- | '],
    ['Kino u pola osam navečer', 'Kino | 19:30- | '],
    ['Trening od 7 do pola 9', 'Trening | 07:00-08:30 | '],
    ['Sastanak u 9 i 30', 'Sastanak | 09:30- | '],
    ['Sastanak u 9 i pol', 'Sastanak | 09:30- | '],
    ['Call at half past 3 in the afternoon', 'Call | 15:30- | '],
    ['Call at quarter to 10', 'Call | 09:45- | '],
    ['Kava od 17', 'Kava | 17:00- | '],
    ['Večera od 19 h', 'Večera | 19:00- | '],
    ['Plivanje od 18 sati 45 min', 'Plivanje | 18:00- | 45'],
    ['Kava od 17:30', 'Kava | 17:30- | '],
    ['Sastanak oko 15', 'Sastanak | 15:00- | '],
    ['Kava od 5 popodne', 'Kava | 17:00- | '],
    ['Gym from 5pm', 'Gym | 17:00- | '],
    // raspon
    ['Faks u 8 do 10', 'Faks | 08:00-10:00 | '],
    ['Trening u 18-19', 'Trening | 18:00-19:00 | '],
    ['Faks u 8 ujutro do 10', 'Faks | 08:00-10:00 | '],
    ['Posao od 9 ujutro do 5 popodne', 'Posao | 09:00-17:00 | '],
    ['Posao od 10 do 2 popodne', 'Posao | 10:00-14:00 | '],
    ['Druženje od 8 navečer do 10', 'Druženje | 20:00-22:00 | '],
    ['Druženje od 10 navečer do 12', 'Druženje | 22:00-23:59 | '],
    ['Work from 9 to 5', 'Work | 09:00-17:00 | '],
    ['Posao od 22 do 6', 'Posao od 22 do 6 | - | '],
    // rok nije početak, količina nije vrijeme
    ['Predaj seminar do 18:00', 'Predaj seminar do 18:00 | - | '],
    ['Submit report by 6pm', 'Submit report by 6pm | - | '],
    ['Učenje do pola 8', 'Učenje do pola 8 | - | '],
    ['Trčanje 5-6 km', 'Trčanje 5-6 km | - | '],
    ['Trčanje 5-6 km u 18', 'Trčanje 5-6 km | 18:00- | '],
    ['Sklekovi 10-12 ponavljanja', 'Sklekovi 10-12 ponavljanja | - | '],
    ['Čitaj od 10 do 20 stranica', 'Čitaj od 10 do 20 stranica | - | '],
    ['Poglavlja 3-5', 'Poglavlja 3-5 | - | '],
    ['Read chapters 3 to 5', 'Read chapters 3 to 5 | - | '],
    ['u 4 popodne', 'null'],
  ])('%s', (text, expected) => {
    expect(read(text)).toBe(expected);
  });
});
