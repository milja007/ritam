# Dnevnik napretka

Kratko, samo aktualno stanje (cilj ≤ 5 KB). Najnovije na vrhu. Stari unosi idu u `docs/PROGRESS-ARCHIVE.md` (sesije ga ne čitaju, osim `grep` za konkretan detalj).

## 2026-12-19 · Sesija 21:43 — prva prijava na novom uređaju
- #1: nema novih Codexovih zahtjeva (#95–#99 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Nalaz: prijava je u Profilu, dakle tek nakon onboardinga. Na novom ili ponovno instaliranom uređaju zadane postavke iz onboardinga bile su novije od onih na računu, pa ih je prvi sync prepisao na **svim** uređajima (trackeri, ciljevi, stanje novca, vremena, tema).
- Plan (bez migracije, paketa i native promjena):
  1. Pri prvoj prijavi vrijede postavke računa ako su nastale prije lokalnih; kasnije kao dosad (zadnja promjena).
  2. Stalna zabrana istog naziva, ponovno upisana u onboardingu, ne udvaja se (samo dok nema zapisa).
  3. Razina s računa na novom uređaju samo se zabilježi, bez slavlja za stare razine.
  4. Kad sync pukne na pola, već povučeni podaci ipak se prikažu.
- Drugi PR (`fix/tipkani-unos-odjava`, gotovo):
  5. Tipkani unos plana čita vrijeme kako se govori: „u 4 popodne“ = 16:00 (prije 04:00), „u 15 sati“ bez „sati“ u nazivu, „3-5pm“, „at 7am“; „10-15 min“ i „1-2 sata“ su trajanje (prije termin 10:00–15:00), uzima se dulje.
  6. „Odjavi se“ odjavljuje samo taj uređaj (prije sve uređaje računa) i radi bez mreže.
- Ostaje: postavke koje je takva prijava već prepisala ne mogu se vratiti; promjena u Profilu napravljena između onboardinga i prve prijave ustupa mjesto postavkama računa.

## 2026-11-21 · Borna: migracije i deploy gotovi (chat)
- Odgovor na 84 i 77 (Borna, chat 2026-11-21): na Macu primijenjeno svih 7 remote migracija (`db push`, dry-run prije i poslije), deployani `plan-day`, `parse-input`, `write-report`; `ANTHROPIC_API_KEY` postoji. Claude provjerio preko Supabase MCP-a (samo čitanje): remote ima 14 migracija do `20261119030000_income`, sve 3 funkcije `ACTIVE`, verzija 2.
- Supabase CLI 2.90 ne razumije trenutni `config.toml` — korišten CLI 3.2 uz eksplicitni `--remote` (README dopunjen).
- iOS dev build radi na simulatoru (iPhone 17 Pro): Profil, orb-plamen, rang, teme OK; Zdravlje uključeno. Lokalni `.env` s `EXPO_PUBLIC_FEATURE_AUTH=1` (sync smije biti uključen jer je 84 riješeno).
- Još na uređaju: magic link, stvarni „Složi mi dan“, san iz Healtha. `expo install --check`: 14 Expo paketa ima noviji SDK 58 patch — zaseban PR.

- Sesija 18:43 (2026-12-19, dvostruki XP s dva uređaja, niz zabrane iza ponoći) je u arhivi.
- Sesija 15:43 (2026-12-19, dijagnoze na dva uređaja, viđeno, Health noć, stanje novca) je u arhivi.
- Sesija 12:43 (2026-12-19, termini tjednih zadataka, osvježavanje nakon synca) je u arhivi.
- Sesija 09:43 (2026-12-19, večernji upit sa starim podacima, premještene aktivnosti) je u arhivi.
- Sesija 06:43 (2026-12-19, obavijesti sa zastarjelim tekstom ili satom) je u arhivi.
- Sesija 00:43 (2026-12-19, utrke dvaju uređaja u syncu) je u arhivi.
- Sesija 21:43 (2026-12-18, Ž13 listanje godina) je u arhivi.
- Sesija 00:43 (2026-12-18, `npm audit fix`; `--force` NE pokretati — vraća Expo na SDK 52) je u arhivi.
- Sesije 06:43 (2026-12-16, pitanje 96), 21:43 (2026-12-16, Expo 58.1.4) i sesije 2026-11-28 – 2026-12-14 (Expo 58.1.0–58.1.3, widget openURL) su u arhivi.

## Stanje
- `main`: korak 31b (trackeri kalorija i novca, s rezultatom i dijagnozom), korak 31 (Pomoglo/Nije pomoglo + `write-report`), korak 28 (zabrane u planovima s nizom), koraci 25 i 25b (kalendari tjedna/mjeseca za planiranje, ciljevi razdoblja, tjedni zadaci), koraci 0–19, 32, 34b, 36, 37 i 37b (lokalne), 37c, 38, Ž1–Ž10, Ž12 i Ž13; bedževi (dio 34); orb-plamen bez Skie (dio 33); animacije bez haptike (35); koraci 20–22.
- Remote Supabase `ritam`: 14 migracija (zadnja `20261119030000_income`, 2026-11-21), Edge Functions `parse-input`, `plan-day`, `write-report` deployane. Auth/sync iza `EXPO_PUBLIC_FEATURE_AUTH` (isključeno).
- Na uređaju neprovjereno: cijeli smjer „Žar“, Profil (orb-plamen, rang, statovi, bedževi, teme), level-up, tjedna, mjesečna i godišnja dijagnoza, magic link, sync s dva uređaja.

## Sljedeće
0. Remote migracije primijenjene (2026-11-21) — auth/sync smije biti uključen; provjeriti magic link i sync s dva uređaja.
1. Ž11, 33, 32b, 31f i 34c gotovi — provjeriti na iPhoneu.
2. 20–22, 26 i 31 su u appu, funkcije deployane 2026-11-21; 31b gotov. Faza 2 što ostaje traži Bornu: 24 (Google Calendar — OAuth tajne).
3. Svi koraci faza 1–3 osim 24 su gotovi. Faza 4: 39 gotov, 41 Android gotov, iOS kod gotov — aktivacija čeka Apple račun (App Group). Android widget se osvježava i u pozadini (~15 min, 2026-11-20). Bez Borne više nema koraka; stara pitanja sažeta 2026-11-20.

## Pitanja za Bornu
Blokiraju rad:
- **96 Expo SDK 59** (2026-12-16): nadograditi 58 → 59 sad (zaseban HIGH_RISK PR: `npx expo install expo@^59` + `--fix`, CLAUDE.md/AGENTS.md na SDK 59, treba novi iOS/Android dev build) ili pričekati da 59 sazrije (npr. 59.0.5+) i ostati na 58.1.x? Bez odgovora ostajem na 58 i pratim samo SDK 58 patcheve; drugog posla bez Borne nema. *2026-12-18:* 59.0.5 je izašao, ali na npm-u je i dalje `next` (`latest` = 58.1.4).
- ~~84 remote migracije~~ i ~~77 deploy `plan-day`~~ riješeni 2026-11-21 (Borna).
- 24 (Google Calendar) čeka OAuth tajne; 41 iOS čeka aktivan Apple račun (App Group).

Ne blokiraju (stara pitanja bez odgovora, sažeta 2026-11-20; bez odgovora app ostaje kako je — tekst pitanja u arhivi, `grep -n "^NN\." docs/PROGRESS-ARCHIVE.md`):
- **Store/build:** 46 bundle id `com.milja007.ritam` ostaje i za App Store? (sad je relevantno uz Apple račun) · 47 Xcode ≥ 26.4 umjesto patcha — vjerojatno riješeno ako build prolazi.
- **Sync/račun:** 44 samo nedestruktivne migracije bez Borne (praksa već takva) · 72 magic link samo na istom uređaju ili i 6-znamenkasti kod · 74 automatski push par sekundi nakon promjene?
- **Dan:** 62 ideje iz povijesti (bez „Spremi kao ideju“) · 63 prije 04:00 plan se ne otvara sam · 66 XP/rezultat ispod „Trenutno“ · 67 otkazana aktivnost = neodrađena (ne neutralna) · 69 Odustajem zaključuje dan tek s večernjom ocjenom · 70 večernja obavijest uvijek vodi u večernji upit.
- **Widget:** ~~95~~ riješeno 2026-12-14 (`openURL` iz `expo-widgets` 58.0.33) — provjeriti na Android buildu.
- **Pravila:** 87 wind-down prati ciljani krevet (ne postupni korak) · 88 zabrane po razdoblju, najviše 5, niz.
- Prijedlog: jedna anketa „u redu / promijeni“ za ovih 14; odgovore upisati ovdje s datumom.
