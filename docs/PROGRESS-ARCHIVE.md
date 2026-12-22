# Arhiva dnevnika napretka (do 2026-11-11 12:30)

Puni stari dnevnik, premješten iz `docs/PROGRESS.md` radi uštede konteksta. Automatske sesije ga **ne čitaju** osim kad im treba konkretan stari detalj (`grep`).

Najnovije na vrhu. Svaka sesija: datum · korak · što je napravljeno · što je sljedeće · problemi/odluke.

## 2026-12-21 · Sesija 15:43 — expo-widgets patch
- #1: nema otvorenih zahtjeva ni Borninih odgovora (Codex odobrio #107–#110); nema bug issueja; #83 je Bornin. npm `latest` i dalje 58.1.4 (`next` 59.0.5).
- Plan (HIGH_RISK zbog `package.json`/lock; bez migracije, tajni i native koda):
  1. `expo-widgets` raspon `~58.0.33` → `~58.0.34` prema `expo/bundledNativeModules.json` (lock je već bio na 58.0.34). Provjera offline umjesto `expo install --check` (api.expo.dev blokiran iz oblaka): jedini paket koji odstupa od SDK 58.1.4.
  2. `npx expo install` je sam dodao `expo-widgets` u `plugins` — vraćeno, jer ga već uključuje `./plugins/with-ritam-widgets`.

## 2026-12-21 · Sesija 09:43 — noć iz Healtha
- #1: nema otvorenih zahtjeva ni Borninih odgovora; nema bug issueja; #83 je Bornin. npm `latest` i dalje 58.1.4 (`next` 59.0.5).
- Plan = napravljeno (bez migracije, paketa i native promjena; HIGH_RISK: ne):
  1. `healthNight`: kad „spava“ uzorci ne daju noć (kratko drijemanje, ugašen sat), noć daje vrijeme u krevetu umjesto ničega.
  2. Health Connect sesija s fazama bez ijedne faze sna = vrijeme u krevetu.
- Plan je zapisan nakon commita (mali popravak) — odstupanje od redoslijeda iz CLAUDE.md.

## 2026-12-21 · Sesija 06:43 — plan-day prompt
- #1: nema otvorenih zahtjeva ni Borninih odgovora; nema bug issueja; #83 je Bornin. npm `latest` i dalje 58.1.4 (`next` 59.0.5).
- Plan = napravljeno (HIGH_RISK zbog `supabase/**`, bez migracije i tajni):
  1. Sistemski prompt `plan-day` premješten u `_shared/plan-logic.ts` (`planSystemPrompt`) s testom; pravila numerirana 1–5 (prije 1, 2, 5, 3, 4), ispravljeni „Dobijevaš“/„doručernje“ (i u `parse-input`).
- Na uređaju vrijedi tek nakon ponovnog deploya `plan-day` i `parse-input` (Borna, kad stigne; ne blokira).

## 2026-12-20 · Sesija 21:43 — promjena bez promjene ne pregazi drugi uređaj
- #1: nema otvorenih zahtjeva ni Borninih odgovora; nema bug issueja; #83 je Bornin. `expo install --check` ne radi iz oblaka (api.expo.dev blokiran), npm `latest` i dalje 58.1.4.
- Plan = napravljeno (bez migracije, paketa i native promjena; HIGH_RISK zbog `src/db/**`):
  1. `setBlockStatus` s istim statusom (dvostruki dodir, „Gotovo“ na obavijesti za već odrađeno) i `setBlockNote` s istom bilješkom ne pišu blok — prije je noviji `updatedAt` pri syncu pregazio promjenu s drugog uređaja.
  2. `syncBlockTaskXp` zadržava postojeći ispravan XP (isti iznos i dan): ponovljen večernji upit više ne briše i ne upisuje iznova XP svih odrađenih aktivnosti.
  3. Quest: Spremi bez izmjena, već označena etapa ili isto stanje ne pišu ništa (kao ciljevi i zadaci).
- Plan je zapisan nakon prvog commita (mala skupina popravaka) — odstupanje od redoslijeda iz CLAUDE.md.

## 2026-12-20 · Sesija 18:43 — tipkani unos razumije trajanje i vrijeme kako se govore
- #1: nema otvorenih zahtjeva (Codex odobrio #103–#106), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (bez migracije, paketa i native promjena; nova čista logika `src/core/schedule/spoken-time.ts`):
  1. „Učenje 1h 30min“ spremalo se kao 60 min pod nazivom „Učenje 30min“; „pola sata“, „sat i pol“, „1h30“, „half an hour“ nisu se čitali → svi su trajanje.
  2. „u podne“, „u pola 8“, „u 9 i 30“, „od 17“, „half past 3“ su vrijeme; „od 9 ujutro do 5“, „od 10 do 2 popodne“, „from 9 to 5“ i „u 8 do 10“ su raspon.
  3. „Trčanje 5-6 km“ i „Poglavlja 3-5“ više ne postaju termin u 5 ili 3 ujutro; „Predaj do 18:00“ je rok i ostaje u nazivu (prije početak u 18:00).
  4. Plan za danas: samo vrijeme bez naziva više ne javlja „nema mjesta“.
- Ostaje: „Post 14h“ i „Igra 12-1“ ostaju u nazivu (dvosmisleno); rok iz teksta („do 18:00“) ne ograničava termin.

## 2026-12-20 · Sesija 15:43 — promjena u Profilu ne prepisuje postavke računa
- #1: nema otvorenih zahtjeva (#103–#105 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (bez migracije, paketa i native promjena):
  1. Svaka promjena u Profilu spremala je cijelu kopiju postavki iz memorije. Dok je sync još povlačio povijest (prva prijava), jedan dodir vratio je stare vrijednosti preko povučenih i poslao ih na sve uređaje → mijenja se samo to polje nad stanjem u bazi (`patchSettings`), a povučene postavke prikažu se odmah.
  2. Polja trackera na Profilu nakon synca su držala stari tekst i nudila „Spremi“ → prate spremljenu vrijednost (`useStoredField`).
  3. Stanje novca u minusu nije se moglo upisati (tipkovnica bez minusa); iznos kako ga app prikazuje („1.250,00“) bio je odbijen, a „6.5“ kcal čitalo se kao 65.
- Ostaje: postavke koje su tako već prepisane ne mogu se vratiti; isto polje promijenjeno na dva uređaja i dalje rješava zadnja promjena cijelog retka.

## 2026-12-20 · Sesija 12:43 — tjedna dijagnoza: promjena koja se drži, pošten rekord
- #1: nema otvorenih zahtjeva (#103 i #104 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (bez migracije, paketa i native promjena):
  1. Prihvaćena promjena tjedna se uspoređivala samo s tjednom prije, pa je drugi tjedan zaredom bez prekršaja pisao „još se ne vidi u brojkama“ → novi ishod „drži“ (HR/EN); bez podataka za to područje dijagnoza ne tvrdi ništa.
  2. „Novi rekord tjedna/mjeseca/godine“ mogao je donijeti i jedan dobar dan → tekuće razdoblje sada treba isti najmanji broj zaključenih dana kao i ranija.
- Uočeno, nije mijenjano: bedž „7 dana bez prekršaja“ prekida i dan kad nijedna zabrana ne vrijedi (opisano i u testu; promjena bi bila proizvodna odluka).

## 2026-12-20 · Sesija 09:43 — kraj godine iza ponoći, Iskrslo do kreveta
- #1: nema otvorenih zahtjeva (#103 čeka pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (bez migracije, paketa i native promjena):
  1. Iza ponoći (do 04:00), dok je upit zadnjeg dana još otvoren, tabovi Tjedan, Mjesec i Godina već su slagali dijagnozu bez tog dana (31. 12. → cijela godina) i slali je modelu → čekaju upit ili 04:00.
  2. „Kasnije danas“ u „Nešto je iskrslo“ više ne ide iza kreveta (osim ako je korisnik sam nešto stavio kasnije); bez mjesta se nudi sutra.
  3. Prvi uređaj računa je i drugi sync smatrao prvom prijavom: tada dodana istoimena stalna zabrana se brisala, a nova razina s drugog uređaja ostala bi bez slavlja → prva prijava traje samo do prvog dovršenog pulla.
- Uočeno, nije mijenjano: bedž „7 dana bez prekršaja“ prekida i dan kad nijedna zabrana ne vrijedi (npr. zabrana samo radnim danom), iako ga niz zabrane preskače. Kopije premještenih aktivnosti od prije 06:43 (slučajni id) ne spajaju se.

## 2026-12-20 · Sesija 06:43 — premještene aktivnosti bez duplikata
- #1: Codex odobrio #95–#102; jedan P2 (#100) riješen ovdje; nema Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (bez migracije, paketa i native promjena):
  1. Ista aktivnost premještena na dva uređaja prije synca ostavljala je dvije kopije → id kopije izveden je iz izvorne aktivnosti (`derivedId`), pa ih sync spoji; zadnja promjena pobjeđuje.
  2. Kopija „za sutra“ koju korisnik obriše vraćala se čim se upit ponovo spremi (npr. druga ocjena) → ostaje obrisana dok ne odabere drugi dan.
  3. Aktivnost vraćena na planirano pa opet premještena ne udvaja planiranu kopiju.
  4. P2 iz #100: istoimene zabrane računa na različitim stranicama prvog pulla više se ne brišu lokalno.
- Ostaje: kopije nastale prije ove verzije (slučajni id) ne spajaju se; kad drugi uređaj kasnije u upitu odabere „preskoči“, kopija s prvog ostaje. Istoimena stalna zabrana dodana na prvom uređaju između prvog i drugog synca uklanja se kao ponovljena (uočeno, nije mijenjano). „Kasnije danas“ u Iskrslom i dalje smije pasti iza kreveta.

## 2026-12-20 · Sesija 00:43 — sve što prelazi ponoć
- #1: nema novih Codexovih zahtjeva (#95–#101 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan = napravljeno (PR #102, bez migracije, paketa i native promjena):
  1. Večernji upit otvoren u ponoć zatvorio bi se i ponovo otvorio prazan, jer se današnji raspored tada učitava ispočetka → upit ostaje na svom danu do zatvaranja (i preko 04:00).
  2. „Odustajem“, „Nešto je iskrslo“, dodavanje i plan za danas otvoreni prije ponoći, a potvrđeni poslije, mijenjali su **novi** dan → vrijede za dan kad su otvoreni. Dan se mijenja točno u ponoć i pri povratku u app.
  3. Vikend pomak večernjeg upita preko ponoći (21:15 + 3 h) zakazivao je obavijest 24 h prerano → stiže iza ponoći iste noći (najkasnije 03:45), s tekstom za dan upita.
  4. Kartica za prijavu sna više se ne nudi odmah iza ponoći (od 04:00 ili od ranijeg ciljanog buđenja).
  5. XP ne ostaje kad drugi uređaj istu aktivnost kasnije prijavi kao neodrađenu ili zabranu kao „Prekršio“.
  6. Plan za sutra: „Dodaj“ dok se diktira više ne vraća tekst u polje; stavke se ne mogu mijenjati dok ih „Složi mi dan“ slaže; naziv s dvostrukim razmakom ne ruši prijedlog. Widget piše „1 dan niz“.
- Uočeno, nije mijenjano: „Kasnije danas“ u Iskrslom smije pasti iza kreveta; kad oba uređaja premjeste istu aktivnost, ostaju dvije kopije.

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

## 2026-12-19 · Sesija 18:43 — dvostruki XP s dva uređaja, niz zabrane iza ponoći
- #1: nema novih Codexovih zahtjeva (#95–#98 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan (bez migracije, paketa i native promjena):
  1. Ista aktivnost, upit ili san prijavljeni na dva uređaja prije synca donosili su XP dvaput, trajno (`xp_events` nema prirodni ključ) → nakon pulla ostaje jedan, najnoviji zapis po nagradi; isti izbor na svakom uređaju. Popravlja i stare duplikate.
  2. Ponovno spremanje upita ili sna briše XP tog dana i kad ga je upisao drugi uređaj.
  3. Između 00:00 i 04:00, dok je jučerašnji upit još otvoren, niz zabrane je padao na 0 → računa se prema danu upita, kao glavni niz.
  4. Unos trackera nepoznate vrste (novija verzija na drugom uređaju) rušio je rezultat dana i dijagnozu → preskače se, kao u popisu unosa.
- Uočeno, nije mijenjano: kad oba uređaja u upitu istu aktivnost premjeste na sutra, ostaju dvije kopije; kad jedan zabrani zapiše „Držao“, a drugi kasnije „Prekršio“, XP prvog ostaje.

## 2026-12-19 · Sesija 15:43 — dijagnoze: dva uređaja, viđeno, svježi podaci
- #1: nema novih Codexovih zahtjeva (#95 i #96 čekaju pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Plan (bez migracije, paketa i native promjena), dva PR-a:
  1. `fix/dijagnoza-jsonb` (PR #97): Postgres `jsonb` mijenja redoslijed ključeva, a dijagnoze su se uspoređivale kroz `JSON.stringify`. Na drugom uređaju ista dijagnoza izgledala je promijenjeno: brisao se odgovor na tjedni prijedlog i tekst modela, pa se to syncom vraćalo i na prvi → usporedba ne ovisi o redoslijedu (`stableJson`). Dnevna dijagnoza bez promjene više ne piše.
  2. `fix/dijagnoza-vidjeno` (gotovo): dijagnoza je viđena gdje god se prikaže (prije je iz arhive i nakon upita poslije ponoći ostajala s točkom); arhiva na Profilu i kartica na Danu osvježe se same; današnja i jučerašnja dijagnoza prate promjene nakon upita, starije ostaju kakve su bile; noć iz Healtha čita se ponovo pri povratku u app; isto stanje novca može se ponovo potvrditi, a smije biti 0 ili u minusu.
- Uočeno, nije mijenjano: promjena cilja sna ili kalorija mijenja i rezultate prošlih dana (uz upit se sprema samo snimka područja); snimka ciljeva tražila bi migraciju.

## 2026-12-19 · Sesija 12:43 — termini tjednih zadataka, osvježavanje nakon synca
- #1: nema novih Codexovih zahtjeva (#95 čeka pregled), Borninih odgovora ni bug issueja; #83 je Bornin. Expo `latest` i dalje 58.1.4 (pitanje 96).
- Nalazi i plan = napravljeno (bez migracije, paketa i native promjena):
  1. „Predloži termine“ usred tjedna nije brojio termine iz prošlih dana: zadatak 3× tjedno, odrađen u pon i sri, u četvrtak je dobio još tri → broje se svi blokovi tjedna, a razmak se računa i od prošlih dana.
  2. Kad je večerašnji krevet već prošao, prijedlog je nudio termin do 23:59 → danas više nema mjesta (krevet poslije ponoći radi kao prije).
  3. Ciljevi, tjedni zadaci i zabrane na otvorenom tabu nisu se osvježili kad sync donese promjene → slušaju `useProgressVersion`, kao questovi i san.
  4. Plan spremljen prije 04:00 (tada je „sutra“ današnji dan) nije osvježio widget → javlja `notifyBlocksChanged`.
- Uočeno, nije mijenjano: stanje novca oduzima i potrošnju upisanu isti dan prije unosa stanja (tako piše uz polje).

## 2026-12-19 · Sesija 09:43 — večernji upit sa starim podacima, premještene aktivnosti
- #1: Codex odobrio #92, #93 i #94 bez nalaza; nema Borninih odgovora ni bug issueja; #83 je Bornin. Expo: `latest` je i dalje 58.1.4 (pitanje 96).
- Nalazi i plan = napravljeno (bez migracije, paketa i native promjena):
  1. Upit je učitao aktivnosti pri otvaranju appa, pa plan složen kasnije (ili Iskrslo, uređivanje, nove zabrane) nije ulazio u checklist dok se nešto ne prijavi → osvježava se na svaku promjenu dana i pri povratku na tab.
  2. Ponovno spremanje upita vraćalo je stari odgovor preko aktivnosti naknadno prijavljene na Danu i brisalo joj XP → takva aktivnost kreće od novog statusa, odabrani „kad kasnije?“ ostaje.
  3. Aktivnost premještena kroz „Iskrslo“ ostajala je „Trenutno“/„Sljedeće“ na Danu i widgetu → na traci piše „Premješteno“, ne traje i ne može se „vratiti“ (duplikat).
  4. Otkazane i premještene aktivnosti zauzimale su termin u prijedlozima (novi blok, plan za danas/sutra, „Složi mi dan“) → ne zauzimaju ga.
- Ostaje: stavka upita (komentar u dijagnozi) ne mijenja se dok se upit ponovo ne spremi.

## 2026-12-19 · Sesija 06:43 — obavijesti sa zastarjelim tekstom ili satom
- #1: nema otvorenih zahtjeva, Borninih odgovora ni bug issueja; #92 i #93 još bez Codexova pregleda. Expo: `latest` je i dalje 58.1.4 (pitanje 96).
- Nalaz: id zakazane obavijesti nosio je samo lokalni dan i sat, pa je nakon promjene naziva ili kraja aktivnosti podsjetnik stizao sa starim tekstom, nakon promjene jezika do 7 dana na starom jeziku, a nakon puta u drugu vremensku zonu u krivi sat (okidač je apsolutni trenutak na iOS-u i Androidu).
- Napravljeno: id nosi ključ teksta i trenutka (`notificationKey`), pa usklađivanje takve obavijesti zakaže ponovo; stari id-jevi bez ključa zamijene se pri prvom otvaranju. Bez migracije, paketa i native promjena.
- Ostaje: već odgođeni podsjetnik (15 min) zadržava stari naziv; u drugoj zoni obavijesti se usklade tek kad se app otvori.

## 2026-12-19 · Sesija 00:43 — sync: utrke dvaju uređaja
- #1: nema otvorenih zahtjeva, Borninih odgovora ni bug issueja; #92 još bez Codexova pregleda. Expo: `latest` je i dalje 58.1.4, 59.0.5 je `next` (pitanje 96).
- Nalaz (pregled `src/db/sync` jer sync od 2026-11-21 smije biti uključen): (1) stavka čiji dan drugi uređaj pošalje usred našeg pulla preskočila se, a kursor otišao dalje → nikad ne bi stigla; (2) push starijeg retka odmah nakon tuđeg novijeg ostavljao je uređaje trajno različitima.
- Plan = napravljeno: (1) kursor stoji ispred prvog retka bez roditelja; (2) lokalni redak noviji od poslužiteljevog a izvan reda šalje se ponovno; (3) testovi s drugim uređajem usred pulla. Bez migracije.
- Ostaje rub: brisanje na jednom uređaju u istom trenutku kad drugi šalje isti redak može ga vratiti (ništa se ne gubi). Uvjet na poslužitelju („samo noviji“) tražio bi migraciju.

## 2026-12-18 · Sesija 21:43 — Ž13: listanje godina
- #1: Codex `CODEX_APPROVED` za #91; nema P0/P1, Borninih odgovora ni bug issueja; #83 je Bornin.
- Nalaz: tab Godina nije imao strelice kao Tjedan i Mjesec, pa bi od 1. 1. 2027. cijela 2026. nestala iz prikaza (dijagnoza od veljače).
- Plan = napravljeno: (1) `yearNav` / `isYearOpenable` u `src/core/ember/periods.ts` s testovima; (2) strelice i „Ova godina“ na Godini, vidljive tek kad postoji prošla godina s rezultatom; (3) prošla godina: „završena“, njezini rekordi, ciljevi i zabrane samo za čitanje, dijagnoza; (4) HR/EN. Nema migracije ni native promjene.
- Cijeli Jest prolazi i uz sat pomaknut na 31. 12., 1. 1., 3. 1. (tjedan 53) i 28. 3. (DST).

## 2026-12-18 · Sesija 00:43 — sigurnosni popravci u lockfileu
- #1: od 16. 12. samo Codexov `CODEX_APPROVED` za #89 i #90; nema P0/P1, Borninih odgovora ni bug issueja; #83 je Bornin — ne diram ga. Expo 58.1.4 je i dalje najnoviji SDK 58 (59.0.3 je `next`).
- `npm audit fix` (samo `package-lock.json`, unutar postojećih raspona): `cross-spawn` 7.1.2 (kritično, samo Windows), `ws` 7.5.15 / 8.23.3 (visoko), `terser` 5.51.4, te dev alati `@typescript-eslint` 8.76.0, `glob` 13.0.7, `babel-plugin-istanbul` 8.0.2. Expo/RN paketi nepromijenjeni — ne treba novi dev build.
- Ostaje samo umjereno: `minimatch` kroz `@expo/fingerprint` i Jest (alati, ne app). `npm audit fix --force` NE pokretati — vratio bi Expo na SDK 52; čeka se Expo.

## 2026-12-16 · Sesija 21:43 — Expo SDK 58.1.4
- #1: od jutra ništa novo (nema P0/P1, Borninih odgovora ni bug issueja); #83 je Bornin — ne diram ga.
- Izašao `expo` 58.1.4 (2026-12-16 19:39 UTC; npm `latest` je i dalje 58.1.4, SDK 59 je samo `next`). `EXPO_OFFLINE=1 npx expo install expo@~58.1.4` + `--fix`: `@expo/ui` ~58.2.0 (minor), `expo-background-task` ~58.0.15, `expo-notifications` ~58.1.12, `expo-router` ~58.1.1, `expo-task-manager` ~58.0.16, `react-native-worklets` 0.13.3, `jest-expo` ~58.0.17. Treba novi dev build (native promjene).

## 2026-12-16 · Sesija 06:43 — Expo SDK 59 izašao (pitanje 96)
- #1: od 2026-12-14 samo Codexov `CODEX_APPROVED` za #88; nema P0/P1, Borninih odgovora ni bug issueja; otvoren samo Bornin PR #83 — ne diram ga.
- Expo 58.1.3 je najnoviji SDK 58 — nema patch PR-a. Izašao je **Expo SDK 59** (59.0.0 2026-12-09, 59.0.2 2026-12-16; RN 0.89, Reanimated 4.8, Gesture Handler 3.5, Worklets 0.14). Bez Borne ne nadograđujem → pitanje 96. Kod nije mijenjan.

## 2026-12-14 · Sesija 06:43 — Android widget otvara app (pitanje 95)
- #1: od 2026-12-12 samo Codexov `CODEX_APPROVED` za #87; nema P0/P1, Borninih odgovora ni bug issueja; otvoren samo Bornin PR #83 — ne diram ga. Expo 58.1.3 je i dalje najnoviji.
- `expo-widgets` 58.0.33 (već u lockfileu) donosi Android modifikator `openURL` — to je opcija „čekati novu verziju paketa“ iz pitanja 95, bez native koda. Widget „Ritam — Dan“ sad na dodir otvara `ritam:///` (Dan); `package.json` raspon podignut na ~58.0.33. Test provjerava izvor rasporeda widgeta; widget bundle (`build-bundle.mjs android`) sadrži `openURL`. Treba novi Android build za provjeru na uređaju.

## 2026-12-12 · Sesija 06:43 — Expo 58.1.3
- #1: od 2026-12-09 samo Codexov `CODEX_APPROVED` za #86; nema P0/P1, Borninih odgovora ni bug issueja; otvoren samo Bornin PR #83 — ne diram ga.
- Gotovo: `expo@~58.1.3` + 4 paketa prema njegovom `bundledNativeModules.json` (`@expo/ui` 58.1.2, `expo-router` 58.1.0 — minor, `expo-dev-client` 58.0.23, `expo-sqlite` 58.0.19); `app.json` nepromijenjen.
- Kontrole: tsc, lint, Jest 121/1438, export android + ios PASS; `expo install --check`/`expo-doctor` trebaju Expo API (proxy 403) — verzije provjerene skriptom protiv `bundledNativeModules.json`.

## 2026-12-09 · Sesija 06:43 — Expo 58.1.2
- #1: od 2026-12-03 nema novih komentara (Codex odobrio #85), nema P0/P1 ni bug issueja; otvoren samo Bornin PR #83 — ne diram ga.
- Plan i gotovo: `expo@~58.1.2` + 6 paketa prema njegovom `bundledNativeModules.json` (`@expo/ui` 58.1.1, `expo-router` 58.0.35, `expo-status-bar` 58.0.6, `expo-widgets` 58.0.32, `react-native` 0.88.2, `react-native-screens` 4.31); `expo install` je sam dodao `expo-widgets` u `app.json` plugine — vraćeno (plugin već ide kroz `plugins/with-ritam-widgets.js`).
- Kontrole: tsc, lint, Jest 121/1438, export android + ios PASS; expo-doctor 18/20 (2 checka traže mrežu iza proxyja — alat).

## 2026-12-02 · Sesija 18:43 — Expo 58.1.1
- #1: od 2026-11-28 nema novih komentara (Codex odobrio #84), nema P0/P1 ni bug issueja; otvoren samo Bornin PR #83 — ne diram ga.
- Plan i gotovo: `expo@~58.1.1` (objavljen 2026-12-02) + 6 paketa prema njegovom `bundledNativeModules.json` (`@expo/ui` 58.1, `expo-router`, `expo-notifications`, `expo-task-manager`, `expo-background-task`, `expo-widgets`); `expo install --check` ne radi iza proxyja, pa su verzije usklađene ručno i provjerene skriptom (nema neslaganja).
- PR #85: GitHub Actions je CI pokrenuo tek ~35 min nakon otvaranja PR-a (zelen); `BLOCKED` u #1 zatvoren objavom mergea.

## 2026-11-28 · Sesija 21:43 — Expo 58.1.0
- #1: od 2026-11-21 nema novih komentara, nema P0/P1 ni bug issueja; jedini otvoreni PR #83 je Bornin (investitori, docs) — ne diram ga.
- Plan: (1) `expo@~58.1.0` (izašao 2026-11-26) + `expo install --fix` prema njegovom `bundledNativeModules.json`; (2) provjeriti nove pluginove u `app.json`; (3) tsc, lint, Jest, export iOS/Android. Gotovo: 11 paketa podignuto, `expo-image` plugin dodan (bez opcija samo zadani Podfile `disable-libdav1d=false`).
- `expo-widgets` 58.0.30 nema promjena u Android kodu — pitanje 95 ostaje.

## 2026-11-20 · Sesija 15:43 — provjera stanja, nalaz za Android widget
- #1: od zadnje objave (#79) nema novih komentara; nema P0/P1, bug issueja ni otvorenih PR-ova. Svi koraci bez Borne su gotovi (pokrivenost `src/core` 99,6 % linija).
- Nalaz (pregled `expo-widgets` 58.0.29, Android dio): Glance widget nema zadanu radnju na dodir, a paket ne nudi „otvori app“ (samo gumbi s `target` koji se obrađuju u pozadini, bez pokretanja appa). **Dodir na Android widget „Ritam — Dan“ zato ne otvara Ritam.** iOS widget otvara app (zadano ponašanje WidgetKita). Popravak traži native kod (vlastiti `AppWidgetProvider` kroz `plugins/with-ritam-widgets.js` s `PendingIntent.getActivity`) koji se ovdje ne može buildati ni provjeriti — pitanje 95.

## 2026-11-20 · Sesija 12:43 — Android widget u pozadini (korak 41)
- #1: od zadnje objave (#78) nema novih komentara; nema P0/P1, bug issueja ni otvorenih PR-ova.
- Plan: (1) `expo-background-task` (`npx expo install`); (2) čisto `core/widget/background` (samo Android, 15 min); (3) `pushWidgetUpdate` izdvojen iz `WidgetSync` (isti kod za app i pozadinu); (4) `widget-task.ts` definira zadatak u `index.ts`, registrira ga `WidgetSync` tek kad widget postoji (stari build/iOS/web ništa); (5) pozadina čita jezik iz spremljenih postavki, temu s uređaja; (6) testovi, prebuild provjera (iOS dobiva samo `processing` + BGTask identifikator u Info.plistu, bez entitlementa).
- Gotovo: PR „Android widget u pozadini“. Treba novi Android build.

## 2026-11-20 · Sesija 09:43 — sažetak otvorenih pitanja
- #1: zadnje su Claudeove objave #75–#77; Codexov zadnji pregled odobrio #73 (P2 popravljen u #75) i #74. Nema P0/P1, bug issueja ni otvorenih PR-ova.
- Svi koraci bez Borne su gotovi. Ova sesija: stara otvorena pitanja (23–94) pregledana u arhivi i sažeta u jedan paket ispod („Pitanja za Bornu“). Odgovoreni skupovi: 1–43, 48–61, 75–86, 89–94.

## 2026-11-20 · Sesije 00:43 i 06:43 — koraci 39 i 41 (PR #72–77)
- 39 gotov (Health: san, koraci, aktivne kcal; treba novi development build). 41: Android widget gotov (treba novi Android build), iOS kod gotov — uključuje se tek uz App Group. Detalji u arhivi.

## 2026-11-20 · Sesija 06:43 — Codex P2 (#73) i korak 41: Android widget
- #1: Codex odobrio #73 (P2: `useHealthTotal` bez osvježavanja pri povratku u app) i #74; nema P0/P1, bug issueja ni otvorenih PR-ova. #70 i #72 čekaju Codexov pregled.
- Gotovo: P2 u PR-u #75 (`AppState` → ponovno čitanje koraka/kcal, prikaz bez treptanja).
- Plan (`wip/korak-41-android-widget`, HIGH_RISK: `package.json`, `app.json`, `plugins/`): (1) `expo-widgets` + lokalni plugin `plugins/with-ritam-widgets.js`: Android widget uvijek; iOS cilj i App Group **samo uz `RITAM_IOS_WIDGET=1`** (dok Apple račun nije aktivan, iOS build s osobnim timom mora proći kao dosad) — provjera `expo prebuild` u privremenoj kopiji za obje platforme; (2) widget „Ritam — Dan“ (Jetpack Compose, `src/widgets/ritam-day.tsx`): žar i rezultat dana, niz, odrađeno/ukupno, Sada / Sljedeće s vremenima, boje obje sheme iz `core/widget`; (3) `src/features/widget`: `WidgetSync` u korijenu — opcionalno učitavanje (stari build → ništa), snimka (`updateSnapshot`) pri promjeni blokova/rezultata, povratku u app i na svakoj sljedećoj promjeni Sada/Sljedeće dok app radi; čista logika `nextWidgetChange` u `core/widget` s testovima. Android nema vremensku crtu: widget pokazuje vremena („Sada · 14:00–15:30“, „Sljedeće 16:00 · …“) da zastarjela snimka ne vara, a datum dana je u widgetu (snimka od jučer se vidi).
- Gotovo: (1)–(3) u PR-u #76. Treba **novi Android build**; iOS build bez zastavice ostaje isti. iOS widget (SwiftUI + vremenska crta) u PR-u #77, uključuje se tek uz App Group: kad Apple račun bude aktivan, na Macu `RITAM_IOS_WIDGET=1 npx expo run:ios --device`.

## 2026-11-20 · Sesija 00:43 — korak 39: Health paketi i čitanje (odluka 94b)
- #1: zadnje Codexovo `CODEX_APPROVED` za #71; nema otvorenih P0/P1/P2, bug issueja ni otvorenih PR-ova. #70 čeka zaseban Codexov pregled.
- Plan A (`wip/korak-39-health-paketi`, HIGH_RISK: `package.json`, `app.json`; mali PR): (1) paketi `@kingstinct/react-native-healthkit` + `react-native-nitro-modules` (iOS), `react-native-health-connect` (Android, Expo plugin u paketu), `expo-build-properties` (Android `minSdkVersion` 26 — Health Connect); samo čitanje: HealthKit bez pisanja i bez background-delivery, Android `READ_SLEEP`/`READ_STEPS`/`READ_ACTIVE_CALORIES_BURNED`; provjereno `expo prebuild` u privremenoj kopiji; (2) čisto mapiranje u `src/core/health/source.ts` (HealthKit/Health Connect faze sna → `SleepSample`, raspon upita noći i dana) s testovima; (3) `src/features/health/health-source.ts`: opcionalno učitavanje (stari dev build bez native dijela → „nije dostupno“, bez rušenja), `requestHealthRead`, `readHealthNight(wakeDate)`, `readHealthTotal('steps'|'activeKcal', date)`; testovi s lažnim modulima.
- Gotovo: (1)–(3) u PR-u #72. Treba **novi development build** (`npx expo run:ios --device`); HealthKit s osobnim timom provjeriti na Macu.
- Plan B (`wip/korak-39-health-ui`, HIGH_RISK: ne): (1) Profil → „Zdravlje“: prekidač samo na uređaju (`device-prefs`, bez migracije), isključen dok ga korisnik ne uključi; uključivanje traži dopuštenje, nedostupan Health → ostaje isključen uz objašnjenje; (2) jutarnji upit: dok korisnik nije dirao vremena i nema upisanog sna, noć iz Healtha zamijeni ciljeve uz „Popunjeno iz: Zdravlje — provjeri pa spremi“; spremanje ostaje korisnikovo; (3) tracker kalorija: „Potrošeno (aktivno)“ i koraci danas iz Healtha, samo prikaz (ne mijenja rezultat ni dijagnozu).
- Gotovo: (1)–(3) u PR-u #73. Korak 39 `[x]` (provjera na iPhoneu s novim buildom). Sljedeće: 41 widget kad Apple račun bude aktivan (App Group) — Android widget ne čeka.

## 2026-11-19 · Odluke Borne (anketa u chatu, ~22:00) i korak 34c
- 94a (widget): **uzima Apple Developer Program** → iOS i Android widget (App Group). Prije builda s widgetom račun mora biti aktivan; tim i App Group ID na Macu.
- 94b (Health): čitati **san, korake i aktivne kalorije** (samo čitanje).
- 93 (diktiranje): **dopusti Apple** — ostaje kako je (na uređaju kad može, inače Apple kao tipkovnica).
- 92 (questovi): **stari XP ostaje** — novi questovi i etape bez XP-a, već dodijeljeni XP se ne briše (ni brisanjem questa).
- Plan 34c (`wip/korak-34c-questovi`, HIGH_RISK zbog `src/db/repos/quests.ts`): (1) core/repo: `questXpAwards` i usklađivanje XP-a questa uklonjeni, `deleteQuest` ne dira XP; testovi da ostvarena etapa/quest ne dodaju XP, a postojeći XP ostaje i nakon poništenja i brisanja; (2) UI: tekstovi bez XP-a (HR/EN); ostvaren quest je bedž — u kartici „Bedževi“ osobni čip s naslovom questa (puni obrub, detalj „Ostvaren <datum>“), brojač bedževa ga uključuje.
- Gotovo: (1)–(2) u PR-u #70 (`[x]`).
- Codex P2 (#69 ponoć u `healthNight`, #68 odgovori kroz krugove „Složi mi dan“, `plan-day` MAX_ANSWERS 3 → 6) → `fix/codex-p2-ponoc-odgovori`. `plan-day` treba ponovni deploy (pitanje 77).
- Zatim 39/41 s paketima (Health: san, koraci, kcal; widget: čeka Apple račun za iOS build).

## 2026-11-19 · Sesija 21:43 — korak 39 (dio): čista logika Health podataka
- #1: zadnja objava je #68 (Codex još nije pregledao). Nema P0/P1, bug issueja ni otvorenih PR-ova; pitanja 84, 92–94 bez odgovora. Svi neblokirani koraci gotovi.
- Plan (`wip/korak-39-health-logika`, kao 41: samo `src/core/health`, bez paketa i dopuštenja dok pitanje 94 nije odgovoreno): (1) `healthNight`: uzorci sna (u krevetu / spava / budan, s izvorom) → noć koja završava jutrom zadanog dana: segmenti spavanja spojeni uz prekid ≤ 60 min, najduži blok u prozoru 18:00 prethodnog dana – 14:00 tog dana; bez „spava“ uzoraka pada na „u krevetu“; rezultat `sleepStart`/`wakeTime` „HH:MM“ kao u jutarnjem upitu; (2) `dailyHealthTotal`: zbroj uzoraka količine (koraci, aktivne kcal) za lokalni dan, uzorak preko ponoći dijeli se razmjerno; (3) `healthSleepFill`: prijedlog za jutarnji upit samo kad korisnik sam nije upisao san (ručni unos uvijek pobjeđuje). Testovi uz svaki dio; ništa se još ne uvozi u app.
- Gotovo: (1)–(3) u PR-u #69 (15 testova, provjereno i s `TZ` Zagreb / Los Angeles / Auckland).

## 2026-11-19 · Sesija 18:43 — korak 22: odgovori na pitanja modela
- #1: Codex odobrio #66 i #67 bez novih nalaza. Nema P0/P1, bug issueja ni otvorenih PR-ova; pitanja 84, 92–94 bez odgovora. Svi neblokirani koraci su gotovi osim dorade 22 („odgovori na pitanja modela se još ne šalju natrag“).
- Plan (`wip/korak-22-odgovori`, HIGH_RISK zbog `supabase/functions`): (1) `PlanDayRequest.answers` (pitanje + odgovor, najviše 3, ≤ 300 znakova) u `edge-types` i `_shared/plan-logic` — stari klijent bez polja → `[]`, neispravan unos se tiho ispušta; (2) `plan-day` stavlja odgovore u poruku, a prompt kaže da ih poštuje i ne pita isto ponovo; (3) prijedlog: uz svako pitanje polje za odgovor (s diktiranjem), gumb „Odgovori i složi ponovo“ (aktivan uz barem jedan odgovor) šalje iste stavke + odgovore; (4) testovi (core, server parse/prompt linije, i18n). Treba ponovni deploy `plan-day` (Borna, uz pitanje 77).
- Gotovo: (1)–(4) u PR-u #68. Nakon ovoga svi preostali koraci (24, 34c, 39, 41) čekaju Bornu.

## 2026-11-19 · Sesija 15:43 — Codex P2 za vremensku crtu widgeta
- #1: Codex odobrio #65 i #66; jedan P2 za `widget.ts:152` (komentar 7010186119). Nema P0/P1, bug issueja ni otvorenih PR-ova; pitanja 84, 92–94 bez odgovora. Issue #1 se automatski zatvorio mergeom #65 ("Fixes #1" u PR-u) — ponovo otvoren.
- Plan: (1) `fix/widget-timeline-p2`: kad promjena ima više nego što stane (46), zastarjeli zapis („otvori Ritam“) dolazi na prvoj izostavljenoj promjeni umjesto u ponoć; test s 60 blokova (zadnji zapis 11:40, zastarjelost 11:45). Ostalo (24, 34c, 39, 41) čeka Bornu.

## 2026-11-19 · Sesija 12:43 — P2 nalazi diktiranja, zatim faza 4
- #1: Codex odobrio #63 i #64; dva P2 nalaza za `src/ui/dictation.ts` (komentar 7004635027). Nema P0/P1, bug issueja ni otvorenih PR-ova; pitanja 84, 92, 93 bez odgovora.
- Plan: (1) `fix/diktiranje-p2`: zaustavljanje u stanju „starting“ prekida native sesiju (`abort`) ako je `start()` već pozvan; ručno tipkanje tijekom diktiranja prekida diktiranje (rezultati se slažu na početni tekst pa bi izbrisali ispravak). Testovi s lažnim modulom. (2) Zatim faza 4 (39/41) — prvo provjera što SDK 58 nudi.
- Gotovo: (1) PR #65 (spojeno, `b253421`).
- Korak 41 (widget): `expo-widgets` (SDK 58, Expo UI SwiftUI/Compose) radi bez native koda, ali iOS widget traži **App Group**, a besplatni Apple ID (osobni tim, Bornin lokalni build) ga ne podržava — plugin bi srušio potpisivanje. → pitanje 94. Dok čeka: (2) `src/core/widget` — čista logika: što widget pokazuje (Sada / Sljedeće, žar i rezultat dana, niz, odrađeno/ukupno, tekstovi i boje obje sheme jer widget nema i18n ni temu) i vremenska crta za iOS (zapis na svakom početku/kraju aktivnosti, u ponoć „otvori Ritam“). Paket, widget komponenta i osvježavanje iz appa idu nakon odgovora.

## 2026-11-19 · Sesija 09:43 — korak 30: glasovni unos
- #1: nema otvorenih zahtjeva (Codex odobrio #61 i #62); pitanje 92 bez odgovora → 34c čeka. Nema bug issueja ni otvorenih PR-ova. Preostali nezavršeni koraci: 24 (OAuth tajne — Borna), 30, 39/41 (faza 4). Radim 30.
- Plan: (1) PR A (HIGH_RISK, mali): paket `expo-speech-recognition` 58.x (`npx expo install`, nije u Expo SDK-u, ali verzija prati SDK 58) + config plugin s opisima dopuštenja (mikrofon, prepoznavanje govora). Traži novi development build. (2) `src/core/voice`: jezik appa → locale prepoznavanja (hr-HR, en-US), spajanje diktiranog teksta s već napisanim, odluka smije li se snimati (samo na uređaju — koncept „on-device“). Testovi. (3) `src/ui/voice`: adapter koji ne ruši app kad native modul nije u buildu (stari dev build) — mikrofon se tad ne prikazuje; gumb mikrofona (a11y, haptika, „smanji kretanje“), HR/EN. (4) Spojiti na „Što imaš sutra?“ / plan za danas (tekst → postojeći `parse-input` ili lokalni unos), „Odustajem — što se dogodilo“ i komentare u večernjem upitu.
- Gotovo: (1) PR #63; (2)–(4) PR #64; 30 `[x]`. Nalaz iz paketa: iOS `requiresOnDeviceRecognition` vrijedi samo ako jezik ima model na uređaju, inače iOS tiho koristi Appleov poslužitelj (isto kao mikrofon na tipkovnici) — zadržano, pitanje 93.

## Odluke Borne (anketa u chatu, 2026-11-18 ~22:00)
- 89/91 (dijagnoze riječima): **u redu** — model piše tekst, promjenu/smjer bira app, samo svjež period.
- 90 (trackeri): u redu, **plus prihodi** — praćenje prihoda kao opcija, **isključeno po defaultu** (uključuje se u Profilu). → novi korak 31f.
- 85 (žeravica), 76 (rang), 75 (drugi račun ostaje blokiran), 78 (bedževi): **u redu, ostaje**.
- 86 (questovi): **„samo badge“** — tumačenje: ostvaren quest daje bedž, **bez XP-a** za etape i quest. → korak 34c.
- 80 (otključavanja): **dodati okvire avatara i animacije „Gotovo“** kao nagrade po razini. → korak 32b.
- Modeli (korak 40): **bez DeepSeeka**; „najjeftiniji, ali dobar za ovo“ → `parse-input` i `plan-day` Haiku 5.5, `write-report` Sonnet 5.5. `plan-day` treba ponovni deploy.
- 88 (zabrane) i 87 (wind-down po koraku): bez odgovora → ostaje kako je; wind-down i dalje prati ciljani krevet.

## 2026-11-19 · Sesija 03:43 — korak 31f: prihodi (opcija trackera novca)
- Odluka Borna (pitanje 90, 2026-11-18): prihodi kao opcija, isključeni po defaultu, uključuju se u Profilu. Prioritet „Žar“ istekao 2026-11-17; 34c čeka pitanje 92.
- Plan: (1) Podaci (HIGH_RISK): vrsta unosa `income`, postavka `trackIncome` (zadano isključeno), lokalna migracija 0016 i Supabase migracija (stupac + `kind` check + gornja granica iznosa), testovi sheme/RLS i pariteta; remote primjenjuje Borna (pitanje 84). (2) Logika i UI: `moneySummary` broji prihode (danas/tjedan/mjesec) i dodaje ih stanju; limit potrošnje i dnevni rezultat se ne mijenjaju (prihod nije ponašanje). Profil → Novac → prekidač „Prati i prihode“ (vidljiv samo uz uključen novac); kartica na Danu: prihodi s popisom i unosom, HR/EN, a11y.
- Moje tumačenje: prihodi su dio trackera novca (bez novca nemaju smisla za stanje), ne ulaze u rezultat ni stat Novac.
- Gotovo (PR #62): 1–2, 31f `[x]`. Remote migracija `20261119030000_income` dodana u pitanje 84. Prihodi još nisu u dijagnozi ni kontekstu `write-report` (može kasnije ako Borna želi).

## 2026-11-19 · Sesija 00:43 (nastavak) — 32b nagrade po razini
- Plan: (1) `unlocks.ts` — vrste `frame` i `doneEffect`, razine 7/11/14 i 9/13 (popunjavaju praznine, prve nagrade ostaju iste), `usable*`, testovi; tekst otključanog za sve četiri vrste (HR/EN). (2) Okviri na `OrbFlame` (dišu s aureolom), `DoneFlare` (Iskre, Val) na točki trake Dana; uz „smanji kretanje“ samo bljesak. (3) Birač na Profilu s pregledom; odabir na uređaju, usklađen s razinom kao tema.
- 34c (questovi bez XP-a) namjerno nije rađen: oduzimanje XP-a može spustiti razinu (koncept: bez kazni) — treba Bornino „da“ za način (vidi pitanje 92).

## Smjer „Žar“ (odluka Borna 2026-11-12): platno https://claude.ai/artifact/A5QDrLjhMNdLvGS1jQT8yu; Ž1–Ž10 i Ž12 gotovi, Ž11 (haptika) čeka paket. Detalji u `BUILD_PLAN.md`.

## 2026-11-19 · Sesija 00:43 — Ž11 haptika, zatim 33 orb-plamen na Skii
- Paketi su stigli (PR #56: `expo-haptics`, Skia), pa se rade dva zadnja „Žar“ dijela koja su ih čekala.
- Plan Ž11 (PR 1): (1) `src/core/haptics` — čista logika: događaj → vrsta (`done`, `skip`, `streak`, `achievement`, `levelUp`, `tick`), spajanje događaja u istom trenutku (jači pobjeđuje, isti se ne ponavlja), vremenska crta haptike level-upa (tik po broju razine, uspjeh na prasku); testovi. (2) `src/ui/haptics.ts` — `playHaptic` preko `expo-haptics` (greška nikad ne ruši ekran, bez weba), uključeno po defaultu, prekidač „Haptika“ na Profilu (postavka uređaja, bez migracije), HR/EN. (3) Spojiti: Gotovo / Preskoči na Danu, bljesak niza, smrzavanje, quest/cilj ostvaren, level-up.
- Gotovo (PR #59): 1–3; Ž11 i 35 `[x]`. Akcija „Gotovo“ na obavijesti ostaje bez haptike (app u pozadini, iOS je ne svira).
- Plan 33 (PR 2): pravi plamen na Skii u `OrbFlame` (jezici plamena iz šuma koji se dižu, žeravice po toplini; iskre niza ostaju na prstenu), iste boje i pravila iz `src/core/gamification/orb.ts`; uz „smanji kretanje“ miran; stari prikaz ostaje za web.
- Gotovo (PR #60): 33 `[x]`. Shader provjeren renderom u CanvasKitu (sve topline, teme); na uređaju neprovjereno.

## 2026-11-18 · Sesija 21:43 — korak 31e: godišnja dijagnoza riječima
- Plan (isti obrazac kao 31c/31d; koncept: godišnja = dan + tjedan + mjesec + godina, smjer najviše 2 ideje):
  (1) `write-report` godišnji način (`llm-year-v1`): statistika godine i prošle (s trackerima), prosjek po mjesecima (12), sažeci mjesečnih dijagnoza te godine (bez 365 dana — previše), lokalni smjer, tjedne promjene godine, do 2 ranije godišnje s Pomoglo/Nije. Granice brojeva skaliraju s duljinom razdoblja (godina ima > 5000 blokova). Model piše riječi + jednu rečenicu uz smjer; smjer ne mijenja.
  (2) App: `sections.llm` uz godišnju (otpada kad se statistika ili smjer promijene), poziv samo za svježu godinu (31. 12. ili 1. 1.), bez oblaka lokalna; kartica Godine koristi `llm.summary`.
- Pitanje 91 vrijedi i za godinu.
- Gotovo (PR #54): 1–2. Korak 31e `[~]` do deploya (pitanje 77). Dijagnoze dan/tjedan/mjesec/godina sada sve imaju riječi modela (s oblakom).

## 2026-11-18 · Sesija 18:43 — koraci 31c (PR #52) i 31d (PR #53): tjedna i mjesečna dijagnoza riječima; `[~]` do deploya.

## 2026-11-18 · Sesija 18:43 — korak 31c: tjedna dijagnoza s trackerima i riječima modela
- Plan (koncept „Dijagnoze“: LLM dobiva sve iz razdoblja — checklist i komentari, zabrane, san, XP, **trackeri**, prethodne dijagnoze; isti red sekcija; „najviše 1 nova promjena tjedno“):
  (1) Trackeri u lokalnoj tjednoj/mjesečnoj/godišnjoj dijagnozi: statistika razdoblja broji dane s unosom kalorija (unutar/iznad/ispod) i potrošnju naspram zbroja dnevnih dijelova limita; Napredak „Kalorije: dani unutar cilja“, „Potrošnja“; pohvala/uočeno. i18n HR/EN.
  (2) `write-report` tjedni način (prompt `llm-week-v1`, čista logika `_shared/week-report-logic.ts`, primjer, testovi): tjedan, dani ukratko, prošli tjedan, lokalni prijedlog tjedna, ranije tjedne dijagnoze s Pomoglo/Nije. Model piše Ukratko, Pohvale, Što smo primijetili, Velike probleme i jednu rečenicu „zašto baš ova promjena“ — **promjenu tjedna i dalje bira lokalna logika** (Probat ću / Ne sada, pauza 2 tjedna), model je ne mijenja.
  (3) App: `sections.llm` uz tjednu dijagnozu (otpada kad se statistika tjedna promijeni), poziv samo za svjež tjedan (nedjelja ili ponedjeljak; arhiva ne troši pozive), bez oblaka lokalna kao dosad. `[~]` do deploya (pitanje 77).
- Nije u konceptu (pitanje 91): pragovi pohvale/uočenog za trackere u tjednu; da model ne bira promjenu.
- Gotovo (PR #52): 1–3. Korak 31c `[~]` do deploya `write-report` (pitanje 77). Mjesečna/godišnja riječima nisu rađene (sljedeći kandidat, isti obrazac).

## Otvorena pitanja (premještena iz PROGRESS 2026-11-18 18:43, još bez odgovora)
88. **Zabrane u planovima (28)** — nije u konceptu, odabrano: zabrana pripada tjednu, mjesecu ili godini (zabrane iz onboardinga su „stalne“); u tjednu se vide i zabrane mjeseca/godine/stalne; najviše 5 po razdoblju; niz = dani zaredom kad vrijedi i držao si se (dan kad ne vrijedi se preskače, prošli dan bez odgovora prekida, današnji ne); zabrana s poviješću se ne briše (povijest ulazi u rezultate). U redu?
87. **San (29)** — pragovi nisu u konceptu, odabrano: kratka noć = barem 1 h manje od cilja, jako kratka = 2 h; „Lakše jutro“ samo predlaže (otvara „Nešto je iskrslo“ s razlogom „Loš san“, 1 h), ne mijenja plan samo. Krevet: ako zadnjih noći (≥ 3) kasniš > 15 min, večerašnji cilj je ~15 min ranije od navike, korak po korak do cilja. Želiš li da i **wind-down obavijest** prati taj korak (umjesto ciljanog kreveta)?
85. **Žeravica (freeze tokeni, korak 34)** — pravila nisu u konceptu, odabrano: 1 žeravica za svakih 7 dana zaredom, najviše 2, troši se automatski za propušten dan (dan ne povećava niz); ako rupa ima više dana nego žeravica, niz pukne, a žeravice ostaju. Vrijedi za glavni niz svugdje (Profil, Dan, bedževi, orb, dijagnoze). Naziv u UI-ju „Žeravica“ / „Banked ember“. U redu? Promjena je jedna konstanta.
86. **Epski questovi (34)** — pravila nisu u konceptu, odabrano: quest = naslov, zašto, okvirni rok (neobavezan), do 12 etapa; najviše 3 u tijeku; XP 15 po etapi i 100 za ostvaren quest (bez kazni; poništena etapa vraća XP); arhiva čuva XP. U redu?
75. Prelazak na drugi račun na istom uređaju: sync je sada blokiran (sigurno). (a) ostaje tako; (b) gumb "Obriši podatke s uređaja i preuzmi drugi račun" uz potvrdu; (c) zasebni lokalni podaci po računu.
76. Rang (34b): pragovi i definicija „dobrog tjedna“ nisu u konceptu, pa su odabrani ovdje (gore). Je li u redu da S traži 20 dobrih tjedana i da tjedan koji samo drži isti prosjek ispod 70 ne broji? Promjena je jedna konstanta.
78. Bedževi (34): popis i pragovi nisu u konceptu, odabrani su ovdje (gore). „7 dana bez prekršaja“ se može osvojiti samo ako su zabrane uključene u područja rezultata. Dodati/maknuti koji? Promjena je mala.
80. Otključavanja (32): koncept navodi vrste (tema, okvir avatara, animacija, naslov), ne popis. Odabrano: 5 tema i 6 naslova na razinama 1–15 (gore). Je li raspored u redu i želiš li okvire avatara i nove animacije „Gotovo“ kao nagrade?

## 2026-11-18 · Sesija 15:43 (nastavak) — korak 31b: trackeri kalorija i novca
- Plan (koncept „Opcionalni trackeri“: isključeni po defaultu, uključuju se u Profilu; kalorije = dnevni cilj, unos po obroku ili zbroj → večernja provjera unutar/iznad/ispod i koliko, upozorenje za neuobičajeno nizak cilj; novac = limit za dan/tjedan/mjesec, po želji stanje, unos iznos + bilješka → koliko je ostalo, tjedni/mjesečni zbroj; ulaze u rezultat i dijagnozu samo kad su uključeni):
  (1) Podaci (PR A, visokorizično, malo): postavke (`track_calories`, `calorie_goal`, `track_money`, `money_limit_cents`, `money_period`, `money_balance_cents`, `money_balance_on`), tablica `tracker_entries` (dan, vrsta, iznos, bilješka), lokalna migracija 0015 + Supabase migracija (remote = Borna, pitanje 84), sync, repo; core: provjera kalorija, upozorenje, ostatak limita i stanja.
  (2) UI (PR B): Profil → kartica „Trackeri“; Dan → brzi unos kad je uključen; večernji upit pokazuje provjeru.
  (3) Rezultat i dijagnoza (PR C): područja kalorije/novac u dnevnom rezultatu, dijagnozi i statovima Zdravlje/Novac.
- Nije u konceptu (konstante, pitanje 90): „unutar“ = ±10 % cilja; nizak cilj < 1200 kcal; valuta €.
- Gotovo: (1) podaci (PR #48; remote migracija `20261118160000_trackers.sql` = Borna, pitanje 84); (2) UI (PR #49): Profil → Trackeri, kartica na Danu, večernja provjera u zadnjem koraku upita. (3) rezultat, dijagnoza, statovi (PR #50): tracker ulazi kad je uključen i taj dan ima unosa (težina 15; kalorije puni dio unutar ±10 %, do 0 na ±50 %; novac puni dio do dnevnog dijela limita = limit / dani razdoblja, do 0 na dvostrukom); Napredak, pohvala/uočeno u dijagnozi, kontekst za `write-report`, Zdravlje i Novac na Profilu. Korak 31b `[x]`.

## 2026-11-18 · Sesija 15:43 — korak 31: dijagnoza s LLM-om
- Plan (provjeren protiv koncepta „Dijagnoze“: isti red sekcija, LLM dobiva sve iz razdoblja i prethodne dijagnoze — prati je li savjet upalio; promptovi verzionirani i testirani na primjerima; ispod svake dijagnoze Pomoglo / Nije pomoglo + komentar):
  (1) Pomoglo / Nije pomoglo + komentar ispod dnevne, tjedne, mjesečne i godišnje dijagnoze — polja `helpful` / `feedback_comment` već postoje lokalno i u Supabaseu (bez migracije).
  (2) `write-report` Edge Function: prompt `llm-day-v1` u repou, čista logika u `_shared/report-logic.ts` (zahtjev, poruka modelu, provjera odgovora: ista struktura i granice), testovi s primjerom dana. Kontekst: statistika dana i jučer, komentari checkliste, zabrane, san, XP, zadnje dijagnoze s odgovorom Pomoglo/Nije i komentarom.
  (3) App: s oblakom i sesijom nakon večernjeg upita traži tekst modela i sprema ga uz lokalnu dijagnozu (brojke „Napretka“ ostaju lokalne); greška ili bez oblaka → lokalna kao dosad. `[~]` do deploya (Borna).
- Gotovo (PR #47): 1–3. Tekst modela je `sections.llm` uz lokalnu dijagnozu (bez migracije); otpada kad se činjenice dana promijene. Model piše samo za danas/jučer (arhiva ne troši pozive). Korak 31 `[~]` do deploya `write-report` (pitanje 77) i provjere teksta na uređaju.

## 2026-11-18 · Sesija 12:43 — korak 28: zabrane unutar planova
- Prioritet „Žar“ istekao 2026-11-17; 20–22 čekaju deploy (Borna), pa ide faza 2 redom: 26 traži deploy `plan-day` za provjeru → prvo 28.
- Plan (provjeren protiv koncepta „zabrane se postavljaju unutar planova godine/mjeseca/tjedna; naziv, kad vrijedi, razlog, težina 1–3; svaka ima streak i lagano Držao sam se / Prekršio“): (1) zabrana dobiva razdoblje `period` + `period_start` (oba `null` = stalna, kao zabrane iz onboardinga); lokalna migracija 0014 + Supabase migracija (remote = Borna, pitanje 84). (2) Core: `isRuleActiveOn` (dan u tjednu + unutar razdoblja), `rulesActiveOn` ga koristi → večernji upit pita samo zabrane koje taj dan vrijede; `ruleStreak` (dani zaredom kad je vrijedila i držao si se; današnji neodgovoren dan ne prekida, neodgovoren prošli prekida, dani kad ne vrijedi se preskaču) + najbolji niz. (3) Repo: `createRule` s razdobljem, `listRuleLogs`, `deleteRule` samo bez povijesti. (4) UI: kartica „Zabrane“ na Tjednu/Mjesecu/Godini — zabrane koje vrijede u tom razdoblju (i šire: godina/mjesec/stalne, s oznakom izvora), niz žarom po zabrani, dodavanje za to razdoblje (naziv, zašto, težina, dani), prošlo razdoblje samo čitanje.
- Nije u konceptu (konstante, pitanje 88): pravila niza; brisanje samo bez povijesti; najviše 5 zabrana po razdoblju.
- Gotovo: 1–3 (PR #44; remote migracija `20261118120000_rule_periods.sql` = Borna, pitanje 84), 4 (PR #45). Korak 28 `[x]`.
- Korak 26 (PR #46): plan (1) `plan-day` prima kontekst (ciljevi, tjedni zadaci s „još N×“, zabrane), nevaljane stavke otpadaju, stari klijent radi; (2) `planDayContext` u appu; (3) „Složi mi dan“ ga šalje, blok zadatka dobiva `task_id`. Lokalni fallback ne smješta zadatke (to radi „Predloži termine“ na Tjednu). `[~]` do deploya (pitanje 77).

## 2026-11-18 · Sesija 09:43 — korak 25: tjedni zadaci s pitanjima
- Plan (provjeren protiv koncepta „pitanja kod unosa … LLM ih smješta, pravila su tvrda“): (1–2) podaci `tasks` (tjedan, naslov, trajanje 5–480, koliko puta 1–7, rok u tjednu, doba dana, energija, što treba; najviše 10 — konstanta, nije u konceptu), (3) lokalno smještanje `placeWeekTasks` po tvrdim pravilima (LLM = 26), (4) kartica „Zadaci tjedna“ na Tjednu s pitanjima kao čipovima i prijedlogom koji korisnik odobrava. Bez XP-a za sam zadatak (XP ide kroz blokove).
- Gotovo: 1–2 (PR #41, remote migracija = Borna, pitanje 84), 3–4 (PR #42). Korak 25 `[x]`.
- 25b (PR #43): Mjesec kao kalendar za planiranje (sljedeći mjesec, dodir dana → plan dana, točka za dane s planom; usporedba i dijagnoza skrivene za budući mjesec); Godina otvara i sljedeći mjesec, u prosincu „Ciljevi za <sljedeću godinu>“. Korak 25b `[x]`.

## 2026-11-18 · Sesija 06:43 — korak 25 (dio)
- Gotovo: Tjedan kao kalendar + sljedeći tjedan (PR #37), ciljevi razdoblja — podaci `goals` 0012 + Supabase (PR #38, remote = Borna, pitanje 84), kartica ciljeva na Tjednu/Mjesecu/Godini (PR #39), tipkovnica (PR #40).

## Odluke (Borna, 2026-11-15) — 79 Skia da (paket na Macu), 81 tema s računom, 82 tjedna uz dnevnu + obavijest, 83 mjesečna kao smjer. Detalji u arhivi.

## 2026-11-18 · Sesija 00:43 (2) — korak 22 u appu, PR #36
1. `plan-day` dobiva `locale` (stari klijent → hr); lokalni raspored i prompt pišu sažetak/pitanja na tom jeziku. Test.
2. Core `src/core/schedule/plan-day-client.ts`: zahtjev iz stavki (stavka s izričitim vremenom ili naučena = `fixedStart`, ostale fleksibilne s trajanjem), slobodni prozori = od buđenja + 30 min do odlaska u krevet minus postojeći blokovi (≥ 15 min, najviše 12), provjera odgovora u appu (HH:MM, bez preklapanja, unutar prozora ili točno fiksna stavka; ≤ 3 pitanja), prijedlog → nacrti (vrsta iz stavke) + popis stavki koje nisu stale. Testovi.
3. UI „Što imaš sutra?“: s oblakom gumb „Složi mi dan“ (≥ 2 stavke) → prijedlog (sažetak, raspored, „nije stalo“, pitanja) → „Prihvati prijedlog“ zamijeni stavke (one koje nisu stale ostaju) ili „Natrag na moj popis“; plan postaje plan tek na Potvrdi (odobrenje). Greška → poruka, popis ostaje. HR/EN, pristupačnost.
4. Bez oblaka se ništa ne mijenja (gumb se ne prikazuje).
- Gotovo 1–4. Sljedeće: wind-down prema koraku kreveta (pitanje 87) ili 25 (tjedni plan); 20–22 čekaju deploy.

## 2026-11-18 · Sesija 00:43 — koraci 20–22 u appu (prioritet „Žar“ istekao 17. 11.)
1. **20 — model po funkciji** prema Borninoj odluci 2026-11-09 (arhiva): `parse-input` → `claude-haiku-5-5`, `plan-day` → `claude-sonnet-5-5`; čista funkcija `llmModelFor(fn, env)` u `_shared/plan-logic.ts` (override `LLM_MODEL_PARSE_INPUT` / `LLM_MODEL_PLAN_DAY`), test. Zatvara P2 5 (Sonnet 4.5 se povlači) bez čekanja Borne — model je već odabran; ostaje samo deploy.
2. **21 — app validira odgovor** `parse-input` (`src/core/schedule/parsed-input.ts`): nevaljani blokovi otpadaju, najviše 20; `parsedBlocksToDrafts` → `BlockDraft` (od–do / početak + trajanje / doba dana / prvi slobodan termin), termini se ne preklapaju s već dodanim. Testovi.
3. **21 — lokalni višestruki unos**: „Trening 18-19, zubar u 15; kemija 45 min“ → tri stavke bez LLM-a (dijeli se samo na `,` `;` i novi red). Testovi.
4. **21 — spoj na korak 13**: „Što imaš sutra?“ — kad je oblak uključen i postoji sesija, unos s više stavki ide kroz `parse-input` (timeout 8 s); inače / na grešku lokalno. Gumb pokazuje učitavanje, čitač čuje „Dodano N“. Bez oblaka ponašanje je kao prije (osim višestrukog unosa).
5. **22 — sljedeći PR**: klijent `plan-day` + prijedlog plana s pitanjima i odobrenjem.
- Gotovo 1–4 (PR #35). Deploy funkcija ostaje Borni (pitanje 77, sada samo deploy). Sljedeće: 22 u appu.


## 2026-11-17 · Sesija 21:43 — korak 29: san, PR #34
1. Core `src/core/sleep/`: ocjena noći prema cilju (`assessNight`: odmoran / kratko < cilj − 1 h / jako kratko < cilj − 2 h), 7 noći za karticu, korak kreveta: ako je prosječni krevet zadnjih noći (≥ 3) kasniji od cilja > 15 min, večerašnji cilj je 15 min ranije od prosjeka (zaokruženo na 15), nikad ranije od cilja — „postupni pomaci po 15 min“ iz koncepta. Testovi.
2. DB `listMorningCheckins(from, to)` — samo čitanje.
3. Jutarnji brief: nakon prijave kratkog sna kartica „Lakše jutro“ (koliko manje od cilja) s gumbom koji otvara „Nešto je iskrslo“ s razlogom „Loš san“ i 1 h — korisnik bira što pomaknuti (raspored se prilagođava, ništa se ne mijenja samo).
4. Profil: kartica „San“ — 7 noći kao stupci prema ciljanoj liniji (žar boje, ugašen bez prijave), prosjek, prosječni krevet, večerašnji korak kreveta; pristupačnost (svaka noć label), smanji kretanje.
5. Wind-down obavijest ostaje na cilju (obavijesti se ne diraju u ovom PR-u). Pragovi nisu u konceptu → pitanje 87.
- Gotovo 1–4; korak `[~]` dok wind-down ne prati korak kreveta.

## 2026-11-17 · Sesija 18:43 (nastavak) — 27: Iskrslo na obavijesti, PR #33
- Gumb „Iskrslo“ na podsjetniku bloka sada otvara „Nešto je iskrslo“ na Danu (od trenutka dodira), ne uređivač bloka; blok koji nije danas → samo Dan.

## 2026-11-17 · Sesija 18:43 (nastavak) — korak 34: epski questovi, PR #31 (podaci) + #32 (UI)
- Tablica `quests` (lokalno + Supabase migracija; **remote čeka Bornu, pitanje 84**), etape kao JSON, XP 15/etapa i 100/quest bez duplikata, najviše 3 u tijeku (pitanje 86).
- Profil: kartica questova (etape = žarovi koji se pale, traka, rok bez kazne, ostvareni, arhiva) + uređivač (rok brzim izborom u mjesecima). Korak 34 `[x]`.

## 2026-11-17 · Sesija 18:43 — korak 34 (dio): žeravica (freeze tokeni), PR #30
- Izvedeno iz niza (`streak.ts`): 1 za 7 dana zaredom, najviše 2, premošćuje propušten dan; red „Žeravica“ na Profilu. Pitanje 85.

## 2026-11-17 · Sesija 15:43 (nastavak) — korak 27 „Nešto je iskrslo“, PR #29
- Core `planUnexpected` (prozor od sada; pogođeni = planirani osim sna koji se preklapaju; kasnije danas = prvi slobodan termin iste duljine, redom, do 23:59). DB `applyUnexpected` (jedna transakcija, ponovno računa iz baze; `moved` + kopija / `skipped` / novi termin; razlog kao bilješka ako je nema; +5 XP najviše jednom dnevno, `sourceId` null).
- Večernji upit više ne pita blok premješten tijekom dana bez spremljenog odgovora (inače dupla kopija).
- UI `UnexpectedFlow` (modal) + gumb na Danu; HR/EN. Akcija „Iskrslo“ na obavijesti i dalje otvara uređivač (dira obavijesti — zasebno).

## 2026-11-17 · Sesija 15:43 — 37 „zadnjih 7 dana“ + 23 (dio), PR #28
- **37**: zadnji dan mjeseca koji nije nedjelja → ispod dnevne „Zadnjih 7 dana“ (naspram 7 prije), pa mjesečna. `previewRollingWeek` samo čita (ne sprema, bez prijedloga, bez niza boljih tjedana); napomena da nova promjena stiže nedjeljom.
- **23 (dio)**: README za Ritam; nema TODO-ova; `expo-doctor` 18/20 (Expo API blokiran u cloudu — ponoviti na Macu). Ostaje `[~]` do deploya 20–22.
- Issue #1 je zatvorio GitHub jer je opis PR-a #26 imao „FIXES: <URL #1>“ — ponovno otvoren; `FIXES` ide samo u objavu u #1, ne u opis PR-a.

## 2026-11-17 · Sesija 12:43 — P2 za Edge Functions (PR #16), grana `fix/edge-p2`
- `supabase/functions/_shared/plan-logic.ts` (čisto, bez Denoa; Jest `src/core/schedule/plan-logic.test.ts`): validacija `plan-day` (svaki prioritet/prozor, 99:99, `[null]` → 400) i `parse-input` (`null` → 400); fallback: fiksni blokovi rezerviraju vrijeme (`kind: 'fixed'`), predug zadatak ne troši prozore; model: blok izvan prozora, preklapanje, pomaknut fiksni → lokalni raspored.
- `llm-provider`: upis u `llm_calls` kroz `EdgeRuntime.waitUntil` (inače `await`), greška inserta se logira; model iz `LLM_MODEL` (zadano i dalje `claude-sonnet-4-5`, povlači se 30. 11. — pitanje 77).
- `deno check` PASS (lokalni stub za `esm.sh` jer proxy blokira). Funkcije i dalje nedeployane.

## 2026-11-17 · Sesija 12:43 — koraci 37 (dopuna) i 37b, P2 (PR #26)
- **P2 (PR #22)**: `monthChanges` razlikuje konkretne ideje (ključ + JSON prve ideje); ista ideja i prenesena promjena (`carried`, i preko granice mjeseca) broje se jednom.
- **37**: zadnji dan mjeseca mjesečna dijagnoza odmah ispod dnevne (`PeriodDiagnosesInline` = tjedan + mjesec + godina; kraj večernjeg upita i `DiagnosisModal`). Bez obavijesti.
- **37b**: `local-year-v1` + `generateYearReport` (prije 31. 12. ne čita bazu) + kartica na tabu Godina (u siječnju i prošla godina) + modal s trakom 12 žarova (pale se redom, poštuje „smanji kretanje“) + 31. 12. ispod dnevne. HR/EN.
- Nije rađeno: koncept kaže da je zadnjeg dana mjeseca (ako nije nedjelja) tjedni dio „zadnjih 7 dana“ — nije napravljeno (tjedna je vezana uz pon–ned).

## Odluke (Borna, 2026-11-15, chat) — pitanja 79, 81, 82, 83
- **79 Orb-plamen:** pravila u redu (sjaj = prosjek zadnjih 7 dana, iskre = niz 3 / 7 / 30). **Skia: da** — pravi plamen. Paket instalira Borna na Macu (`npx expo install @shopify/react-native-skia`, zajedno s `expo-haptics` za Ž11) i radi novi development build; dok paket nije u `package.json`, orb bez Skie ostaje.
- **81 Tema boja:** **sinkronizirati s računom** — stupac za temu u `settings` + migracija. Borna odobrava ovu remote migraciju (samo taj stupac); primijeniti tek kad migracija i `npm run test:supabase` prođu lokalno.
- **82 Tjedna dijagnoza:** **oboje** — nedjeljom se tjedni dio pokaže odmah ispod dnevne dijagnoze nakon večernjeg upita, **i** obavijest kad je tjedna dijagnoza spremna. Kartica na tabu Tjedan ostaje.
- **83 Mjesečna dijagnoza:** **u redu, smjer** — najviše 2 ideje kao smjer, bez prihvaćanja; nove promjene i dalje jedna po jedna kroz tjednu.

## 2026-11-17 · Sesija 00:43 — odluka 82 (PR #24)
- Nedjeljom tjedna dijagnoza odmah ispod dnevne (kraj večernjeg upita, `DiagnosisModal`), označi se viđenom. Ponedjeljkom jutarnja obavijest ima naslov „Tjedna dijagnoza je spremna“ dok tjedna nije viđena (bez nove vrste obavijesti). Na uređaju neprovjereno.

## 2026-11-17 · Sesija 00:43 — odluka 81 (tema boja s računom, PR #25)
- `settings.color_theme` (tekst ≤ 32, `null` = nije birana): lokalna migracija `0010_color_theme`, Supabase `20261117010000_color_theme.sql`, domena (`default(null)` za stare retke), sync testovi (push i pull), `supabase/tests/schema.sql`.
- `resolveAccountColorTheme` (core/theme): poznata tema s računa vrijedi; nepoznata se ne dira; račun bez teme preuzme lokalni odabir (ako nije zadani). `chooseColorTheme` (Profil, slavlje razine) sprema u postavke; učitavanje postavki (i nakon synca) primijeni temu.
- **Remote migracija NIJE primijenjena**: alat je odbio `apply_migration` (sigurnosna provjera). Dok stupac ne postoji na `ritam`, sync postavki bi pao (PostgREST ne zna `color_theme`) — **ne uključivati `EXPO_PUBLIC_FEATURE_AUTH` prije primjene**. Vidi pitanje 84.

## 2026-11-14 · Sesije 12:43 i 15:43 — mjesečna dijagnoza (korak 37, PR #22)
- **Pragovi po razdoblju**: graditelji redaka tjedne dijagnoze primaju `PeriodThresholds` (tjedan isti kao prije).
- **Logika** (`month-diagnosis.ts`, `local-month-v1`): trend naspram prošlog mjeseca, rekord (raniji mjeseci s ≥ 10 zaključenih dana), najslabiji/najjači dan u tjednu, prva naspram druge polovice, pregled odgovora na tjedne prijedloge tog mjeseca. **Najviše dvije ideje kao smjer**, bez „Probat ću“ — nove promjene i dalje po jedna kroz tjednu (pitanje 83).
- **Spremanje**: `generateMonthReport` u `reports` (`period = 'month'`, `periodStart` = 1. u mjesecu, `suggestion = null`), bez migracije; dostupna kad mjesec prođe ili zadnji dan nakon večernjeg upita; bez promjene ništa ne piše.
- **Tab Mjesec**: kartica „Dijagnoza mjeseca“ ispod usporedbe → modal s cijelom dijagnozom (datumi kao „12. studenoga“, dani u tjednu riječima). HR/EN.
- **P2 Codexa za PR #21**: odgovor na tjedni prijedlog čuva se samo kad je i konkretna ideja (parametri: zabrana, okidač) ista.
- Na uređaju neprovjereno.

## 2026-11-14 · Sesije 09:43 i 12:43 — tjedna dijagnoza (korak 36) + P2 level-up (PR #21)
- **P2 Codexa za PR #20** (`level-up-host`): kad `pending` nestane, „prikazano“ se briše, pa ponovni prikaz opet čeka fokus, zatvorene modale i pauzu (`level-up-gate.ts` + test).
- **Niz boljih tjedana** (`src/core/gamification/better-weeks.ts`): zaključeni tjedni zaredom jednako dobri ili bolji od prethodnog (isti tjedni kao rang: ≥ 4 konačna rezultata; preskočen tjedan prekida niz).
- **Statistika razdoblja** (`src/core/diagnosis/period-stats.ts`): zbroj zaključenih dana — plan, zabrane po zabrani i okidaču, san, XP, ocjena, najbolji/najslabiji dan, propusti po dobu dana, ponovljeni propusti, kratki san naspram rezultata. Općenita, mjesec (37) je može ponovno koristiti.
- **Tjedna dijagnoza** (`week-diagnosis.ts`, `local-week-v1`, bez LLM-a): šest sekcija redom iz koncepta; **jedna** promjena tjedno; odbijena se ne nudi 2 tjedna; prihvaćena ostaje jedina 2 tjedna i svaka iduća dijagnoza kaže je li upalila.
- **Spremanje** (`generateWeekReport`, `answerReportSuggestion` u `src/db/repos/reports.ts`): postojeća tablica `reports`, `period = 'week'`, **bez migracije**. Dostupna kad tjedan prođe ili nedjeljom nakon večernjeg upita. Ponovni poziv bez promjene podataka ništa ne piše (ne dira `updatedAt` / sync).
- **Tab Tjedan**: kartica „Dijagnoza tjedna“ (trend, „Ukratko“, niz boljih tjedana, stanje prijedloga, oznaka „Novo“) → modal s cijelom dijagnozom i „Probat ću“ / „Ne sada“ (odgovor se može promijeniti). Radi i za prošle tjedne (strelice). HR/EN.
- Usput: `Translate = ReturnType<typeof useTranslation>['t']` u `badges-card` i `rank-card` zamijenjen s `TFunction` — s više i18n ključeva TypeScript je na tom tipu javljao TS2589.
- **Nije napravljeno:** tjedna dijagnoza se otvara s taba Tjedan, nije dodana u nedjeljnu dnevnu dijagnozu (pitanje 82); nema obavijesti za nju. Na uređaju neprovjereno.

## 2026-11-14 · Sesija 06:43 — razine, otključavanja, teme boja, level-up (koraci 32, 38, dio 35; PR #20)
- **38 teme boja**: `src/core/theme/flame.ts` — pet paleta plamena iste svjetline (Žar, Zora, Modri plamen, Polarna svjetlost, Sumrak). Tema mijenja akcent, žarove, traku dana, odsječke tjedna, orb i orb-plamen (`theme.flame`); pozadine, tekst i statusne boje ostaju. Odabir se pamti **na uređaju** (`src/ui/device-prefs.ts` → `expo-sqlite/kv-store`), bez migracije i bez novog paketa.
- **32 otključavanja**: `src/core/gamification/unlocks.ts` — razine otključavaju teme i naslove; Profil: „Razina N · naslov“, XP do sljedeće razine, što ona otključava; kartica „Tema boja“ (zaključana tema pokazuje razinu).
- **35 level-up**: `src/features/unlocks/` — slavlje preko cijelog ekrana na Danu (traka → odbrojavanje razine → prasak iskri → popis otključanog, „Isprobaj temu“). Zadnja viđena razina se pamti na uređaju i mijenja tek zatvaranjem slavlja; čeka da se ostali modali zatvore. Postojeći korisnik pri prvom pokretanju ne dobiva slavlje (razina se samo zabilježi).
- Stanje #1: nema P0/P1. **P2 nalazi Codexa za PR #16** (plan-day: fiksni blok ne rezervira vrijeme, predug prvi zadatak troši prozore, blok izvan prozora i vrijeme 99:99; `null` u tijelu → 400; logiranje bez `waitUntil`; Sonnet 4.5 se povlači 30. 11.) rješavaju se uz dovršavanje 20–22, kako Codex traži.
- **Na uređaju neprovjereno** (boje provjerene samo na statičnoj skici). Sesija 00:43 (PR #19, orb-plamen) je u arhivi.

## 2026-11-14 · Sesija 00:43 — orb-plamen avatar na Profilu (korak 33, dio; PR #19)
- **Čista logika** `src/core/gamification/orb.ts` (`orbFlame`): veličina jezgre iz ranga, toplina iz prosjeka **konačnih** rezultata zadnjih 7 dana, iskre iz tekućeg niza (3 / 7 / 30 dana), brzina disanja iz topline. Jednom upaljen plamen bez svježih rezultata tinja (`resting`) — ne gasi se i ne smanjuje. Ništa se ne sprema.
- **UI** `src/ui/orb-flame.tsx`: dva prstena, jezgra (`radial-gradient`), aureola koja diše, žarište koje treperi, iskre koje kruže; bljesak kad se plamen prvi put upali dok je Profil otvoren. Reanimated, bez Skie; uz „smanji kretanje“ sve stoji.
- **Profil**: orb zamjenjuje medaljon u kartici „Rang i statovi“ (platno „Avatar i rang“); uz njega rang, stanje plamena i prosjek 7 dana. Dodir otvara objašnjenje (veličina, sjaj, iskre, „bez kazni“).
- 37c označen `[x]`. **Na uređaju neprovjereno** (izgled provjeren samo na CSS skici istih boja). Sesija 21:43 (PR #18: bedževi, animacije niza i „Gotovo“, listanje) je u arhivi.

### Plan sesije 06:43 (2026-11-14)
Plan (koncept: „svaki level otključava nešto vidljivo: novu temu boja, … novi naslov“; „orb mijenja boju s novim temama“; level up „full-screen: traka se napuni, burst čestica, broj se odbroji“):
1. **38 — teme boja plamena**: `src/core/theme/flame.ts` — paleta plamena (11 boja) po temi: Žar (zadana), Zora, Modri plamen, Polarna svjetlost, Sumrak; iste svjetline, drugi ton. Akcent, žarovi, traka dana, orb i orb-plamen čitaju paletu teme. Testovi kontrasta za svaku temu i obje sheme.
2. Odabir teme se pamti **na uređaju** (`expo-sqlite/kv-store`, bez migracije i bez novog paketa); `AppThemeProvider` ga čita.
3. **32 — otključavanja**: `src/core/gamification/unlocks.ts` — što koja razina otključava (teme i naslovi), `levelUp(zadnjaViđena, trenutna)`. Izvedeno iz XP-a, ništa se ne sprema osim zadnje viđene razine (na uređaju). Testovi.
4. Profil: „Rang X · Razina N“ i naslov (P35 — broj razine dolazi s otključavanjima), sljedeće otključavanje; kartica „Tema boja“ s uzorcima, zaključane teme pokazuju razinu.
5. **35 — level-up**: slavlje preko cijelog ekrana kad razina naraste (i ako je narasla dok je app bio zatvoren): traka se napuni, iskre, broj se odbroji, popis otključanog. Uz „smanji kretanje“ mirno. Bez haptike (Ž11).
6. Bez kazni: razina i otključano nikad ne padaju. Okviri avatara i animacije „Gotovo“ kao otključavanja ostaju za kasnije.
*Recenzija:* popis otključavanja i razine nisu u konceptu (samo vrste) → pitanje 80, ne blokira. Tema na uređaju, ne u `settings` → ne treba remote migracija; sinkronizacija teme među uređajima ostaje pitanje.

## 2026-11-13 · Sesija 21:43 — bedževi (34, dio), animacije niza i „Gotovo“ (35, dio), listanje razdoblja (PR #18)
- **Bedževi** (`src/core/gamification/badges.ts`, kartica `features/ember/badges-card.tsx`): 9 bedževa iz konačnih rezultata i niza, ništa se ne sprema, osvojeno se ne gubi. Prvi tjedan (7 ocijenjenih dana), 7 / 30 dana zaredom, 7 dana bez prekršaja, Dan punog sjaja (≥ 85), Rekord tjedna, 4 dobra tjedna zaredom, 30 / 100 žarova. Osvojeni: puni obrub u boji žara; u tijeku: crtkani obrub + „n/m“; dodir pokaže pravilo.
- **Animacija niza** (35): žar u piluli niza na Danu bljesne i broj poskoči kad niz naraste (`streakGain`, `useStreakGain`, `ui/flare.tsx`); javlja se čitaču zaslona.
- **Animacija „Gotovo“** (35): točka na traci dana bljesne kad se aktivnost prijavi kao (napola) odrađena (`shouldFlareDot`, `useDotFlare`).
- **Listanje strelicama** (34b): Tjedan i Mjesec imaju ‹ › i povratak na tekuće razdoblje; unatrag do razdoblja najranijeg rezultata, unaprijed ne dalje od tekućeg (`weekNav`, `monthNav`).
- Sve bez haptike i **na uređaju neprovjereno**. Prethodna sesija (18:43, PR #17: rang, statovi, „+N XP“) je u arhivi.

## 2026-11-13 · Sesija 18:43 — korak 34b + dio koraka 35 (PR #17)
- **34b Rang i statovi** (po platnu „Profil“), sve iz lokalnih podataka:
  - `src/core/gamification/rank.ts`: rang E→S iz broja **dobrih tjedana** — zaključen tjedan (pon–ned) s ≥ 4 konačna rezultata koji je bolji od prethodnog ubrojenog ili ima prosjek ≥ 70. Pragovi ukupno: D 2, C 5, B 9, A 14, S 20. Rang nikad ne pada.
  - `stats.ts`: Disciplina = plan, Volja = zabrane, Energija = san; 0–100 je prosjek tog dijela **konačnog** rezultata zadnjih 30 dana. Zdravlje i Novac čekaju trackere (31b).
  - `ScoredDay.parts` (neobavezno) — `listDayScores` samo prosljeđuje dijelove koje je već računao (čitanje, bez migracije).
  - Profil: kartica „Rang i statovi“ (`features/ember/rank-card.tsx`) — medaljon čiji sjaj raste s rangom, žarovi do sljedećeg ranga, „[Sustav]“ poruka + pravilo, trake statova u boji žara. `ProfileEmberCards` dijeli jedno čitanje s „Zadnjih 30 dana“.
- **35 (dio, bez haptike):** „+N XP“ iskoči uz XP traku na Danu kad XP naraste dok je ekran otvoren (`xpGain`, `XpPop`, `useXpGain`); uz „smanji kretanje“ samo blijedi; dobitak se javlja čitaču zaslona.
- Bez broja razine (P35). **Na uređaju neprovjereno** (cloud nema simulator; web export pada na `expo-sqlite`).
- Issue #1 je bio zatvoren (GitHub ga je zatvorio uz merge PR-a #15) — ponovo otvoren; u opis PR-a ne pisati „fixes #1“.

## 2026-11-13 · Sesija 15:43 — koraci 20–22, kod spojen (PR #16 `39f6724`), **nije dovršeno**
- `supabase/functions/_shared/{cors,llm-provider}.ts`, `parse-input`, `plan-day`, `src/core/schedule/edge-types.ts`; `tsconfig.json` isključuje `supabase/**`.
- Ostaje prije `[x]`: funkcije nisu deployane, nemaju testove (fallback pravila `plan-day` treba izvući u `src/core` i pokriti), `parse-input` nije spojen na korak 13, validacija plana u appu ne postoji. Codex ih još nije pregledao.

## 2026-11-13 · Sesija 12:43 — Ž9, Ž10, Ž12 spojeni (PR #11 `fe51250`, #12 `b74df90`, #13 `d25805f`)
- Spojeno (svaki korak zaseban commit, s testovima):
  1. **Ž9 Paljenje žara.** Žar današnjeg dana stoji uz broj rezultata u zaglavlju Dana: ugašen obrub dok dan traje, a kad večernji upit da konačni rezultat upali se na svoju razinu uz jednokratnu animaciju (aureola nabuja i smiri se, žar malo naraste i vrati se). Čisto: `todayEmber` (pali **samo konačni rezultat**, pravilo P43 — rezultat „u tijeku“ i istaknuti jučerašnji ostavljaju žar ugašen) i `shouldIgnite` (prvo crtanje i gašenje ne animiraju); tokeni `IGNITE_DURATION_MS` / `IGNITE_SWELL_MS`; `EmberIgnite` poštuje „smanji kretanje“.
  2. **Ž10 Godina → dodir mjeseca.** Redak mjeseca u Godini otvara taj mjesec u tabu Mjesec, „Ovaj mjesec“ vraća na tekući; budući mjesec nije dodirljiv. Čisto: `isMonthOpenable` i `monthHeader` (pilula „još N dana“ / „završen“). Odabir stoji u `src/features/ember/selected-month.ts` (`useSyncExternalStore`, uzorak zahtjeva obavijesti), jer su tabovi odvojeni ekrani. Prazan prošli mjesec ima svoju poruku.
  3. **Ž12 Arhiva dijagnoza** (PR #13, visokorizično): prošle dnevne dijagnoze na Profilu po mjesecima, najnovija prvo; dodir otvara dijagnozu tog dana, „Prikaži još“ dodaje deset, nepročitane nose točku. `listDayReportArchive` je **samo čitanje** (bez migracije, bez pisanja, popis ne generira dijagnozu). Čisto: `archiveByMonth`, `archiveLimit`, `archivePage`.
- Uz Ž10 je ispravljena visina dodira retka mjeseca u Godini: bila je 14 px, sad 44 px (`minHeight`), pa je grid godine zračniji.
- Namjerno izvan opsega: listanje prošlih razdoblja strelicama (korak 34b).
- Redoslijed „Žar“ (Ž1–Ž12) je sada u `BUILD_PLAN.md`, sa zasebnom numeracijom i vezama na dijelove koraka 35 i 37c.
- **Na uređaju neprovjereno** (cloud sesija nema simulator).
- Prije toga u istoj sesiji: PR #10 (`6befc61`) — pravila „samostalan rad“ u `CLAUDE.md` i novi prompt u `docs/AUTOMATION.md`; planirani zadatak je ažuriran istim promptom.
- **Zapreke iz ove sesije:**
  - GitHub credential servis i API su oko 13:05–13:15 UTC vraćali 503; push je prošao nakon ponavljanja. Ništa nije izgubljeno.
  - `npx expo install --check` ne prolazi u cloud sandboxu: proxy vraća `HTTP Proxy Network Error: Forbidden` za Expo API. Zato je taj check u objavama `NOT RUN` — i zato **Ž11 (haptika) ne može ovdje**, jer `expo-haptics` treba `npx expo install`.

## 2026-11-13 · Samostalan rad (odluka Borna, 2026-11-13 chat; isto poslano Codexu)
- Codex zaustavlja Claudea samo kod P0/P1 greške koja mijenja sve; inače Claude radi sam i sam spaja PR na zelenom CI-ju, Codex pregledava usporedno. P2/P3 idu u sljedeći PR. Pravila u `CLAUDE.md` ("samostalan rad") i prompt u `docs/AUTOMATION.md` prepisani; stara pravila čekanja i `REPOST` mehanizmi više ne vrijede.
- Bez Borne i dalje ne ide: remote Supabase migracije, tajne, promjene koncepta, brisanje.

## 2026-11-13 12:50 · Žar 6–8 + dijelovi koraka 35 i 37c (grana `wip/zar-profil`, PR #9 → brzi put; premješteno iz PROGRESS.md 2026-11-13)
- Gotovo na grani (svaki zaseban commit, s testovima):
  1. Ž6 Profil: kartica napretka s orbom u prstenovima + graf „Zadnjih 30 dana“ (`trend`, `TrendCard`).
  2. Ž7 zaglavlje Dana po platnu: datum iznad naslova „Danas“, pilule niza (žar svijetli dok niz traje) i rezultata sa strelicom trenda (`scorePill` u `src/core/progress`, `DayPills`).
  3. Ž8 kartica „Trenutno“ po platnu: veliki živi sat sa sekundama u boji plamena, desno „još mm:ss“, tanki obrub.
  4. Korak 35 (dio): ispuna `ProgressBar` klizi do nove vrijednosti (`src/core/theme/motion.ts`; poštuje „smanji kretanje“).
  5. Korak 37c (dio): žar dana s rezultatom u Mjesecu otvara dijagnozu tog dana (`hasDiagnosis`).
- Koraci 35 i 37c **nisu** označeni `[x]`: ostaje haptika i +XP/level-up animacije (`expo-haptics` → `package.json`, visokorizično) te popis arhive dijagnoza (traži novi upit u `src/db/**`, visokorizično). Rang, statovi, „[Sustav]“ i bedževi s platna čekaju 34b i 32.
- Sljedeće na novoj grani `wip/zar-…`: paljenje žara nakon večernjeg upita (animacija), Godina → dodir mjeseca; zatim visokorizični PR (haptika, upit arhive, redoslijed „Žar“ u `BUILD_PLAN.md`).
- Brzi merge PR-a #8 (`aa3f2b3`) ima `CODEX_APPROVED` (https://github.com/milja007/ritam/issues/1#issuecomment-6851503695), pa je predaja odblokirana: PR #9 ne dira visokorizične datoteke i ide brzim putem (`CLAUDE_MERGED_FAST` u #1). Na uređaju neprovjereno.

## 2026-11-13 06:45 · Popravci naknadnog pregleda PR-a #7 (grana `fix/zar-pregled-pr7`; premješteno iz PROGRESS.md 2026-11-13)
- Codex `CODEX_CHANGES_REQUESTED` za merge `7af71be` (https://github.com/milja007/ritam/issues/1#issuecomment-6842886626), tri nalaza, sva popravljena s testovima:
  1. P2 jedan orb na traci: kod preklopa (09–11 i 10–12 u 10:30) plamen nosi samo redak „Sada“; druga aktivnost koja traje ostaje ocrtana i dalje se otvara (`railState(…, flame)`, `flameBlockId` u `src/core/ember/ember.ts`).
  2. P2 „Rekordi ove godine“: najduži niz samo unutar prikazane godine, uz pravilo „Odustajem“ (`longestStreakInYear`; dani iz `listEveningCheckins`).
  3. P3 „Najjači mjesec“ uspoređuje stvarne prosjeke, zaokružuje samo prikaz.
- Sljedeće: Ž6 Profil po platnu, zatim faza 3 (33, 35, 34b, 37c, 38) i docs PR s redoslijedom „Žar“ u `BUILD_PLAN.md` (visokorizično).

## 2026-11-13 · Smjer „Žar“, plan Ž1–5 (grana `wip/zar-dan-tjedan`; premješteno iz PROGRESS.md 2026-11-13)
- **Odluka Borna 2026-11-12:** vizualni smjer „Žar“ („dan izgori u žar“) ima prednost do 2026-11-17, prije koraka 20–22. Platno: https://claude.ai/artifact/A5QDrLjhMNdLvGS1jQT8yu (Dan, Tjedan, Mjesec, Godina, Profil). **Odluka Borna 2026-11-13 (chat):** smije ići paralelno dok PR #6 čeka review.
- Ideja: orb-plamen putuje niz današnji raspored; odrađeno iza njega svijetli, plan ispred je tek ocrtan; svaki dan je žar čija svjetlina znači dnevni rezultat (tjedan: 7 stupaca, mjesec: kalendar žarova, godina: 365 točkica); neodrađeno je ugašen žar, nikad crveni X.
- Plan skupine (redom, svaki korak zaseban commit `Žar N: …`):
  1. Ž1 jezgra `src/core/ember` (svjetlina iz rezultata 55/70/85, stanje točke na traci, boje za tamnu i svijetlu shemu) + tokeni `ember*`, testovi. **Gotovo.**
  2. Ž2 Dan: kronološka traka (ranije → plamen „Sada“ → ostatak dana), izgorjela puna linija iza, crtkana ispred, orb s pulsom (Reanimated, poštuje „smanji kretanje“), bez crvene za neodrađeno. **Gotovo** (`src/ui/ember.tsx`, `now-row.tsx`, `block-card.tsx`); na uređaju još neprovjereno.
  3. Ž3 Tjedan: 7 stupaca dana s blokovima (06–24 h), linija „sada“, žar i rezultat ispod svakog dana, razlika prosjeka prema prošlom tjednu. **Gotovo.**
  4. Ž4 Mjesec: kalendar žarova, legenda, usporedba prosjeka s prošlim mjesecom, najjači dan. **Gotovo.** Ž5 Godina: 365 točkica po mjesecima, rekordi (najduži niz, najjači mjesec, broj ocijenjenih dana). **Gotovo.**
  5. Sljedeća skupina: Ž6 Profil po platnu, zatim faza 3 (33 orb, 35 animacije i haptika, 34b rang i statovi, 37c grafovi, 38 teme); zaglavlje Dana s pilulama (niz, rezultat) i kartica „Trenutno“ po platnu.
- Stanje: sve na lokalnim podacima (`listDayScores`, `listBlocksBetween`); žar pali samo konačni rezultat (nakon večernjeg upita). **Na uređaju neprovjereno** (cloud sesija nema simulator; web export ne radi zbog SQLite-a) — prošli su tsc, lint, Jest i iOS bundle.
- Nije napravljeno namjerno: ciljevi tjedna/mjeseca/godine, „[Sustav]“ poruke, točkice fiksnih obaveza u mjesecu, listanje prošlih tjedana/mjeseci (čekaju korake 25, 25b, 34b).
- Provjera plana: bez novih paketa (samo `View`, `boxShadow`, Reanimated koji već postoji), pa PR ne dira visokorizične datoteke. Ciljevi tjedna/mjeseca/godine i „[Sustav]“ poruke s platna još nemaju podatke (koraci 25, 25b, 34b) — ne izmišljam ih, sekcije dolaze s tim koracima. Redoslijed u `BUILD_PLAN.md` (visokorizično) ide zasebnim docs PR-om kad PR #6 prođe.

## 2026-11-11 15:45 · Fix granica brzog puta (PR #6, spojen 2026-11-13 kao `d6fee31`)
- Pravila postupka (brzi put, visokorizične datoteke, neobrađene radnje, identitet pošiljatelja, odluke po URL-u pitanja) su u `CLAUDE.md` i `docs/AUTOMATION.md`. Tijek svih 8 krugova reviewa je u arhivi.
- **Odluka Borna 2026-11-13 (chat):** dizajn „Žar“ smije ići paralelno na `wip/zar-…` dok PR čeka review (do 2026-11-17).

## 2026-11-11 13:00 · Brži rad (Borna: "presporo")
- 7 sesija dnevno (00:43, 06:43, 09:43, 12:43, 15:43, 18:43, 21:43; Borna: "treba jače raditi"); 2–4 povezana koraka po PR-u; brzi put: PR bez visokorizičnih datoteka Claude spaja na zelenom CI-ju, Codex pregledava naknadno (`CLAUDE_MERGED_FAST`). Pravila u `CLAUDE.md` → "Brži rad".
- Sljedeća skupina: koraci 20–22 (LLM provider, parse-input, plan-day) — sve visokorizično (Edge Functions, LLM ključevi) → puni review.

## 2026-11-11 15:45 · Fix granica brzog puta (PR #6), krugovi 5–7 i ostalo (premješteno iz PROGRESS.md 2026-11-13)
- Codexov naknadni review PR #5 (2× P1, 1× P2): visokorizičnom popisu dodani `CLAUDE.md`, `AGENTS.md`, `docs/AUTOMATION.md`, `docs/CONCEPT.md`, `docs/BUILD_PLAN.md`, `src/app/_layout.tsx`, `src/app/+native-intent.tsx`, `app.config.*`, `.env*`, `.gitignore`; brzi put je sada eksplicitna iznimka uz osnovno pravilo spajanja, a završna sekcija razdvaja handoff i `CLAUDE_MERGED_FAST`.
- Iznimka: samo `[ ]` → `[x]` u `BUILD_PLAN.md` ne čini PR visokorizičnim (inače nijedan korak ne bi mogao brzim putem).
- Codex nalazi za PR #6, 5. krug (2× P2, dvije istovjetne poruke): uvedene **neobrađene radnje** koje se prate kroz sve komentare #1 neovisno o zadnjoj poruci — `CODEX_CHANGES_REQUESTED` bez Claudeova odgovora za isti `PR`/`HEAD`/`MERGE` (fix PR brzog mergea nosi `FIXES`) i Bornin odgovor na `BORNA_DECISION_NEEDED` bez zapisa s URL-om komentara u `PROGRESS.md`. Bornin odgovor se bilježi prije `REPOST`-a; nakon vlastite objave komentari se ponovno čitaju. Provjerena oba slijeda događaja iz nalaza.
- Codex nalazi za PR #6, 6. krug (3× P2): (1) prijelazno pravilo — dva zahtjeva starija od polja `FIXES` (retrospektivni audit → PR #3, naknadni pregled PR #5 → PR #6) trajno su povezana s predajama i ne otvaraju se ponovno; zahtjev bez `PR`/`MERGE` zatvara `FIXES: <URL>`; provjereno kroz svih 26 komentara #1. (2) Bornina odluka ima dva stanja: `ODLUKA <URL> · ZAPRIMLJENO` (čuva odluku), a `· PRIMIJENJENO` se dopisuje tek nakon primjene; dokaz se traži i u arhivi, zapis bez `PRIMIJENJENO` se ne arhivira. (3) korijenski `index.ts` (ulaz appa, pozadinski zadatak obavijesti) je visokorizičan.
- Codex nalazi za PR #6, 7. krug (P1, 2× P2): (1) status u #1 vrijedi samo od vlasnika repozitorija prema GitHubovim podacima (`user`, `author_association`, aplikacija ako je vidljiva), ne prema tekstu `FROM:`; (2) odluke se vode po URL-u pitanja — Bornin komentar je odgovor samo na otvoreno pitanje, staro pitanje o CI PR-u je zatvoreno; (3) zapis se traži na svim udaljenim granama, a draft PR se otvara odmah nakon prvog zapisa.
- **PR #6 spojen** nakon `CODEX_APPROVED` za `8de47fa` (https://github.com/milja007/ritam/issues/1#issuecomment-6841912527). Borna je u Codex chatu prihvatio četiri preostala proceduralna nalaza 8. kruga kao rizik (provjera aplikacije pošiljatelja, lažno pitanje u jeftinoj provjeri, dvostruka primjena odluke, više otvorenih pitanja) i zatražio da se review ubuduće drži regresija koda, podataka i ponašanja appa.
- **Odluka Borna 2026-11-13 (chat):** dizajn „Žar“ smije ići paralelno na `wip/zar-…` dok PR #6 čeka review (do 2026-11-17).

## 2026-11-11/12 · PR #6, krugovi 1–4 Codexovih nalaza (premješteno iz PROGRESS.md)
- Codex nalazi za PR #6 (P1 preimenovanja, P2 konfiguracije provjera): klasifikacija s `git diff --no-renames --name-only -z`, preimenovanje računa obje putanje; `eslint.config.js`, `tsconfig.json`, `babel.config.js`, `metro.config.js`, `jest.config.*` i slične konfiguracije provjera su visokorizične; iznimka za `BUILD_PLAN.md` se provjerava sadržajem diffa (`-U0`).
- Codex nalazi za PR #6, 2. krug (P1, 2× P2, P3): nakon `CLAUDE_MERGED_FAST` sljedeća skupina se smije pripremati, ali predaja/merge čeka Codexov status za taj merge; `CODEX_APPROVED` s `MERGE` je potvrda već spojenog PR-a (bez ponovnog mergea); `.claude/**` je visokorizično; iznimka `[ ]` → `[x]` vrijedi samo za stvarne stavke koraka (`- [ ] **N.`), ne za legendu. Nakon odobrenja treba ažurirati i prompt scheduled taska prema `docs/AUTOMATION.md`.
- Codex nalazi za PR #6, 3. krug (P1, P2, P3): "otvoreni naknadni pregled" se provjerava kroz sve komentare #1 od zadnjeg `CLAUDE_MERGED_FAST` (ne samo zadnju poruku) i to **prije** grananja na handoff/merge; potisnuti `CLAUDE_MERGED_FAST` se nakon riješenog pitanja ponovno objavljuje (`REPOST`); `CLAUDE_MERGED_FAST` obavezno nosi `PR`, `BASE`, `HEAD`, `MERGE`; iznimka za `BUILD_PLAN.md` prihvaća i obične stavke (`- [ ] 24.`) i sparuje retke po poziciji u hunku (provjereno na simuliranom diffu 20/24/25).
- Codex nalazi za PR #6, 4. krug (3× P2): oporavak izgubljene objave (spojeni PR bez `CLAUDE_MERGED_FAST` u #1 → `RECOVERED` objava prije svega, provjera nedavno spojenih PR-ova); `REPOST` i kad handoff potisne običan komentar (uvjet je samo da nema otvorenog `BORNA_DECISION_NEEDED`); završni status nakon izvornika zatvara pregled i ako je `REPOST` objavljen poslije.

## 2026-11-11 12:30 · CI + kratki PROGRESS (PR `ci/github-actions`)
- Odluka (Borna proslijedio Codexovu preporuku): CI PR radi Claude, Codex ga samo pregledava. Korak 20 tek nakon `CODEX_APPROVED` za ovaj PR.
- `.github/workflows/ci.yml`: TypeScript, `expo lint`, Jest (`--runInBand`) i Supabase migracije + `tests/schema.sql` na svakom PR-u i pushu na `main`.
- Stari dnevnik (175 KB) premješten u `docs/PROGRESS-ARCHIVE.md`; ovaj ostaje kratak.
- Automatske sesije: s 10 na **2× dnevno** (06:43, 18:43), prvo samo zadnja 2 komentara u #1 (Borna, 2026-11-11). `docs/AUTOMATION.md` ažuriran.

## 2026-11-11 11:45 · fix/retrospective-audit — 4 nalaza Codexovog retrospektivnog audita (#1)
PR #2 (PR-first docs) spojen nakon `CODEX_APPROVED` za `af83a5e` (merge `5d478d1`). Korak 20 čeka dok ovaj PR ne dobije `CODEX_APPROVED`. Nema otvorenih bug issueja osim #1.

**Plan (recenziran prije koda):**
1. **P0 auth callback:** `parseAuthCallback(url, expected)` prihvaća samo URL čija je putanja točno očekivani povratni link (`authRedirectUrl()`), i samo PKCE `?code=` (ili grešku). Tokeni u linku (`access_token`/`refresh_token`) → odbijeno, bez sesije. `completeSignInFromUrl` više nema `setSession` put. Testovi: tokenski link, tuđa shema/host, prefiks putanje → odbijeno; ispravan `code` → prihvaćen.
2. **P1 promjena računa:** lokalni podaci se vežu uz prvi račun s kojim su sinkronizirani (`remote_user` u `sync_state`). Prijava drugim računom → `syncOnce` baca `AccountMismatchError` **prije** ikakvog upisa u red, pulla ili pusha (ništa se ne šalje ni ne miješa). Odjava ne briše vezu. U kartici Račun poruka "Podaci na ovom uređaju pripadaju drugom računu…" (i18n HR/EN). Test A → B (blokirano, B netaknut, lokalno netaknuto) → A (nastavlja normalno). Brisanje/preuzimanje lokalnih podataka za drugi račun = odluka za Bornu (pitanje 75), ne radim sam.
3. **P2 seenAt:** `markReportSeen` postavlja i `updatedAt`; test da se `seen_at` prenese na drugi uređaj kroz sync.
4. **P2 Bash 3.2:** `scripts/supabase-local-test.sh` bez širenja praznog niza pod `set -u` (helper funkcija); provjera s `bash --posix`-ekvivalentom nije moguća na Linuxu, pa test skripte s praznim `RUN_AS` pod `set -u` + Bornova provjera na Macu.
5. Kontrole: `tsc`, `expo lint`, `npm test -- --runInBand`, `test:supabase`, `expo export --platform android`; draft PR, handoff `CLAUDE_READY_FOR_REVIEW` u #1.

*Recenzija plana:* pokriva točno 4 nalaza, bez novih značajki. P1 je "izričito blokirati" (jedna od dvije opcije koje Codex navodi) — najmanja sigurna promjena; particioniranje po računu je veća promjena koncepta → pitanje za Bornu. Nema novih remote migracija.

**Napravljeno:**
- **P0:** `parseAuthCallback(url, expected)` prihvaća samo točan povratni link (`authRedirectUrl()`; shema, host i putanja) i samo PKCE `?code=`. Linkovi s `access_token`/`refresh_token` (u queryju ili fragmentu, i uz kod) → `rejected`; `setSession` put uklonjen iz `completeSignInFromUrl`. `AuthLinkHandler` koristi isti točni test. `+native-intent` i dalje labavo preusmjerava na Profil (bez prijave). Testovi: 6 novih u `core/auth`, 3 u `features/auth/auth-api.test.ts` (tokenski link ne zove `setSession`, tuđi link ignoriran, kod se mijenja).
- **P1:** lokalni podaci su vezani uz prvi račun s kojim su sinkronizirani (`remote_user`). `syncOnce` s drugim računom baca `AccountMismatchError` prije reda, pulla i pusha; odjava vezu ne briše. Račun prikazuje "Podaci na ovom uređaju pripadaju drugom računu…" (HR/EN), bez loga svakih 10 s. Test A → B (B netaknut, ništa iz B lokalno, red isti) → A (izmjena iz tog vremena ide u A).
- **P2 seenAt:** `markReportSeen` postavlja i `updatedAt`; test s dva uređaja (pada bez popravka).
- **P2 Bash 3.2:** `RUN_AS` niz zamijenjen funkcijom `as_pg`. `test:supabase` prolazi kao root i kao ne-root (Bash 5); na pravom Bashu 3.2 nije provjereno (sandbox nema Bash 3.2).
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 618/618 (44 suitea), `test:supabase` ✅, `expo export --platform android` ✅ (flag isključen i uključen). `expo install --check`: nije provjereno (mreža u sandboxu).

**Ograničenje (zamjenjuje staro "prijava drugim računom šalje lokalne podatke i u taj račun"):** drugi račun na istom uređaju sada ne može sinkronizirati dok se ne vrati prvi račun.

**Pitanja za Bornu:**
75. Što kad se netko na istom uređaju želi prebaciti na drugi račun? Sada je sync blokiran (sigurno, ništa se ne miješa). Opcije: (a) ostaje tako; (b) gumb "Obriši podatke s uređaja i preuzmi drugi račun" (uz potvrdu); (c) zasebni lokalni podaci po računu (veća promjena). Ne radim bez odluke.

**Sljedeće:** Codex review ovog PR-a; nakon `CODEX_APPROVED` merge, pa korak 20 — LLM provider.

## 2026-11-11 10:40 · Odgovori na pitanja 71–74 (Borna, anketa)
**Odluke:**
- **P71:** naslov ekrana Dan je sada "Dan" (kao tab), i u EN "Day"; tekst "Dodaj blokove na tabu Dan".
- **P72 (Borna: "što je bolje za budućnost"):** uz magic link dodana prijava **kodom s maila** (`verifyOtp`, 6–10 znamenki) — radi i kad je mail otvoren na računalu, a trebat će i za web. Link ostaje glavni put.
- **P73:** primijenjene migracije na remote `ritam` redom: `block_notes`, `day_close`, `sync` (verzije `20261111103927`, `…929`, `…947`; lokalne datoteke preimenovane na te verzije). Security advisor: bez upozorenja.
- **P74 (Borna: "izaberi"):** automatski push — dok je app otvoren i prijavljen, provjera reda svakih 10 s (lokalni upit); ako ima promjena, pokrene se sync. Uz to i dalje pri pokretanju, povratku u prvi plan i na "Sinkroniziraj sada".

**Provjere:** `tsc` ✅, `expo lint` ✅, `npm test` ✅ 610/610, `test:supabase` ✅.

**Za Bornu (da kod radi):** Supabase → Authentication → Email Templates → **Magic Link**: dodaj red s kodom, npr. `Ili upiši kod: {{ .Token }}`. Bez toga mail ima samo link (link radi kao i prije).

## 2026-11-11 09:50 · Korak 19 — Sync (lokalno → Supabase, pull pri pokretanju, zadnji updatedAt pobjeđuje)
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min (zadnja `wip/korak-18` u 07:50 UTC).

**Plan (recenziran prije koda):**
1. Grana `wip/korak-19`. Lokalni **red promjena** bez diranja repoa: ručna Drizzle migracija `0009_sync` — tablice `sync_queue` (jedan red po `(tablica, id)`, `op` upsert/delete, `version` raste pri svakoj promjeni) i `sync_state` (ključ/vrijednost), te SQLite okidači na 8 tablica (insert/update → upsert, delete → delete). Okidači šute dok se primjenjuju retci s poslužitelja (zastavica u `sync_state`), da pull ne vraća iste retke natrag.
2. Čisto `src/core/sync/` (+ testovi): popis tablica redom roditelj → dijete (push upserta), obrnuto za brisanja; prirodni ključevi (`settings` po korisniku, `checkins` dan+vrsta, `rule_logs` zabrana+dan, `reports` razdoblje+početak); `isRemoteNewer(local, remote)` (zadnji `updatedAt` pobjeđuje, jednako → lokalno ostaje); mapiranje redaka lokalno ↔ remote (camelCase ↔ snake_case, `user_id` lokalno `local-user` ↔ `auth.uid()`, normalizacija vremena u ISO).
3. Supabase migracija `…_sync.sql`: stupac `synced_at` (postavlja **poslužitelj** okidačem pri svakom upisu — kursor pulla ne ovisi o satu uređaja, pa se ne gube izmjene koje su neko vrijeme bile offline) + tablica `sync_tombstones` koju pune okidači pri brisanju (i kaskadnom) uz RLS vlasnika. Provjera `npm run test:supabase` (+ testovi u `tests/schema.sql`). Na remote **ne** primjenjujem bez Borne (kao P65/P68).
4. `src/db/sync/` (+ testovi nad SQLite u memoriji, lažni remote): `pull` — po tablici retci sa `synced_at` > kursor, primjena samo kad je remote noviji (sudar prirodnog ključa s drugim id-jem: noviji pobjeđuje; ako pobijedi lokalni, remote redak ide u red za brisanje), zatim tombstoni → lokalno brisanje; `push` — red promjena → brisanja (dijete → roditelj), upserti (roditelj → dijete), uklanjanje iz reda samo za verzije koje su poslane. Prva prijava ili drugi račun → svi lokalni retci u red, kursori ispočetka.
5. `src/features/sync/`: Supabase adapter (`RemoteStore`), `runSync()` (pull pa push, jedan prolaz u isto vrijeme) — pri pokretanju s prijavom, po povratku u prvi plan i odmah nakon prijave; nakon pulla osvježi ekrane (postojeći store promjena). Bez prijave/flaga ništa se ne događa (app ostaje čisto lokalan).
6. Profil → Račun: "Zadnja sinkronizacija …" / greška + "Sinkroniziraj sada". i18n HR/EN.
7. Provjere `tsc`, `lint`, `test`, `test:supabase`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 19 — red promjena lokalno → Supabase (1, 4), pull pri pokretanju (5), konflikti: zadnji `updatedAt` pobjeđuje (2, 4). Brisanja (tombstoni) i kursor koji ne ovisi o satu uređaja nisu eksplicitno u kriteriju, ali bez njih sync gubi podatke — ostaju unutar koraka, bez promjene koncepta. Realtime, sync u pozadini i spajanje polja unutar retka nisu ovaj korak. Repo funkcije se ne diraju (okidači hvataju sve upise). Remote migracije (P65, P68, nova) čekaju Bornu; bez njih se sync gradi i testira lokalno.

**Napravljeno:**
- **Red promjena** (lokalna ručna migracija `0009_sync`): `sync_queue` (jedan unos po `(tablica, id)`, zadnja operacija, `version`) i `sync_state`; 24 SQLite okidača na 8 tablica hvataju svaki upis/izmjenu/brisanje — repo funkcije nisu dirane. Okidači šute dok se primjenjuju retci s poslužitelja.
- `src/core/sync/` (+15 testova): redoslijed tablica (upserti roditelj → dijete, brisanja obrnuto), prirodni ključevi, `isRemoteNewer` (zadnji `updatedAt`, jednako → lokalno), mapiranje redaka (snake/camel, `local-user` ↔ `auth.uid()`, ISO vremena, poslužiteljski stupci se ignoriraju), `planPush`, `chunk`.
- `src/db/sync/` (+14 testova s lažnim Supabaseom): `syncOnce` = (prva prijava → svi lokalni retci u red) → **pull** po stranicama s kursorom (`synced_at`, `id`) → tombstoni → **push** (brisanja, upserti; unos se uklanja samo ako se nije mijenjao tijekom slanja; greška ostavlja red za sljedeći put). Pokriveno: novi retci s drugog uređaja, konflikti u oba smjera, stara offline izmjena, straničenje, brisanja u oba smjera (lokalna novija izmjena pobjeđuje tombstone), postavke i isti dan s dva uređaja.
- Supabase migracija `20261111103947_sync.sql`: `synced_at` (okidač, poslužiteljsko vrijeme) + indeks `(user_id, synced_at, id)` na 8 tablica, `sync_tombstones` (puni ga `security definer` okidač pri brisanju, i kaskadnom; korisnik samo čita svoje). `npm run test:supabase` ✅ s novim provjerama (tombstoni, kaskade, klijent ne piše tombstone, `synced_at` od poslužitelja, B ne vidi A-ove).
- `src/features/sync/`: Supabase `RemoteStore`, `runSync()` (jedan prolaz u isto vrijeme, poziv tijekom prolaza traži još jedan), `CloudSync` u root layoutu (pokretanje, prijava, povratak u prvi plan); nakon pulla s promjenama osvježi postavke, Dan, napredak i obavijesti.
- Profil → Račun: "Zadnja sinkronizacija …" / "Sinkroniziram…" / greška + **Sinkroniziraj sada** (uklonjena napomena "sync stiže uskoro"). i18n HR/EN.
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 609/609, `test:supabase` ✅, `expo export --platform android` ✅ (flag isključen i uključen).

**Za Bornu (da sync radi):** na remote `ritam` treba primijeniti migracije `block_notes` (P65), `day_close` (P68) i novu `sync` (P73) — bez njih push javlja grešku i podaci ostaju samo na uređaju (ništa se ne gubi). Plus postavke iz koraka 18 (ključ, flag, Redirect URL).

**Na uređaju neprovjereno (Borna):** prvi sync nakon prijave (svi podaci se pošalju), promjena na jednom uređaju → otvori app na drugom, brisanje bloka, "Sinkroniziraj sada", rad bez mreže (greška, pa uspjeh kad se mreža vrati).

**Ograničenja (zapisano, ne mijenja koncept):** sync je samo dok je app otvoren (nema pozadinskog ni realtime); nakon pulla se osvježavaju Dan, napredak i postavke — otvoreni večernji upit/dijagnoza vide promjenu tek pri sljedećem otvaranju; prijava drugim računom na istom uređaju šalje lokalne podatke i u taj račun.

**Pitanja za Bornu:** *(73 i 74 odgovorena — vidi 10:40)*
73. Smijem li na remote `ritam` primijeniti migracije `block_notes`, `day_close` i `sync` (redom)? Bez toga sync na uređaju javlja grešku.
74. Sync se pokreće pri otvaranju appa, povratku u prvi plan i na "Sinkroniziraj sada". Želiš li i automatski push nekoliko sekundi nakon svake promjene (više mrežnih poziva, brže na drugom uređaju)?

**Sljedeće:** korak 20 — LLM provider (Edge Function `llm-provider`, Claude sada, sučelje za DeepSeek, logiranje u `llm_calls`; ključevi samo u Supabase secrets).

## 2026-11-11 07:45 · Korak 18 — Supabase klijent + auth (magic link iza feature flaga)
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min (zadnja `wip/korak-17e` u 05:48 UTC).

**Plan (recenziran prije koda):**
1. Grana `wip/korak-18`. `npx expo install @supabase/supabase-js` (sesija u `expo-sqlite/localStorage`, prema Expo vodiču za SDK 58; `expo-sqlite` već postoji).
2. Čisto `src/core/auth/` (+ testovi): `readCloudConfig(env)` → uključeno samo kad je `EXPO_PUBLIC_FEATURE_AUTH=1` **i** postoje URL + ključ (inače app radi čisto lokalno kao do sada); `normalizeEmail` / `isValidEmail`; `parseAuthCallback(url)` → tokeni iz fragmenta (implicit), `code` (PKCE) ili `error_description`; `isAuthCallbackUrl`. Bez Reacta.
3. `src/features/auth/`: `supabase.ts` (klijent se stvara lijeno samo kad je flag uključen; `detectSessionInUrl: false`, auto-refresh vezan uz AppState), `use-session.ts`, `AuthLinkHandler` u root layoutu (hvata `ritam://auth/callback…` i postavlja sesiju), `+native-intent.tsx` preusmjerava callback na Profil da router ne pokaže "nije pronađeno".
4. UI: odjeljak **Račun** u Profilu, vidljiv samo kad je flag uključen — odjavljen: "Prijavi se e-mailom" → ekran (Modal, kao ostali flowovi) s poljem za e-mail → "Pošalji link" → "Provjeri e-mail" (+ ponovno slanje); prijavljen: e-mail + "Odjavi se". Bez prijave app radi kao i prije (lokalno), ništa se ne sinkronizira (sync je korak 19).
5. `.env.example` + `EXPO_PUBLIC_FEATURE_AUTH=0`; `supabase/config.toml` dodaje `ritam://auth/callback` u dopuštene redirecte. Remote auth postavke (Redirect URLs) i ključ u `.env` → upute Borni.
6. i18n HR/EN (`auth.*`, `profile.account.*`), paritet test.
7. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 18 — `@supabase/supabase-js` (1), env `EXPO_PUBLIC_SUPABASE_URL/KEY` (2, 5; imena varijabli ostaju prema odluci 2026-11-09, ne Expo-ovo `…_PUBLISHABLE_KEY`), auth ekran s email magic linkom (3, 4) iza feature flaga (2, 4). Sync (19), migracije na remote (P65/P68) i Edge Functions nisu ovaj korak. Čista logika u `src/core/` s testovima (2). Dodir remote auth postavki ne radim bez Borne.

**Napravljeno:**
- `@supabase/supabase-js` 2.119 (`EXPO_OFFLINE=1 npx expo install`). Sesija se čuva u `expo-sqlite/localStorage` (Expo vodič za SDK 58), `detectSessionInUrl: false`, `flowType: 'pkce'`, auto-refresh samo dok je app aktivan.
- `src/core/auth/` (+10 testova): `readCloudConfig` (uključeno samo s `EXPO_PUBLIC_FEATURE_AUTH=1` + URL + ključ, inače razlog isključenja), `isValidEmail` / `normalizeEmail`, `parseAuthCallback` (PKCE `code`, implicit tokeni u fragmentu, greška s opisom), `isAuthCallbackUrl` (i `exp://…/--/auth/callback`).
- `src/features/auth/`: lijeni `getSupabase()` (bez flaga `null`), `sendMagicLink` / `completeSignInFromUrl` / `signOut`, `useSession`, `AuthLinkHandler` u root layoutu (hladno pokretanje i dok app radi), `+native-intent.tsx` preusmjerava callback na Profil.
- UI: odjeljak **Račun** u Profilu samo kad je flag uključen — odjavljen: "Prijavi se e-mailom" → ekran s e-mailom → "Provjeri e-mail" (ponovno slanje, drugi e-mail); prijavljen: e-mail, napomena da sync dolazi, "Odjavi se"; poruke "Dovršavam prijavu…" / link nevaljan ili istekao.
- `.env.example` + `EXPO_PUBLIC_FEATURE_AUTH=0`; `supabase/config.toml` dopušta `ritam://auth/callback` i `exp://**`; upute u `supabase/README.md`. i18n HR/EN (`auth.*`, `profile.account.*`).
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 580/580, `expo export --platform android` ✅ s flagom isključenim i uključenim (provjereno da je ključ ugrađen samo s flagom).

**Za Bornu (da prijava radi na uređaju):** u `.env` upiši publishable ključ i `EXPO_PUBLIC_FEATURE_AUTH=1`; u Supabase dashboardu → Authentication → URL Configuration → Redirect URLs dodaj `ritam://auth/callback`. Remote auth postavke nisam dirao. Link s maila treba otvoriti na istom iPhoneu.

**Na uređaju neprovjereno (Borna):** cijeli tok magic linka (mail → dodir → povratak u app prijavljen), odjava, ponovno pokretanje appa (sesija ostaje).

**Pitanja za Bornu:**
72. Magic link koristi PKCE, pa se mora otvoriti **na istom uređaju** na kojem je zatražen (sigurnije). Odgovara li, ili želiš i unos 6-znamenkastog koda s maila (radi i s računala)?

**Sljedeće:** korak 19 — Sync (red promjena lokalno → Supabase, pull pri pokretanju, zadnji `updatedAt` pobjeđuje). Za njega trebaju primijenjene migracije na remote (P65, P68) — bez odobrenja ću graditi i testirati sync lokalno.

## 2026-11-11 05:45 · Korak 17e — Tabovi Dan · Tjedan · Mjesec · Godina · Profil
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min (zadnja `wip/korak-17d` u 23:58 UTC).

**Plan (recenziran prije koda):**
1. Grana `wip/korak-17e`. Čisto `src/core/navigation/tabs.ts` (+ test): jedini popis tabova redom Dan · Tjedan · Mjesec · Godina · Profil (ruta, ključ naziva, SF/Material ikona); test da redoslijed odgovara konceptu i da nema Questova ni Navika.
2. `_layout.tsx` gradi `NativeTabs` iz tog popisa. Tab "Danas" postaje **Dan** (naslov ekrana ostaje "Danas" — to je ekran današnjeg dana).
3. Rute: brišem `quests.tsx` i `habits.tsx`; nove `month.tsx` i `year.tsx` kao placeholderi s objašnjenjem što dolazi (kalendar + ciljevi, 25b); `week.tsx` placeholder s objašnjenjem (25).
4. Profil: dodaje odjeljke **Navike** i **Epski questovi** kao kratke kartice "uskoro" (sadržaj dolazi s 28 / 34). San je već u Profilu (odjeljak "San i buđenje") — samo ostaje.
5. i18n HR/EN: `tabs.day`, `tabs.month`, `tabs.year`, tekstovi placeholdera i Profila; uklanjam `tabs.quests` / `tabs.habits`. Paritet test prolazi.
6. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 17e — pet tabova točno tim redom (1, 2), Questovi i Navike uklonjeni kao tabovi (1, 3), navike, san i epski questovi u Profilu (4), placeholderi za Mjesec i Godina do 25b (3). Ne gradim sadržaj tjedna/mjeseca/godine (25, 25b), navika ni questova (28, 34) — to su zasebni koraci. Nema promjene podataka ni migracija.

**Napravljeno:**
- `src/core/navigation/tabs.ts` (+4 testa): jedini popis tabova `TABS` redom Dan · Tjedan · Mjesec · Godina · Profil (ruta, ključ naziva); testovi za redoslijed, Dan = `index`, bez Questova/Navika, jedinstvenost.
- `_layout.tsx` gradi `NativeTabs` iz `TABS`; ikone po tabu (SF / Material) ostaju u layoutu jer su tipovi platformski. Tab "Danas" se sada zove **Dan** (naslov ekrana ostaje "Danas").
- Rute: obrisani `quests.tsx` i `habits.tsx`; novi `month.tsx` i `year.tsx`; Tjedan, Mjesec i Godina su placeholderi s kratkim opisom što dolazi (kalendar + ciljevi; 25 / 25b).
- Profil: novi odjeljci **Navike** i **Epski questovi** (kartice "uskoro", sadržaj s 28 / 34) odmah ispod Napretka; "San i buđenje" već je u Profilu.
- i18n HR/EN: `tabs.day/month/year`, `plans.*`, `profile.habits.*`, `profile.quests.*`; uklonjeni `tabs.quests` / `tabs.habits`.
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 570/570, `expo export --platform android` ✅.

**Na uređaju neprovjereno (Borna):** izgled pet tabova i ikona na iPhoneu (osobito `calendar.badge.clock` za Mjesec i `square.grid.3x3` za Godinu).

**Pitanja za Bornu:**
71. Tab se zove "Dan", ali naslov ekrana i dalje piše "Danas". Želiš li i naslov "Dan", ili ostaje "Danas"?

**Sljedeće:** korak 18 — Supabase klijent + auth (magic link iza feature flaga). Otvorena pitanja 65/68 (primjena Supabase migracija na remote) i dalje čekaju odgovor.

## 2026-11-10 23:50 · Korak 17d — Odustajem od svega + dijagnoza čim je sve riješeno + ležeran večernji podsjetnik
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min (zadnja `wip/korak-17c` u 21:52 UTC).

**Plan (recenziran prije koda):**
1. Grana `wip/korak-17d`. Čisto `src/core/schedule/day-close.ts` (+ testovi): `giveUpBlocks(blocks)` (svi neriješeni `planned` blokovi osim sna — prošli, trenutni i budući), `isDayResolved(blocks)` (barem jedan blok osim sna i nijedan `planned`; otkazani su `skipped`), `eveningReminderNeeds({…})` → što fali (neprijavljeni blokovi, nema plana za sutra, spremna a nepokupljena dijagnoza); prazno = bez podsjetnika.
2. Podaci: `checkins.gave_up` (bool, zadano false) + `checkins.gave_up_note` (≤ 2000) na večernjem checkinu dana; `reports.seen_at` (kad je dijagnoza pokupljena). Zod, Drizzle, lokalna migracija `0008`, Supabase migracija u repou (remote se ne primjenjuje bez Borne → pitanje). Streak: dan s Odustajem se računa kao ispunjen (**ne ruši streak**); spremanje upita ne briše odustajanje.
3. Repo `giveUpDay(date, note)` u jednoj transakciji: neriješeni blokovi → `skipped` (bez XP-a), večernji checkin dobiva `gaveUp` + bilješku; ocjena i zabrane ostaju neispunjene (mogu se dodati kasnije). Repo `markReportSeen`. Testovi.
4. Dijagnoza: `DayStats` dobiva odustajanje i bilješku; "Što smo primijetili" ga navodi bez osude, s napisanim kontekstom. Testovi.
5. UI Dan: "Odustajem od svega" (dok ima neriješenih blokova) → ekran s potvrdom bez osude i poljem "Što se dogodilo?" → spremi → odmah "Što imaš sutra?". Kad je dan riješen i dijagnoza nije pokupljena: kartica "Dijagnoza dana je spremna" → otvara svježu dijagnozu i označi je pokupljenom.
6. Večernji upit lakši: stavke checkliste već prijavljene na rasporedu dolaze unaprijed popunjene (Djelomično/Nije s "preskoči"), pa ostaju samo ocjena i zabrane.
7. Večernja obavijest za danas zakazuje se samo ako nešto fali, s ležernim tekstom prema onome što fali; inače se otkaže. Ostali dani: opći ležeran tekst. i18n HR/EN.
8. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 17d — Odustajem s potvrdom, bez osude, ne ruši streak (2, 3, 5), preostalo neodrađeno bez XP-a (3), "što se dogodilo" kao kontekst za dijagnozu (3, 4), odmah plan za sutra (5); dijagnoza se otključa kad je sve riješeno i pokupi se na Dan (1, 2, 5); ležeran podsjetnik samo kad fali nešto od tri stvari (1, 7); ocjena i zabrane kratke (6); čista logika + testovi (1, 3, 4). Glas je korak 30, tabovi 17e — ne radim.

**Napravljeno:**
- `src/core/schedule/day-close.ts` (+9 testova): `isUnresolved`, `giveUpBlocks` / `canGiveUp` (svi `planned` osim sna — prošli, trenutni, budući), `isDayResolved` (barem jedan blok osim sna, nijedan `planned`; otkazani se računaju), `eveningReminderNeeds` (report / tomorrow / diagnosis), `shouldOfferDiagnosis`.
- Podaci: `checkins.gave_up` + `checkins.gave_up_note`, `reports.seen_at` — Zod (zadane vrijednosti, pa stari retci prolaze), Drizzle, lokalna migracija `0008_day_close`, Supabase `20261110235500_day_close.sql` (paritet test prolazi; **remote nije primijenjen**).
- Repo `giveUpDay` (jedna transakcija: neriješeno → `skipped`, XP se ne dodjeljuje; večernji checkin dobiva `gaveUp` + "što se dogodilo", ocjena/zabrane netaknute), `markReportSeen` (prvo otvaranje zapiše vrijeme), `saveEveningCheckin` i `generateDayReport` čuvaju odustajanje / `seenAt`. Streak: `countsForStreak` = ispunjen upit **ili** Odustajem (`mainStreak`, `listEveningCheckins`); dnevni rezultat i dalje postaje "konačan" tek s ocjenom.
- Dijagnoza: `DayStats.gaveUp` / `gaveUpNote`; "Što smo primijetili" prvi redak "Danas si odustao od ostatka plana. Što se dogodilo: „…”", pohvala bez osude "Zatvorio si dan iskreno…". Verzija dijagnoze ista (novi ključevi samo proširuju shemu).
- Večernji upit lakši: stavke prijavljene na rasporedu dolaze popunjene (`prefilledAnswer`: Gotovo → U redu, Djelomično / Nije / Otkazano / Odustajem → s "preskoči"), pa nakon dana prijavljenog na rasporedu ostaju samo zabrane i ocjena.
- Večernja obavijest: za **danas** se zakazuje samo ako nešto fali, s ležernim tekstom ("Kratko za večeras" — "Javi kako su prošle 3 aktivnosti — par dodira. Sutra još nema plan. Dijagnoza dana te čeka."); kad ništa ne fali, otkaže se. Ostali dani: opći ležeran tekst. Usklađuje se pri svakoj promjeni blokova, planu za sutra i pokupljanju dijagnoze. Testovi (`sync.test.ts`, `evening-text.test.ts`).
- UI: "Odustajem od svega" (ghost gumb ispod rasporeda dok ima neriješenog) → full-screen "U redu je stati." s činjenicama (koliko se zatvara, streak ostaje, slijedi plan za sutra), poljem "Što se dogodilo? (neobavezno)" → "Zatvori dan i planiraj sutra" odmah otvara "Što imaš sutra?". Kartica "Dijagnoza dana je spremna" na vrhu Dana kad je sve riješeno i nije pokupljena → svježa dijagnoza + označena viđenom. Dijagnoza na kraju upita i s večernje kartice također se računa kao pokupljena.
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 566/566, `expo export --platform android` ✅.

**Na uređaju neprovjereno (Borna):** ekran Odustajem (tipkovnica, prijelaz na plan za sutra), kartica dijagnoze, večernja obavijest koja izostaje kad je sve riješeno.

**Pitanja za Bornu:**
68. Supabase migracija `day_close` (`checkins.gave_up`, `gave_up_note`, `reports.seen_at`) je u repou, ali **nije primijenjena na remote `ritam`** (zajedno s P65) — smijem li ih primijeniti?
69. Dan s Odustajem ulazi u streak, ali dnevni rezultat postaje "konačan" tek kad ispuniš ocjenu u večernjem upitu (zabrane i ocjena ostaju neobavezne). Odgovara li, ili Odustajem treba odmah zaključiti dan?
70. Dodir večernje obavijesti i dalje otvara večernji upit (iz njega su dijagnoza i plan za sutra). Ako fali samo plan za sutra ili dijagnoza, želiš li da obavijest vodi ravno tamo?

**Sljedeće:** korak 17e — tabovi Dan · Tjedan · Mjesec · Godina · Profil.

## 2026-11-10 22:45 · Korak 17c — Danas: veliki raspored + trenutna aktivnost
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min (zadnja `wip/korak-17b` u 19:57 UTC).

**Plan (recenziran prije koda):**
1. Grana `wip/korak-17c`. Čisto `src/core/schedule/now-view.ts` (bez Reacta, s testovima): `daySchedule(blocks, nowSeconds)` → trenutna aktivnost (bez sna), sljedeća, prošle i buduće; `secondsLeft` do kraja trenutne i `secondsUntilNext`; `progress` 0–1; `formatClock` (HH:MM:SS) i `formatCountdown` (`1:05:09` / `4:07`); preklapanja kao u `currentBlockId`.
2. Pravila akcija po fazi (`blockActions(phase)`): **Komentar** samo trenutna + prošle; **Otkaži** samo trenutna + buduće; **U redu / Djelomično / Nije** samo prošle (i trenutna smije U redu). Otkaži = status `skipped` (bez novog statusa, bez XP-a). Testovi.
3. Bilješka na bloku: stupac `note` (nullable, ≤ 2000) u `schedule_blocks` — Zod, Drizzle, lokalna migracija `0007`, Supabase migracija (paritet test), repo `setBlockNote`. Remote Supabase se **ne** primjenjuje bez Bornova odobrenja → pitanje.
4. UI `NowCard` na vrhu Danas: "Trenutno: …", živi sat u sekundama (1 s tik samo dok je ekran fokusiran), odbrojavanje do kraja i traka napretka, "Sljedeće: … za mm:ss"; kad ništa ne traje — "Slobodno" + odbrojavanje do sljedeće. Gradijent doba dana, veliki tabularni brojevi, tokeni.
5. Raspored ispod: "Ostatak dana" (od sada prema naprijed), prošle sklopljene pod "Ranije danas" s prijavom U redu / Djelomično / Nije izravno na kartici. Akcije bloka u listu akcija (Komentar / Otkaži / Uredi) prema pravilima iz 2.
6. i18n HR/EN za sve nove tekstove.
7. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push. Provjera na iPhoneu ostaje Borni.

*Recenzija plana:* kriteriji 17c — "Trenutno" + živi sat u sekundama + odbrojavanje do kraja i do sljedeće (1, 4); ostatak dana od sada (5); Komentar = bilješka samo trenutna/prošle, Otkaži trenutna/buduće, prošle se prijavljuju izravno (2, 3, 5); dizajn s tokenima i gradijentom (4, 5). Odustajem / dijagnoza su 17d, tabovi 17e — ne radim. Dodatni stupac `note` je nužan za bilješku (nije nova značajka koncepta).

**Napravljeno:**
- `src/core/schedule/now-view.ts` (+15 testova): `daySchedule` (trenutna bez sna i otkazanih, kod preklapanja kasniji početak; sljedeća; prošle; ostatak dana; `secondsLeft`, `secondsUntilNext`, `progress`), `formatClockSeconds`, `formatCountdown`, `blockActions` (Komentar trenutna/prošle, Otkaži trenutna/buduće, prijava prošle — trenutna samo Gotovo), `reportedStatus` (ponovni dodir vraća na planirano), `normalizeNote`, `isCancelled` (Otkaži = `skipped`, bez novog statusa; podsjetnik se ne šalje jer `needsReminder` traži `planned`).
- Bilješka: `schedule_blocks.note` (Zod `noteSchema`, Drizzle, lokalna migracija `0007_block_notes`, Supabase `20261110224500_block_notes.sql` s CHECK ≤ 2000), repo `setBlockNote` (ne dira status/XP; uređivanje bloka je ne briše) + test.
- UI: `NowCard` na vrhu Danas — "Trenutno", živi sat HH:MM:SS (`useLiveClock`: tik na punu sekundu samo dok je ekran u fokusu i app aktivan), naziv velikim slovima, veliko odbrojavanje do kraja u akcentu + traka napretka, Gotovo i "Komentar · Otkaži", ispod "Sljedeće … počinje za m:ss". Kad ništa ne traje: "Slobodno" s velikim odbrojavanjem do sljedeće; kad nema ničeg: "Za danas je to sve".
- Raspored kao vremenska linija (vrijeme lijevo, točka u boji statusa, linija): "Ostatak dana" od sada; "Ranije danas · N" sklopljeno, otvoreno samo dok ima neprijavljenih, s prijavom U redu / Djelomično / Nije izravno na kartici; otkazane prekrižene s oznakom "Otkazano"; komentar se vidi na kartici.
- List akcija bloka (`BlockSheet`): prijava (prošle), Komentar (trenutna/prošle; za buduće objašnjenje), Otkaži / Vrati u plan (trenutna/buduće), Uredi (otvara postojeći uređivač).
- XP traka i rezultat dana premješteni ispod rasporeda (raspored je glavni sadržaj ekrana). Uklonjen nekorišteni `today.markDone` i `toggleDone`.
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 547/547, `expo export --platform android` ✅.

**Na uređaju neprovjereno (Borna):** izgled "Trenutno" i vremenske linije na iPhoneu (tamna/svijetla tema, gradijent), tikanje sata, list akcija s tipkovnicom, prijava pilulama u kartici.

**Pitanja za Bornu:**
65. Supabase migracija `block_notes` (stupac `note` u `schedule_blocks`) je u repou, ali **nije primijenjena na remote `ritam`** — smijem li je primijeniti?
66. XP traka i rezultat dana su sada **ispod** rasporeda (na vrhu je "Trenutno"). Odgovara li, ili ih želiš iznad?
67. Otkazana aktivnost se sprema kao `skipped` (isto kao "Nije") — u večernjem upitu i rezultatu računa se kao neodrađena. U redu, ili otkazano treba biti neutralno (ne smanjuje rezultat)?

**Sljedeće:** korak 17d — Odustajem od svega + dijagnoza čim je sve riješeno + ležeran večernji podsjetnik.

## 2026-11-10 · Greška s uređaja (zapisano iz druge sesije)
- Na Bornovom iPhoneu (dev build) Metro javlja: `Registering background notification task failed — Background remote notifications have not been configured`. Znači da "Gotovo / Odgodi na podsjetniku bez otvaranja appa" (16d) na iOS-u vjerojatno ne radi. Popravak: `enableBackgroundRemoteNotifications: true` u pluginu `expo-notifications` (ili `remote-notification` u `UIBackgroundModes`) + novi native build na iPhoneu. Provjeriti prije 17c.
- **Popravljeno (2026-11-10):** uzrok nije postavka nego pogrešna platforma — na iOS-u expo-notifications pozadinski zadatak služi samo za push s poslužitelja (`remote-notification` + APNs, traži plaćeni Apple račun) i nikad se ne pokreće za lokalne podsjetnike; tamo Gotovo/Odgodi stižu u listener i `getLastNotificationResponseAsync` (notifications-sync). Zadatak se sada registrira **samo na Androidu** (`usesBackgroundNotificationTask` u `src/core/notifications/actions.ts`, s testom). Bez native promjene. Na iPhoneu: bundle prošao, greška se više ne javlja. Još provjeriti na uređaju: Gotovo/Odgodi na podsjetniku dok je app **potpuno ugašen**.
- Napomena: 17b je u isto vrijeme rađen u dvije sesije; druga verzija (grana samo lokalno) je odbačena, vrijedi ova na `main`.

## 2026-11-10 21:25 · Korak 17b (dorada) — po Bornovim ispravkama od 20:48
Dok sam radio 17b (ispod), Borna je na `main` ispravio kriterije 17b (P61): **glavni unos je da sam napišeš aktivnost i od–do ili samo trajanje**; upisane ideje (naziv, trajanje, doba dana) se pamte i nude; **samo 2–3 primjera, jasno označena kao "primjer kako se piše"**, ne gotov popis i ne zauzimaju mjesto; generičke kategorije ("Škola") se uklanjaju. Moj katalog od 12 ideja kao čipova to krši — dorađujem prije spajanja na `main`.

**Plan dorade (recenziran):**
1. `src/core/schedule/plan-entry.ts`: `parseTypedEntry` premješten iz `tomorrow.ts` (bez promjene ponašanja) + novi `parsePlanEntry`: uz od–do / početak prepoznaje **trajanje** ("45 min", "1h", "1,5 h", "90min", "2 sata") i **doba dana** ("ujutro", "poslijepodne", "navečer", EN "morning/afternoon/evening/tonight"); oboje se miče iz naziva.
2. `typedTodayDraft`: trajanje iz unosa; doba dana → prvi slobodni termin od početka tog doba (jutro 08:00, poslijepodne 12:00, večer 17:00), nikad prije sada. Isto u "Što imaš sutra?" (`typedDraft`, od buđenja).
3. Uklanjam katalog `PLAN_IDEAS` i čipove primjera; ostaju **"Tvoje ideje"** (iz onoga što si upisivao, s trajanjem i dobom dana). Primjeri samo kao jedan prigušeni redak ispod polja: "Primjer kako se piše: …" (3 primjera).
4. Unos je na vrhu ekrana plana za danas (prvo polje), ideje ispod.
5. "Što imaš sutra?": uklanjam generičke brze odabire (`QUICK_PICKS`: Posao, Škola…) i dodajem isti redak s primjerima; "Ponavlja se" ostaje.
6. Testovi (trajanje, doba dana, unos za danas/sutra), provjere, BUILD_PLAN `[x]`, PROGRESS, merge, push.

*Recenzija:* novi kriteriji — sam napišeš aktivnost + od–do ili trajanje (1, 2), ideje se pamte (3; iz povijesti, bez nove tablice), 2–3 primjera označena, ne zauzimaju mjesto (3), generičke kategorije uklonjene (3, 5), od sada / 5 min / ništa u prošlosti (postojeće). Glas je korak 30 — ne radim.

**Napravljeno (dorada):**
- `plan-entry.ts`: `parseTypedEntry` premješten iz `tomorrow.ts`; novi `parsePlanEntry` — trajanje ("45 min", "1h", "1,5 h", "2 sata", "30 minutes"; 5 min–12 h) i doba dana ("ujutro/poslijepodne/popodne/navečer/večeras", EN "morning/afternoon/evening/tonight") se čitaju i miču iz naziva; vrijeme se čita prvo ("u 15h" je početak, ne trajanje). `DAY_PART_START`: jutro 08:00, poslijepodne 12:00, večer 17:00.
- `typedTodayDraft` (danas): trajanje iz unosa; doba dana → prva rupa od početka tog doba, nikad prije sada (prošlo doba → od sada). `typedDraft` (sutra): isto, od buđenja.
- Uklonjeni katalog `PLAN_IDEAS` i čipovi primjera, te generički `QUICK_PICKS` / `quickPickDraft` u "Što imaš sutra?" (+ i18n ključevi). Ostaju "Tvoje ideje" (danas) i "Ponavlja se" (sutra).
- UI: polje "Što radiš?" je prvo na ekranu plana za danas; ispod jedan prigušeni redak "Primjer kako se piše: „Ponavljanje kemije 45 min poslijepodne“ · „Zubar u 16“ · „Trening 18–19“" (isti redak i u "Što imaš sutra?").
- Testovi: 530/530 ✅ (novi `plan-entry.test.ts`, dorađeni testovi za danas/sutra), `tsc` ✅, `expo lint` ✅, `expo export --platform android` ✅.

## 2026-11-10 20:44 · Korak 17b — Plan za danas pri ulasku
Nema otvorenih GitHub issuea. Nijedna `wip/*` grana nije pushana u zadnjih 60 min.

**Plan (recenziran prije koda):**
1. Grana `wip/korak-17b`. Čisto `src/core/schedule/today-plan.ts`: `needsTodayPlan(blocks)` (nema bloka osim sna), `todayPlanStart(nowMinutes)` (sljedećih 5 min), `nextFreeSlotFrom(occupied, minutes, from)` (iza blokova koji završavaju poslije sada, nikad u prošlosti, unutar dana; nema mjesta → `null`), `isTodayPlanValid(drafts, now)` (ništa ne počinje prije sada).
2. Ideje: katalog konkretnih primjera (`PLAN_IDEAS`: naziv iz i18n, trajanje, najbolje doba dana jutro/poslijepodne/večer) + vlastite ideje iz onoga što si već jednom upisao (`ownIdeas(history)`: naziv, najčešće trajanje, doba dana najčešćeg početka) — bez nove tablice. `rankIdeas` stavlja ideje za trenutno doba dana prve, prošla doba zadnja. Bez generičkih "Škola".
3. Tipkani unos za danas: prepoznato vrijeme vrijedi samo ako nije u prošlosti, inače sljedeći slobodni termin.
4. Testovi za sve gore (zaokruživanje, kraj dana, preklapanja, prošla vremena, rangiranje, vlastite ideje).
5. UI `TodayPlan` (full-screen, kao "Što imaš sutra?"): "Plan za danas · od HH:MM", ideje kao čipovi "Naziv · 45 min · poslijepodne", tipkanje, pregled s uređivanjem, Potvrdi sprema sve. Zajednički dijelovi s `TomorrowPlan` izdvojeni.
6. Danas: kad je dan učitan, nema plana i nije prije 04:00 → plan se otvara sam (jednom po danu, ne preko drugih modala, uz pauzu za iOS); prazno stanje postaje kartica "Napravi plan za danas". i18n HR/EN.
7. Provjere `tsc`, `lint`, `test`, `expo export`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 17b — automatski ulaz kad nema plana (6), od sada, prvi termin na sljedećih 5 min, vremena točna prema satu (1, 3), čisto u `core` s testovima (1–4), konkretne ideje s trajanjem i dobom dana (2), početni primjeri + vlastite (2). "Trenutno" i veliki raspored su 17c — ne radim. Tumačenja (vlastite ideje iz povijesti umjesto tablice; bez automatskog otvaranja prije 04:00) → pitanja.

**Napravljeno:**
- `src/core/schedule/today-plan.ts`: `needsTodayPlan` (nema bloka osim sna), `shouldAutoOpenTodayPlan` (od 04:00), `todayPlanStart` (sljedećih 5 min), `nextFreeSlotFrom` (prva rupa u koju stane cijeli blok, inače iza zadnjeg; prošli blokovi ne smetaju; kraj dana skraćuje do 23:59, bez mjesta `null`), `dayPartOf` (jutro 05–12, poslijepodne 12–17, večer), ~~`PLAN_IDEAS` (12 konkretnih primjera, npr. "Ponavljanje kemije · 45 min · poslijepodne", "Trčanje 5 km · 40 min · ujutro")~~ *(uklonjeno u doradi)*, `ownIdeas` (sve što si upisao kao Zadatak/Fiksno u zadnja 4 tjedna, s najčešćim trajanjem i dobom dana), `rankIdeas` (trenutno doba → kasnije → prošlo; skriva već dodane), `typedTodayDraft` (vrijeme u prošlosti se zanemari, trajanje raspona ostaje), `isTodayPlanValid` (ništa ne počinje više od 10 min prije sada — zadrška dok slažeš plan).
- 30 novih testova (ukupno 517).
- UI `TodayPlan` (full-screen): "Plan za danas", podnaslov "sve se slaže od HH:MM", "Već u planu", "Tvoje ideje", "Ideje", tipkanje, "Plan od sada" s uređivanjem, upozorenje za stavku u prošlosti, Kasnije / Potvrdi. Zajednički `Chip`/`DraftRow`/`ExistingRow` izdvojeni u `features/today/plan-parts.tsx` (koristi ih i "Što imaš sutra?").
- Danas: bez plana se izrada otvara sama (jednom po danu dok app radi, nikad preko drugog modala, 400 ms pauza za iOS); "Kasnije" je zatvori, a umjesto praznog stanja stoji kartica "Za danas još nemaš plan" s gumbom. Ponovno pokretanje appa bez plana je opet otvara.
- i18n HR/EN (`todayPlan.*`, HR množine); uklonjeni nekorišteni `today.emptyTitle/emptyBody`.
- Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 517/517, `expo export --platform android` ✅.

**Na uređaju neprovjereno (Borna):** automatsko otvaranje pri ulasku (i nakon onboardinga), izgled čipova s dugim nazivima, uređivač bloka s vremenima na 5 min (strelice i dalje skaču po 15 min).

**Pitanja za Bornu:**
62. Vlastite ideje sada dolaze iz **onoga što si već upisao** (zadnja 4 tjedna, trajanje i doba dana iz povijesti) — bez posebnog spremanja. Odgovara li, ili želiš izričito "Spremi kao ideju" i popis ideja u Profilu (nova tablica)? (vezano uz P61)
63. Prije 04:00 plan za danas se **ne otvara sam** (dan još pripada jučer, kao večernji upit) — kartica je i dalje tu. U redu?
64. ~~"Što imaš sutra?" generički brzi odabiri~~ — riješeno u doradi (uklonjeni po kriteriju 17b).

**Sljedeće:** korak 17c — veliki raspored + "Trenutno: …" sa živim satom i odbrojavanjem; komentar / otkaži / bilješka na blokovima.

## 2026-11-10 · Promjena koncepta (Borna) — Danas kao glavni ekran, planovi godina/mjesec/tjedan
Borna je isprobao app na iPhoneu i dao smjer. Upisano u puni koncept (Claude Docs: nove sekcije "Danas — glavni ekran" i "Planovi: godina, mjesec, tjedan", tablica ekrana, questovi, zabrane, odluke), u `docs/CONCEPT.md` i u `BUILD_PLAN.md`. Kod nije mijenjan.

**Odluke:**
- Nema plana za danas (prvo korištenje / tek aktiviran / app nije otvaran) → odmah izrada današnjeg plana, od sada prema naprijed, vremena točna prema satu.
- Čim plan postoji → veliki raspored + "Trenutno: …", živi sat u sekundama, odbrojavanje do kraja aktivnosti; komentar / otkaži / bilješka na trenutnoj aktivnosti i blokovima do večeri.
- Dijagnoza dana tek kad je svaki blok riješen; "Odustajem od svega" → preostalo neodrađeno, odmah plan za sutra.
- Ponuđene ideje: konkretan naziv + trajanje + najbolje doba dana, ne generičke kategorije.
- Danas je najvažniji ekran — vrhunski dizajn. Glasovni unos plana kasnije (korak 30).
- Ciljevi u godišnjem / mjesečnom / tjednom planu (kalendari), dan je samo akcija; zabrane unutar tih planova; questovi ukinuti; navike u Profilu.

**Plan izrade:** novi koraci **17b–17e** (plan za danas pri ulasku, veliki raspored + trenutna aktivnost, Odustajem + zaključana dijagnoza, novi tabovi) idu **prije 18** (Supabase), jer je Danas ono što Borna sada koristi. 22b zamijenjen s 17c; 25 (tjedni plan kao kalendar), novi 25b (mjesec i godina), 28 (zabrane u planovima), 30 (glas za plan dana), 34 (bez questova) prilagođeni.

**Ispravke i odgovori (Borna, anketa 2026-11-10) — pitanja 56–61 zatvorena:**
- Komentar i bilješka su ista stvar, samo na trenutnoj i prošlim aktivnostima; Otkaži na trenutnoj i budućim.
- Odustajem od svega: može se napisati ili glasom reći što se dogodilo (kontekst da se ne ponovi); **ne ruši streak** (P58).
- Questovi nisu ukinuti nego idu u **Profil**, i to **samo epski** (dugoročni).
- **P56:** Dan (17b–17e) prije Supabasea.
- **P57:** dijagnoza se pokupi čim je sve riješeno; večernji upit postaje **ležeran podsjetnik** samo kad nešto fali (neprijavljeni zadaci, nema plana za sutra, nepokupljena dijagnoza — ponudi da je pogledaš).
- **P59:** tabovi **Dan · Tjedan · Mjesec · Godina · Profil**.
- **P60:** zabrane zadržavaju streak i dnevno "Držao sam se / Prekršio".
- **P61:** primjeri + vlastite spremljene ideje, ali samo **par primjera** označenih kao "kako se piše", ne gotov popis i ne zauzimaju mjesto; glavni unos je da korisnik sam napiše ili kaže aktivnost i od–do ili trajanje.

Sve upisano u Claude Docs koncept, `docs/CONCEPT.md` i koraci 17b–17e, 25b, 34 u `BUILD_PLAN.md`.

**Sljedeće:** korak 17b — plan za danas pri ulasku (od sada prema naprijed, konkretne ideje). Prije toga: provjeriti GitHub issue s uređaja.

## 2026-11-10 · Korak 16-dev — Development build za iPhone (lokalno, besplatni Apple ID)
**Plan (recenziran prije koda):**
1. Grana `wip/korak-16-dev`. `npx expo install expo-dev-client`.
2. `app.json`: `ios.bundleIdentifier` i `android.package` = `com.milja007.ritam`.
3. `eas.json` s profilima `development` (`developmentClient: true`, `distribution: internal`), `preview` i `production` (za kasnije; build se ne pokreće).
4. `npx expo-doctor` mora proći; `tsc`, `lint`, `test`.
5. Lokalni build na Bornovom Macu: `npx expo prebuild -p ios` (ios/ je u `.gitignore`, CNG), potpis osobnim timom (besplatni Apple ID), build Debug za spojeni iPhone i instalacija.
6. Upute za Bornu (README + ovdje): lokalni put prvi (7 dana valjanosti, "Vjeruj developeru" u Postavkama), EAS/TestFlight kasnije.
7. BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = dev-client, `eas.json`, bundle id, expo-doctor, upute; lokalni build je prvi put (Borna ima Mac). Bundle id se može promijeniti prije store builda → pitanje za Bornu.

**Napravljeno (WIP, grana `wip/korak-16-dev`):**
- `expo-dev-client` (~58.0.18), `app.json` bundle id / package `com.milja007.ritam`, `eas.json` (development / preview / production). `npx expo-doctor` 20/20 ✅, `tsc` ✅, `lint` ✅, `npm test` 454/454 ✅. Prebuild mijenja skripte `ios`/`android` u `expo run:*`.
- Lokalni build: `npx expo prebuild -p ios`, `pod install` (treba `LANG=en_US.UTF-8`, inače CocoaPods pada na Ruby 4 / UnicodeNormalize), potpis osobnim timom `88A7273T6Y`, uređaj iPhone 12 (Developer Mode uključen).

**Gdje sam stao — build pada:**
- `expo-modules-jsi` 58.0.22 se prevodi kroz SwiftPM u Swift 6 načinu (`Package.swift`, `swiftLanguageModes: [.v6]`) i na Xcodeu 26.3 (Swift 6.2.4) javlja `JavaScriptObject.swift:946: error: sending 'slot' risks causing data races` (i upozorenja o nepoznatim grupama upozorenja → paket očekuje noviji Swift). Postavka `SWIFT_VERSION` poda ne pomaže (gradi se zasebnom skriptom, ne pod targetom).
- Rješenja: (a) Xcode ≥ 26.4 (čisto); (b) jednolinijski patch tog mjesta (adresu `slot` proslijediti kao `Int`) — lokalno ili kroz `patch-package`.

**Pitanja za Bornu:**
46. Bundle id `com.milja007.ritam` — ostaje ili želiš drugi prije prvog store builda?
47. Build: ažurirati Xcode na ≥ 26.4, ili privremeno patchati `expo-modules-jsi` (lokalno / `patch-package` u repou)?
    - **Odluka Borna (2026-11-10): ažurira Xcode.** Nakon ažuriranja: `cd ios && LANG=en_US.UTF-8 pod install`, pa ponovni build za iPhone (vidi gore).

**Završeno (nakon ažuriranja Xcodea):**
- Xcode 27.2 (Swift 6.4.2): `expo-modules-jsi` se prevodi bez izmjena, nikakav patch nije potreban. `BUILD SUCCEEDED` (Debug, osobni tim `88A7273T6Y`).
- App instaliran na Bornov iPhone 12 (iOS 26.6), Borna potvrdio developera u Postavkama, app pokrenut i učitao JS s Metra (`npx expo start --dev-client`). Izgled i rad na uređaju Borna još provjerava → greške kao GitHub issue.
- Upute za Bornu u `README.md` (lokalni put prvi, 7 dana valjanosti, "Vjeruj developeru", EAS kasnije).
- Napomene: prije prvog builda treba prihvatiti Xcode licencu (`sudo xcodebuild -license accept` u pravom Terminalu ili "Agree" u Xcodeu — u terminalu aplikacije sudo ne prima lozinku). `gh` nije prijavljen, pa GitHub issue nisu provjereni ovu sesiju.

**Sljedeće:** korak 18 — Supabase klijent + auth. Prije toga: provjeriti GitHub issue s uređaja. *(Zamijenjeno: vidi Promjena koncepta iznad — prvo 17b–17e.)*
## 2026-11-10 18:15 · Korak 16c (dorada) — Bornovi odgovori na pitanja 48–51
**Odluke (Borna, anketa 2026-11-10):**
- **P48:** prošli dani **zadrže staro bodovanje** — promjena područja vrijedi od danas.
- **P49:** odabrano područje bez podataka tog dana **ne ulazi** (ostaje).
- **P50 (+ promjena P39):** **plan je uvijek uključen** i uvijek nosi najviše; **zabrane i san su opcionalni**. Dijagnoza govori **samo o odabranim područjima**: samo plan → samo plan; plan + san → oboje; plan + zabrane → oboje; sva tri → sve.
- **P51:** smijem primijeniti `fk_indexes` i `score_areas` na remote `ritam`.

**Plan (recenziran):** (1) `scorePlan` uvijek `true` (Zod literal, Supabase CHECK), u izboru plan bez prekidača ("Uvijek"); (2) snimka područja uz večernji upit (`checkins.score_areas`, migracija `0005`) — prvo spremanje upita zaključuje dan s trenutnim odabirom, kasnije uređivanje je zadržava; (3) `listDayScores` i dijagnoza boduju zaključen dan po snimci, dan u tijeku po postavkama; (4) dijagnoza: `statsForAreas` skriva neodabrane zabrane/san iz svih sekcija; (5) Supabase migracija dorađena (još nije bila na remoteu) pa primijenjena; (6) testovi, provjere, merge.

**Napravljeno:**
- Plan obavezan: `settingsSchema.scorePlan` = `true`; uklonjeno pravilo "barem jedno"; onboarding korak "Što prati tvoj rezultat?" uvijek valjan; `ScoreAreasPicker` — plan "Uvijek", prekidači samo za zabrane i san, napomena (plan nosi najviše, promjena od danas, dijagnoza samo o odabranom).
- Snimka: `checkins.scoreAreas` (JSON niz s planom, `null` za jutro i upite prije 16c → koriste trenutni odabir). `saveEveningCheckin` je postavlja pri prvom spremanju.
- `listDayScores`: zaključen dan po snimci, dan u tijeku po postavkama. `generateDayReport`: `areas` (snimka dana) i `yesterdayAreas` (jučerašnja snimka) — jučerašnji rezultat u usporedbi je onaj kakav je bio.
- Dijagnoza: `statsForAreas(stats, areas)` — bez zabrana/sna u napretku, pohvalama, primijećenom, problemima i idejama kad nisu odabrani.
- Supabase `20261110163500_score_areas.sql`: `score_plan` CHECK uvijek, `checkins.score_areas jsonb` s CHECK (niz, sadrži plan, samo poznata područja). Lokalni `test:supabase` ✅.
- Testovi: 471/471 ✅, `tsc` ✅, `lint` ✅, `expo export` ✅ (nakon spajanja sa 16d: 487/487 ✅).
- **Remote `ritam` (P51):** primijenjeni `fk_indexes` (verzija `20261110181502`) i `score_areas` (`20261110181521`); lokalne datoteke preimenovane na te verzije, `test:supabase` ✅. `block_reminders` (16d) **nije** primijenjen — provjera dopuštenja ga je odbila jer Borna nije odobrio tu migraciju.

- Nakon Bornova odobrenja (P55) primijenjen i `block_reminders` (`20261110181938`), datoteka preimenovana. Remote je sada usklađen s repoom (`init`, `fk_indexes`, `score_areas`, `block_reminders`).

**Odluke (Borna, anketa 2026-11-10) — pitanja 52–55 zatvorena:**
- **P52:** večernji upit vikendom ostaje pomaknut **petkom i subotom navečer**.
- **P53:** brzi odabiri ostaju: **barem 2 različita dana u zadnja 4 tjedna**, najčešći termin.
- **P54 (smjer za fazu 2, koraci 25–26 i 36–37b):** **tjedno planiranje se radi nedjeljom** (za sljedeći tjedan); isto tako **mjesečno i godišnje planiranje na kraju razdoblja za novo**. Kad korisnik tek kreće usred razdoblja, može planirati **odmah pri ulasku**, ali app jasno pokaže da je ostalo **manje dana / tjedana / mjeseci** nego da je krenuo na početku (npr. godišnji plan u studenom). Brojanje tjednih zadataka u jutarnjoj obavijesti odlučuje se uz korak 25/26.
- **P55:** `block_reminders` smije na remote — primijenjeno.
- Paralelno je sesija 18:43 napravila korak 16d i spojila ga na `main` (migracija `0005_block_reminders`) — moja migracija snimke je zato `0006_checkin_score_areas`.

## 2026-11-10 17:46 · Korak 16d — Obavijesti i postavke: dorade
Nema otvorenih GitHub issuea. 16-dev ostaje Borni (lokalni iOS build na Macu), `wip/korak-16-dev` ne diram.

**Plan (recenziran prije koda):**
1. Grana `wip/korak-16d`. Večernji upit vikendom (subota, nedjelja) pomaknut za razliku vikend − radni dan buđenja, kao jutarnja (`dayNotificationTimes`). Wind-down već prati buđenje sljedećeg dana (petak i subota navečer) — ostaje. Testovi.
2. Postavka `blockRemindersEnabled` (zadano uključeno): Zod, lokalna migracija `0005`, Supabase migracija (paritet), lokalni `test:supabase`. Kad je isključeno, sync otkaže podsjetnike i odgode. Testovi.
3. Profil, sekcija Obavijesti: uređivanje vremena jutarnje i večernje obavijesti, sati sna (koraci 15 min, 4–12 h) i prekidač podsjetnika blokova; spremanje kroz postojeći `saveSettings`, pa `syncNotificationsNow`. i18n HR/EN.
4. Jutarnja obavijest s fiksnim sadržajem dana (čisto `morningSummary(blocks)` → broj blokova, zadataka i prvi blok s vremenom; bez blokova opći tekst). Id okidača ostaje isti; sadržaj se osvježava tako da se jutarnje obavijesti s promijenjenim tekstom ponovo zakažu (adapter vraća i sadržaj zakazanih). Testovi.
5. Brzi odabiri iz povijesti: čisto `learnedQuickPicks(blocks, date)` — naziv koji se ponavlja (≥ 2 puta u zadnjih 28 dana, isti dan u tjednu ili svaki dan) s najčešćim početkom i trajanjem; prvi u popisu, uz fiksne. "Što imaš sutra?" ih koristi. Testovi.
6. Gotovo/Odgodi bez otvaranja appa: `opensAppToForeground: false` za Gotovo i Odgodi (Iskrslo otvara), obrada odgovora u pozadini prema SDK 58 docs (pozadinski zadatak ako ga paket traži). Na uređaju neprovjereno — zapisati Borni za test u dev buildu.
7. Provjere `tsc`, `lint`, `test`, `test:supabase`, `expo export`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji 16d: vikend večer + wind-down (1), Profil vremena i sati sna (3), prekidač podsjetnika, zadano uključeni (2, 3), brzi odabiri iz povijesti (5), jutarnja s fiksnim sadržajem (4), Gotovo/Odgodi bez appa (6). Ne mijenjam koncept: tumačenja (prag ponavljanja u 5, "vikendom" = subota i nedjelja za večer) idu u pitanja. Redoslijed od najsigurnijeg; nakon svake točke commit + push na WIP.

**Napravljeno:**
- **Vikend (P29):** večernji upit se pomiče za razliku vikend − radni dan buđenja **petkom i subotom navečer** (prati buđenje sljedećeg dana, kao wind-down i krevet). Nedjelja navečer ostaje radno vrijeme, inače bi upit pao iza wind-downa prije ponedjeljka. Wind-down je to već radio. Profil prikazuje "u 21:15, petkom i subotom 23:15".
- **Podsjetnici blokova (P28):** postavka `blockRemindersEnabled` (zadano uključeno) — Zod, lokalna migracija `0005_block_reminders`, Supabase `20261110175500_block_reminders.sql` (paritet + `test:supabase` prošli). Isključeno → sync otkaže sve podsjetnike i odgode (`reminderBlocks`).
- **Profil (P31):** uređivanje vremena jutarnje obavijesti i večernjeg upita, sati sna (4–12 h, koraci 15 min) s vremenom za krevet, prekidač "Podsjetnici blokova". Sve se sprema odmah i ponovo zakaže obavijesti.
- **Jutarnja obavijest (P33):** tijelo "Danas 4 bloka, od toga 2 zadatka. Prvi: Posao u 09:00." (bez sna, premještenih i preskočenih; dan bez plana → "Za danas još nemaš plan…"). Id jutarnje dobiva ključ sadržaja (`…@07:00#ključ`), pa se nakon promjene blokova obavijest ponovo zakaže s novim tekstom. HR množine (`_one/_few/_other`); test prijevoda uspoređuje osnovne ključeve.
- **Brzi odabiri iz povijesti (P25):** `learnedQuickPicks` — naziv koji se pojavio barem 2 različita dana u zadnjih 28 dana (Zadatak/Fiksno, bez premještenih) nudi se u najčešćem terminu, s prednošću istog dana u tjednu; najviše 6, bez onih već u planu. "Što imaš sutra?" ima novi red "Ponavlja se" (npr. "+ Trening · 18:00") iznad fiksnih odabira.
- **Akcije podsjetnika (P27):** Gotovo i Odgodi imaju `opensAppToForeground: false`, Iskrslo otvara app. Nova ovisnost `expo-task-manager` (`npx expo install`); pozadinski zadatak `ritam-notification-actions` definiran u novom ulazu `index.ts` (`package.json` `main`), registriran pri pokretanju. Na iOS-u odgovor stiže u postojeći listener dok app radi u pozadini; ponovljena obrada je bezopasna.
- 16 novih testova (ukupno 484). Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 484/484, `npm run test:supabase` ✅, `expo export --platform android` ✅.

**Problemi/napomene:**
- **Treba novi development build:** `expo-task-manager` je nativni modul i promijenjen je ulaz (`index.ts`). Ako 16-dev grana mijenja `package.json`, kod spajanja s `main` može biti mali sukob (redak `main` i ovisnosti) — riješiti zadržavanjem obje promjene.
- **Na uređaju neprovjereno (Borna, u dev buildu):** (1) Gotovo/Odgodi s podsjetnika dok je app u pozadini i dok je ugašen — status bloka, XP i odgoda za 15 min; (2) jutarnja obavijest s tekstom dana i HR množinom ("4 bloka"); (3) Profil — promjena vremena obavijesti. Dokumentacija kaže da na iOS-u s ugašenim appom JS možda ne stigne obraditi akciju; ako se to dogodi, rješenje je vratiti otvaranje appa samo za iOS.
- Remote Supabase i dalje bez `fk_indexes`, `score_areas` i sada `block_reminders` (pitanje 51).

**Pitanja za Bornu:**
52. Večernji upit vikendom pomičem **petkom i subotom navečer** (noći prije vikend buđenja), a nedjeljom ostaje radno vrijeme. Odgovara li, ili želiš doslovno subotu i nedjelju?
53. Brzi odabir "uči" kad se isti naziv pojavi **barem 2 različita dana u zadnja 4 tjedna**; termin je najčešći, s prednošću istog dana u tjednu. Odgovara li prag (npr. ili tek nakon 3 puta)?
54. Jutarnja obavijest broji blokove bez sna; "zadaci" su blokovi vrste Zadatak. Kad dođu tjedni zadaci (faza 2), da li ih brojati zasebno ("4 bloka i 2 zadatka") kao u tvom primjeru?

**Sljedeće:** korak 18 — Supabase klijent + auth (`@supabase/supabase-js`, magic link iza feature flaga). 16-dev ostaje Borni (sada treba i novi dev build zbog `expo-task-manager`). Prije 18/19 primijeniti tri migracije na remote kad Borna dopusti (pitanje 51).

## 2026-11-10 17:29 · Korak 16c — Rezultat po odabranim područjima
Borna je potvrdio (2026-11-10 ~17:20) da sesije nastave dok on testira 16-dev na svom Macu — `wip/korak-16-dev` ne diram, 16c ide s `main`.

**Plan (recenziran prije koda):**
1. Grana `wip/korak-16c`. Postavke: tri stupca `score_plan` (zadano 1), `score_rules` (0), `score_sleep` (0) u lokalnoj Drizzle shemi + migracija `0004`; Zod: barem jedno područje uključeno. Ista tri stupca u novoj Supabase migraciji (CHECK barem jedno), lokalni `test:supabase` i test pariteta.
2. Čisto `src/core/progress/score.ts`: `SCORE_WEIGHTS` plan 50 / zabrane 30 / san 20; `dayScore(input, areas)` boduje samo odabrana područja i težine razmjerno preraspodijeli (plan+san 71/29, plan+zabrane 62/38, zabrane+san 60/40, jedno = 100 %). Odabrano područje bez podataka tog dana ne ulazi (kao do sad). Testovi za sve kombinacije iz odluke.
3. `compare.ts`: rekord tjedna/mjeseca bez uvjeta "barem pola dana" (svako razdoblje s barem jednim ocijenjenim danom). Testovi.
4. Repo `listDayScores` čita odabrana područja iz postavki. Onboarding: novi korak "Što pratiš?" (plan / san / zabrane, zadano plan, ne može se sve isključiti); Profil: isti izbor u postavkama. Spremanje kroz postojeće repo funkcije. i18n HR/EN.
5. Danas (`DayScoreCard`): prije upita jučerašnji konačni rezultat velik + današnji "u tijeku" manji ispod; nakon upita današnji konačni velik.
6. Dijagnoza: ako je najvažnija ideja dana ista kao jučerašnja, ostaje (s oznakom "ponavlja se N. dan") i dodaje se nova, druga ideja. `generateDayReport` čita jučerašnju spremljenu dijagnozu. Testovi.
7. XP traka (Danas + Profil): samo XP do sljedećeg praga, bez "Razina N" (krivulja ostaje interno za korak 32).
8. Provjere `tsc`, `lint`, `test`, `test:supabase`, `expo export` (UI promjene); BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push. Supabase migraciju na remote pokušati preko MCP-a; ako čeka potvrdu — zapisati.

*Recenzija plana:* kriteriji 16c iz BUILD_PLAN-a: settings + područja s migracijom (1), izbor u onboardingu i Profilu (4), težine 50/30/20 razmjerno (2), rekordi bez uvjeta (3), Danas jučer + danas u tijeku (5), ponovljena + nova ideja (6), XP traka bez razine (7), testovi (2, 3, 6). Odluke u izvedbi → pitanja: (a) promjena područja preračuna i prošle dane (rezultat se ne sprema, izveden je) — "od tada se boduje tako" bi tražilo povijest promjena; (b) odabrano područje bez podataka tog dana (npr. san nije prijavljen) ne ulazi umjesto 0; (c) dijagnoza i dalje spominje sve (san, zabrane) i kad nisu u rezultatu — područja utječu samo na rezultat.

**Napravljeno:**
- Postavke: `scorePlan` / `scoreRules` / `scoreSleep` (Zod: barem jedno; `SCORE_AREAS`, `DEFAULT_SCORE_AREAS`, `selectedScoreAreas`). Lokalna migracija `0004_score_areas` (zadano 1/0/0, postojeći korisnici dobivaju samo plan). Supabase migracija `20261110163500_score_areas.sql` (isti stupci + CHECK barem jedno) — lokalni `test:supabase` prošao (zadano + CHECK), paritet prolazi.
- `src/core/progress/score.ts`: `SCORE_WEIGHTS` 50/30/20, `scoreWeights(areas)` (71/29, 62/38, 60/40, 100 — zbroj uvijek 100, za prikaz), `dayScore(input, areas)` — ponderirani prosjek odabranih područja s podacima.
- `compare.ts`: rekord tjedna/mjeseca bez uvjeta; novo `scoreHeadline(days, date)` — do upita istaknut jučerašnji konačni + današnji "u tijeku", nakon upita današnji; bez jučerašnjeg konačnog istaknut današnji.
- `listDayScores` i dijagnoza (`buildDayDiagnosis(today, yesterday, { previous, areas })`) boduju odabrana područja (prije onboardinga samo plan).
- Onboarding: novi zadnji korak "Što prati tvoj rezultat?"; Profil: sekcija "Rezultat dana". Zajednička komponenta `ScoreAreasPicker` (prekidači s opisom, udio u rezultatu za uključena područja, zadnje uključeno se ne može isključiti).
- `DayScoreCard`: "Jučer · konačan" velik, usporedbe naspram prekjučer ("Bolje nego prekjučer", "Prekjučer: N"), ispod "Danas u tijeku: N" (ili "Danas još nema rezultata").
- Dijagnoza (P38): ista ideja kao jučer ostaje s `repeatedDays` ("Ponavlja se N. dan zaredom — ideja i dalje vrijedi.") + nova ideja: sljedeći problem dana, inače drugi pristup istom problemu (4 nove ideje: `ruleSmallStep`, `planBuffer`, `eveningPrep`, `screensOff`). "Zadrži ritam" se ne broji. `generateDayReport` čita jučerašnju spremljenu dijagnozu. `reports.suggestion` ostaje prva ideja.
- XP traka (Danas) i kartica Napredak (Profil): bez "Razina N" — "N XP ukupno" / "Iskustvo (XP)" i "X / Y XP do sljedećeg praga" (krivulja ostaje interno, korak 32).
- i18n HR + EN za sve nove tekstove.
- 14 novih testova (ukupno 468). Provjere: `tsc` ✅, `expo lint` ✅, `npm test` ✅ 468/468, `npm run test:supabase` ✅, `expo export --platform android` ✅.

**Problemi/napomene:**
- **Remote Supabase još bez `fk_indexes` i `score_areas`:** `apply_migration` je odbila provjera dopuštenja sesije ("Production Deploy") — nisam zaobilazio. Remote ima samo `init`. Ne blokira app (sync je korak 19), ali prije koraka 18/19 treba primijeniti obje migracije redom (`fk_indexes`, pa `score_areas`) i preimenovati datoteke na verzije iz `list_migrations`.
- `wip/korak-16-dev` nije diran; 16c je spojen na `main` bez sukoba s njim (16-dev mijenja `app.json`, `package.json`, `eas.json`).

**Pitanja za Bornu:**
48. Promjena područja rezultata u Profilu preračuna i prošle dane (rezultat se ne sprema). Odgovara li, ili želiš da prošli dani zadrže stari način bodovanja ("od tada")?
49. Odabrano područje bez podataka tog dana (npr. san nije prijavljen) ne ulazi u rezultat (umjesto 0 bodova). Odgovara li?
50. Dijagnoza i dalje spominje san i zabrane i kad nisu odabrani za rezultat (područja utječu samo na broj 0–100). Odgovara li?
51. Supabase: smijem li primijeniti `fk_indexes` i `score_areas` na remote `ritam` (samo dodavanje, bez DROP)? Sesija za to treba tvoje dopuštenje.

**Sljedeće:** korak 16d — obavijesti i postavke: vikend pomak večernjeg upita i wind-downa, uređivanje vremena obavijesti i sati sna u Profilu, prekidač podsjetnika blokova, brzi odabiri iz povijesti, jutarnja obavijest s fiksnim sadržajem, Gotovo/Odgodi bez otvaranja appa. 16-dev (lokalni iOS build) ostaje Borni na Macu.

## 2026-11-10 14:43 · Korak 17 — Supabase shema
**Plan (recenziran prije koda):**
1. Grana `wip/korak-17`; bez novih npm ovisnosti (Supabase CLI kroz `npx supabase`). `supabase init` → `supabase/config.toml` (project_id `ritam`, auth samo email, ostalo zadano).
2. Migracija `supabase/migrations/<ts>_init.sql` za sve tablice koje app danas ima: `settings`, `schedule_blocks`, `checkins`, `checkin_items`, `rules`, `rule_logs`, `xp_events`, `reports` + `llm_calls` (koncept; treba ga korak 20). Stupci 1:1 s lokalnom shemom (snake_case): `id uuid`, `user_id uuid` → `auth.users` (default `auth.uid()`, brisanje korisnika briše podatke), `timestamptz`, `date`, sati `text` s CHECK `HH:MM`, JSON → `jsonb`, vrijednosti iz domene kao CHECK (lakše proširiti od enum tipova). Isti jedinstveni indeksi kao lokalno (settings po korisniku, checkin po danu i vrsti, rule_log po zabrani i danu, report po razdoblju).
3. Strani ključevi kao lokalno (`checkin_items → checkins` cascade, `rule_logs → rules` cascade, `rule_logs.checkin_id` set null) i **složeni s `user_id`** da redak ne može pokazivati na tuđi checkin/zabranu. Polimorfni `ref_id`/`source_id`/`task_id`/`moved_block_id` bez FK (tablica `tasks` dolazi u fazi 2).
4. RLS na svim tablicama: vlasnik (`(select auth.uid()) = user_id`) za select/insert/update/delete, samo uloga `authenticated`; `anon` bez pristupa. `llm_calls`: korisnik samo čita svoje, piše Edge Function (service role). `updated_at` postavlja klijent (sync: zadnji `updatedAt` pobjeđuje — korak 19).
5. Lokalna provjera bez Dockera: skripta `scripts/supabase-local-test.sh` digne privremeni Postgres 16 (initdb), napravi minimalni `auth` stub (`auth.users`, `auth.uid()` iz JWT claima, uloge anon/authenticated/service_role), primijeni migracije i pokrene `supabase/tests/schema.sql` (izolacija dva korisnika, anon ništa, CHECK-ovi, jedinstveni indeksi, složeni FK). `npm run test:supabase`.
6. Jest test pariteta: svaki stupac lokalne Drizzle sheme postoji u Supabase migraciji (čuvar da sljedeće lokalne migracije ne zaborave Supabase).
7. Tek kad lokalno prođe: primijeni migraciju na remote `ritam` (MCP `apply_migration`), provjeri `list_tables` i sigurnosne savjete (`get_advisors`). `.env.example` s `EXPO_PUBLIC_SUPABASE_URL/KEY` (bez vrijednosti ključa) i `.env` u `.gitignore`.
8. Provjere `tsc`, `lint`, `test`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = SQL za sve tablice (2), RLS vlasnik (4), `config.toml` (1), na remote tek kad prođe lokalno (5 → 7). "Sve tablice" tumačim kao tablice koje app koristi + `llm_calls` (koraci 20–22 ga trebaju odmah); `tasks`, `disruptions`, `quests`, `trackers`, `tracker_entries`, `badges` dobivaju vlastite migracije sa svojim značajkama (faze 2–3) — da shema ne nagađa polja prije odluka. Klijent, auth i sync su koraci 18–19 (ovdje ništa u appu). Tombstoni za brisanje (sync) — odluka koraka 19. Lokalno `supabase start` traži Docker koji sandbox nema, pa koristim pravi Postgres sa stubom `auth`; razlika zapisana u napomenama.

**Napravljeno:**
- Bez novih npm ovisnosti. `npx supabase init` → `supabase/config.toml` (project_id `ritam`, zadane postavke; auth redirecti za magic link su korak 18) + `supabase/README.md`.
- Migracija `supabase/migrations/20261110135048_init.sql` (ime = verzija na remoteu): `settings`, `schedule_blocks`, `checkins`, `checkin_items`, `rules`, `rule_logs`, `xp_events`, `reports`, `llm_calls`. `id`/`user_id` uuid (`user_id` → `auth.users`, zadano `auth.uid()`, brisanje korisnika briše sve), `timestamptz`, `date`, sati `text` uz `public.is_clock()` CHECK, JSON → `jsonb`, sve domenske vrijednosti i granice iz Zod shema kao CHECK (status, vrsta, 15-min koraci sna, ocjena 1–5, težina 1–3, XP > 0, `ok` = `outcome`, "U redu" se ne premješta, kraj bloka nakon početka osim sna). Isti jedinstveni indeksi kao lokalno.
- Složeni strani ključevi `(checkin_id, user_id)` / `(rule_id, user_id)` — redak ne može pokazivati na tuđi checkin ili zabranu. `rule_logs.checkin_id` → `set null` samo tog stupca.
- RLS na svim tablicama: vlasnik (`(select auth.uid()) = user_id`) za select/insert/update/delete, uloga `authenticated`; `anon` bez prava. `llm_calls`: korisnik samo čita svoje, piše service role (Edge Function).
- `npm run test:supabase` (`scripts/supabase-local-test.sh`): privremeni Postgres (initdb, bez Dockera) + stub `auth` (`supabase/tests/auth-stub.sql`), sve migracije redom, `supabase/tests/schema.sql` — 40-ak provjera: izolacija dva korisnika (čitanje, izmjena, brisanje), pisanje u tuđe ime, anon, CHECK-ovi, jedinstvenost, složeni FK, cascade, RLS na svakoj tablici. Provjereno da neuspjela provjera daje izlazni kod ≠ 0.
- Jest `src/db/supabase-parity.test.ts`: svaki stupac lokalne Drizzle sheme mora postojati u Supabase migracijama (provjereno da pada kad stupac nedostaje).
- **Remote `ritam`:** `init` primijenjen (verzija `20261110135048`), 9 tablica, RLS uključen svugdje; sigurnosni savjetnik bez nalaza. Performance savjetnik: 3 složena FK bez indeksa → nova migracija `20261110140500_fk_indexes.sql` (samo `create index`), lokalno prošla.
- `.env.example` (`EXPO_PUBLIC_SUPABASE_URL` s URL-om projekta, `EXPO_PUBLIC_SUPABASE_KEY` prazan), `.env` u `.gitignore`.
- 10 novih testova (ukupno 454). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (454/454), `npm run test:supabase` ✅. (`expo export` nije potreban — app kod nije mijenjan.)

**Problemi/napomene:**
- **`fk_indexes` još NIJE na remoteu:** prvi pokušaj (tada s `drop index`) je Supabase MCP zadržao na potvrdi korisnika koja nije stigla (nitko ne gleda). Migracija je sada samo dodavanje (bez DROP). Sljedeća sesija: primijeniti je (`apply_migration`, ime `fk_indexes`) i **preimenovati datoteku na verziju koju vrati `list_migrations`** (MCP dodjeljuje vlastiti timestamp). Stari indeksi `checkin_items_checkin_idx` i `rule_logs_checkin_idx` postaju suvišni — ukloniti kad netko može potvrditi.
- Lokalni test koristi pravi Postgres (16) sa stubom `auth`, ne pravi Supabase stack (sandbox nema Docker); remote je Postgres 17. Razlike koje stub ne pokriva: pravi JWT/GoTrue, `storage`, realtime.
- `tasks`, `disruptions`, `quests`, `trackers`, `tracker_entries`, `badges` iz modela koncepta dobivaju migracije sa svojim značajkama (`schedule_blocks.task_id` zasad bez FK).
- `updated_at` postavlja klijent (nema triggera) — sync (19) uspoređuje zadnji `updatedAt`. Brisanje kod synca (tombstoni) je odluka koraka 19.
- Lokalni `user_id` je `local-user` (nije uuid) — sync (19) ga mora preslikati na `auth.uid()` pri prvoj prijavi.

**Pitanja za Bornu:**
44. Supabase MCP traži tvoju potvrdu za `drop index` na remoteu. Smijem li u budućim sesijama ostavljati samo nedestruktivne migracije (bez DROP), a čišćenje suvišnih indeksa raditi kad si prisutan?
45. Tablice iz koncepta koje app još ne koristi (`tasks`, `quests`, `trackers`, `badges`, `disruptions`) dodajem tek s njihovim koracima, ne unaprijed. Odgovara li?

**Sljedeće:** korak 18 — Supabase klijent + auth (`@supabase/supabase-js`, `EXPO_PUBLIC_SUPABASE_URL/KEY`, email magic link iza feature flaga). Prije toga: primijeniti `fk_indexes` na remote i preimenovati datoteku (vidi napomene).

## 2026-11-10 12:43 · Korak 16b — Napredak: dnevni rezultat
**Plan (recenziran prije koda):**
1. Grana `wip/korak-16b`; bez novih ovisnosti i bez migracije (rezultat se izvodi iz postojećih tablica, ne sprema se).
2. Čisto `src/core/progress/score.ts`: `dayScore(stats)` → 0–100 i dijelovi — **plan** (udio odrađenog, djelomično = pola), **zabrane** (poštovane po težini 1–3), **san** (krevet unutar ±30 min od cilja = puno, linearno do 0 na 2 h odstupanja). Dio bez podataka ne ulazi (koncept: "što se ne bilježi, ne ulazi"); prisutni dijelovi jednake težine; ništa → `null`. `DayStats` dobiva odstupanje kreveta i težine zabrana. Testovi.
3. Čisto `src/core/progress/compare.ts`: `progressOverview(scores, day)` → danas (rezultat, konačan ili "u tijeku"), naspram jučer i istog dana prošli tjedan (razlika + trend bolje/slično/slabije, prag 5 bodova), prosjek zadnjih 7 dana vs 7 prije, osobni rekordi (dan; tjedan pon–ned i kalendarski mjesec kao prosjek, samo kad je ocijenjeno barem pola razdoblja; najduži streak), je li danas novi rekord dana. Testovi.
4. Dijagnoza (16) prelazi na rezultat: `dayTrend` koristi `dayScore` umjesto privremenog `dayBalance` (koji se briše), a Napredak dobiva redak "Rezultat dana" danas vs jučer. Postojeći testovi prilagođeni.
5. Repo `listDayScores(db, user, through)` — jednim čitanjem svih blokova, upita, zabrana i postavki: rezultat za svaki dan s ispunjenim večernjim upitom + trenutni dan upita (privremeno, dok upit nije ispunjen). Test nad Node SQLite-om.
6. UI `src/features/progress/`: `useDayScore(checkinDay)` (osvježava se kao `useProgress`) i **DayScoreCard** na Danas ispod XP trake — veliki broj, strelica trenda (bez crvenog), "+N nego jučer", isti dan prošli tjedan, 7 dana vs 7 prije, rekord; prazno stanje kad još nema rezultata.
7. i18n HR/EN (`score.*`, redak dijagnoze) + pristupačnost (jedna oznaka kartice).
8. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = rezultat 0–100 iz plana, zabrana i sna (2), usporedbe jučer / isti dan prošli tjedan / 7 vs 7 / rekordi (3), prikaz sa strelicom na Danas (6); `src/core/progress/` čisto s testovima (2, 3). Trackeri (31b), graf 30 dana i toplinska karta (37c), mjesec/godina vs prošli i streak boljih tjedana (36/37) nisu ovaj korak. Rezultat se ne sprema u bazu (izvedeno, kao XP razina) — `reports.stats` već nosi statistiku dana. Odluke u izvedbi (jednake težine dijelova, linearni pad za san, prag 5 bodova, "barem pola razdoblja" za rekord tjedna/mjeseca, prikaz današnjeg rezultata "u tijeku") → pitanja za Bornu. Zamjena privremenog trenda u dijagnozi je bila najavljena u koraku 16.

**Napravljeno:**
- Bez novih ovisnosti, bez migracije; rezultat se ne sprema (izveden iz blokova, upita, zabrana i jutarnje prijave).
- Čisto `src/core/progress/score.ts`: `dayScore` → 0–100 + dijelovi **plan** (djelomično = pola), **zabrane** (poštovane po težini 1–3), **san** (krevet ±30 min od cilja = puno, linearno do 0 na 2 h odstupanja). Nezabilježen dio ne ulazi; prisutni dijelovi jednake težine; ništa → bez rezultata. `DayStats` dobio `rules.activeWeight/keptWeight` i `sleep.deviationMinutes`.
- Čisto `src/core/progress/compare.ts`: `progressOverview(dani, dan, najduži niz)` → danas (konačan / u tijeku), naspram jučer i istog dana prošli tjedan (razlika + trend, prag **5 bodova**), prosjek zadnjih 7 dana vs 7 prije (samo ocijenjeni dani), rekordi (dan; tjedan pon–ned i kalendarski mjesec kao prosjek, tek s barem pola ocijenjenih dana; najduži niz), `isDayRecord`.
- Dijagnoza (16): trend "bolje / slično / slabije" sada prema dnevnom rezultatu (privremeni `dayBalance` obrisan), Napredak ima prvi redak **Rezultat dana** (danas vs jučer). Verzija pravila `local-day-v2`.
- Repo `listDayScores(db, user, dan)` — jedno čitanje u transakciji: rezultat za svaki dan s ispunjenim večernjim upitom + današnji dan upita "u tijeku"; dani bez upita ne ulaze (statusi nisu potvrđeni).
- UI: `useDayScore` (osvježava se kao `useProgress`) i **DayScoreCard** na Danas ispod XP trake — veliki broj /100, strelica i "+N" naspram jučer (bez crvenog), oznaka "U tijeku · konačan nakon večernjeg upita", jučer, isti dan prošli tjedan, prosjek 7 dana (7 prije, sa strelicom), "Novi osobni rekord dana!" ili "Rekord dana: N"; prazno stanje s objašnjenjem; jedna a11y oznaka cijele kartice.
- i18n HR/EN (`score.*`, `diagnosis.metric.score`, `diagnosis.value.score`).
- 18 novih testova (ukupno 444). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (444/444), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox): izgled kartice, osvježavanje nakon kvačice i upita.
- Današnji rezultat je "u tijeku" dok upit nije ispunjen — neodrađeni (još planirani) blokovi se broje kao neodrađeni, pa je ujutro nizak i raste kvačicama.
- Rekord tjedna/mjeseca i najduži niz se računaju, ali se na Danas prikazuje samo rekord dana; prikaz ostalih (Profil, graf 30 dana, toplinska karta) je korak 37c. Mjesec vs prošli mjesec, godina i streak boljih tjedana su koraci 36/37.
- Supabase (17): rezultat se ne sprema, nema nove tablice.

**Pitanja za Bornu:**
39. Dnevni rezultat = prosjek prisutnih dijelova (plan, zabrane, san) s **jednakim težinama**; zabrane se važu težinom 1–3. Želiš li drukčije omjere (npr. plan 50 %, zabrane 30 %, san 20 %)?
40. San: krevet unutar ±30 min = puni bodovi, zatim **linearno do 0 na 2 h** kašnjenja/ranijeg odlaska. Odgovara li, ili radije "sve ili ništa" kao kod XP-a?
41. Prag trenda je **5 bodova** (i na Danas i u dijagnozi; dijagnoza je prije koristila 10 postotnih bodova privremene mjere). Odgovara li?
42. Rekord tjedna/mjeseca vrijedi tek kad je ocijenjeno barem pola dana razdoblja (4/7, 15–16/30–31). Odgovara li?
43. Na Danas se prikazuje današnji rezultat "u tijeku" od jutra. Želiš li umjesto toga do večernjeg upita vidjeti jučerašnji konačni rezultat?

**Sljedeće:** korak 17 — Supabase shema (`supabase/migrations/` za sve tablice uključujući `reports` i nove stupce `settings`, RLS vlasnik, `config.toml`; na remote tek kad prođe lokalno).

## 2026-11-10 10:43 · Korak 16 — Dnevna dijagnoza (lokalna)
**Plan (recenziran prije koda):**
1. Grana `wip/korak-16`; bez novih ovisnosti. Migracija `0003_reports`: tablica `reports` po modelu iz punog koncepta — `period` (day/week/month/year), `period_start`, `sections` (JSON po dijelovima dijagnoze), `stats` (JSON), `prompt_version`, `suggestion`, `suggestion_accepted`, `helpful`, `feedback_comment`; jedinstveni indeks (korisnik, period, početak). Zod shema u `src/core/domain/report.ts` + test migracije.
2. Čisto `src/core/diagnosis/day-stats.ts`: `dayStats(input)` → plan (blokovi bez sna: ukupno, gotovo, djelomično, nije/premješteno, otvoreno, udio odrađenog), zabrane (vrijedile, poštovane, prekršene + okidači), san (iz jutarnje prijave: trajanje, krevet unutar ±30 min od cilja), XP dana, ocjena, streak, komentari stavki. Testovi.
3. Čisto `src/core/diagnosis/day-diagnosis.ts`: `buildDayDiagnosis(today, yesterday)` → sekcije redom koncepta: **Ukratko** (rečenica + trend bolje/isto/lošije/prvi dan, naspram jučer), **Napredak** (redovi metrika danas vs jučer), **Pohvale**, **Što smo primijetili** (komentari, okidači, premješteno, doba dana propusta), **Veliki problemi** (iskreno, bez osude), **Ideje za napredak** (najviše jedna mala ideja). Retci su ključevi + parametri (prevode se pri prikazu, HR/EN), ne gotov tekst. Uvijek barem jedna pohvala. Testovi.
4. Repo `src/db/repos/reports.ts`: `getReport`, `generateDayReport(db, user, date)` — čita podatke dana i jučer u jednoj transakciji, računa i upserta `reports` (period `day`; ponovno spremanje upita osvježi sekcije, a `helpful`/`feedback_comment` ostaju). Testovi nad Node SQLite-om.
5. UI `src/features/diagnosis/`: `DayDiagnosisView` (šest sekcija, trend strelica + boja bez crvenog za "lošije", brojevi po jeziku). Ekran potvrde upita postaje: +XP → dijagnoza → "Što imaš sutra?" / Zatvori (koncept: dijagnoza, pa sutra). Kartica upita kad je ispunjen dobiva "Dijagnoza dana" (modal s pohranjenim izvještajem).
6. i18n HR/EN (`diagnosis.*`) + pristupačnost (naslovi sekcija kao header, oznake trenda).
7. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = struktura dijagnoze iz koncepta (3, 5), samo statistika dana + usporedba s jučer, bez LLM-a (2, 3), spremanje u `reports` s `period = day` (1, 4). Dnevni rezultat 0–100, isti dan prošli tjedan, 7 vs 7 dana i rekordi su korak 16b — ovdje trend "bolje/isto/lošije" koristi jednostavan omjer (odrađeni plan + poštovane zabrane) naspram jučer, a 16b ga zamijeni pravim rezultatom. Gumbi Pomoglo / Nije pomoglo, prethodne dijagnoze u kontekstu i "odbijeni prijedlog 2 tjedna" su korak 31 (LLM) — stupci postoje, UI ne. Arhiva dijagnoza na Profilu je 37c. Ton: činjenice pa tumačenje, kritika uvijek s idejom, bez posramljivanja i bez crvenog.

**Napravljeno:**
- Bez novih ovisnosti. Migracija `0003_reports`: tablica `reports` po modelu iz punog koncepta (`period`, `period_start`, `sections` i `stats` kao JSON, `prompt_version`, `suggestion`, `suggestion_accepted`, `helpful`, `feedback_comment`), jedinstveni indeks (korisnik, period, početak). Zod `reportSchema` u `src/core/domain/report.ts`.
- Čisto `src/core/diagnosis/day-stats.ts`: `dayStats` — plan bez sna (gotovo, djelomično = pola, nije, premješteno, otvoreno, udio), zabrane (poštovane / prekršene s okidačem, teže prve), san iz jutarnje prijave (trajanje, krevet ±30 min od cilja), XP dana, ocjena, streak, komentari Djelomično/Nije, propušteni blokovi; `dayBalance` (privremena mjera dana za trend).
- Čisto `src/core/diagnosis/day-diagnosis.ts`: `buildDayDiagnosis(danas, jučer)` → **Ukratko** (trend bolje/slično/slabije/prvi dan + rečenica), **Napredak** (plan, zabrane, san, XP, ocjena, niz — danas vs jučer, strelica; san neutralan), **Pohvale** (1–3, uvijek barem jedna), **Što smo primijetili** (komentari, okidači, propusti navečer/ujutro, premještanja, ocjena koja se ne slaže s planom), **Veliki problemi** (manje od pola plana, prekršene zabrane, < 6 h sna), **Ideje za napredak** (točno jedna mala, prema najvećem problemu). Retci su tipizirani i18n ključevi (`DIAGNOSIS_LINE_KEYS`) + parametri; `parseDayDiagnosis` za čitanje iz baze.
- Repo `generateDayReport` (jedna transakcija: dan + jučer, upsert u `reports`, `prompt_version = local-day-v1`, `suggestion` = ključ ideje; ponovno spremanje upita osvježi sekcije, `helpful`/komentar ostaju) i `getReport`. Jučer se uspoređuje samo kad je jučerašnji upit ispunjen.
- UI `src/features/diagnosis/`: `DayDiagnosisView` (šest kartica redom iz koncepta, trend strelica, bez crvenog), `DiagnosisModal`, `useDayReport` (ako dijagnoze nema — npr. upit od prije — napravi se iz spremljenih podataka). Ekran nakon upita: +XP → **Dijagnoza dana** → "Što imaš sutra?" / Gotovo. Kartica ispunjenog upita na Danas ima **Dijagnoza dana**. Greška dijagnoze ne ruši spremanje upita.
- i18n HR/EN (`diagnosis.*`, `evening.card.diagnosis`, `evening.done.diagnosisTitle`) + test da svaki redak, trend i metrika postoje u oba jezika.
- 23 nova testa (ukupno 426). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (426/426), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox): izgled kartica dijagnoze, dugi komentari, prijelaz na "Što imaš sutra?".
- Trend koristi privremenu mjeru (odrađeni plan + poštovane zabrane; ±10 postotnih bodova naspram jučer). Korak 16b je zamjenjuje dnevnim rezultatom 0–100 i dodaje isti dan prošli tjedan, 7 vs 7 dana i rekorde.
- Pomoglo / Nije pomoglo, prethodne dijagnoze i pravilo "odbijeni prijedlog 2 tjedna" su korak 31 (stupci već postoje). Arhiva na Profilu je 37c.
- Supabase shema (korak 17) mora dobiti i tablicu `reports`.

**Pitanja za Bornu:**
37. Dok ne dođe dnevni rezultat (16b), "bolje / slično / slabije nego jučer" računa se iz udjela odrađenog plana i poštovanih zabrana (razlika ≥ 10 postotnih bodova). Odgovara li kao privremeno rješenje?
38. Lokalna dijagnoza uvijek nudi točno jednu malu ideju (npr. "Sutra planiraj jedan blok manje…", "Večeras 15 min ranije u krevet"). Želiš li da se ista ideja ne ponavlja više dana zaredom već sada, ili to ostaje za LLM dijagnozu (korak 31)?

**Sljedeće:** korak 16b — napredak: dnevni rezultat 0–100 (plan, zabrane, san), usporedba s jučer i istim danom prošli tjedan, 7 dana vs 7 prije, osobni rekordi; rezultat sa strelicom trenda na Danas.

## 2026-11-10 08:43 · Korak 15 — XP traka + streak u UI-ju
**Plan (recenziran prije koda):**
1. Grana `wip/korak-15`; bez novih ovisnosti i bez migracije (sve izvedeno iz `xp_events` i `checkins`).
2. Čisto `src/core/gamification/level.ts`: krivulja iz punog koncepta (level 2 = 100 XP, svaki sljedeći korak ~15 % više, zaokruženo na 5) → `xpForLevelStep(level)`, `levelProgress(totalXp)` = { level, xpIntoLevel, xpForNext, fraction }. Samo računanje za traku — otključavanja, level-up animacija i nagrade ostaju korak 32. Testovi.
3. Čisto `progressSummary(events, checkins, today)` → { totalXp, todayXp, level…, streak } (koristi postojeće `totalXp`, `xpForDate`, `mainStreak`). Testovi.
4. Repo `listEveningCheckins(db, user)` (datum, vrsta, ocjena) — test nad Node SQLite-om.
5. `src/features/progress/`: mali store `notifyProgressChanged()` + `useProgress(today)` (učitava XP eventove i upite; osvježava se na promjenu, na vanjsku promjenu blokova i pri fokusu taba). Okidači: kvačica na timelineu, spremanje večernjeg upita i jutarnje prijave.
6. UI: **XpStreakBar** (kompaktno) na vrhu Danas — razina, traka do sljedeće razine, "+N XP danas", streak s oznakom je li današnji upit već ubrojen; **ProgressCard** na Profilu — ukupni XP, razina + traka, XP danas, trenutni i najduži streak. Bez kazni i bez crvenog: streak 0 → poticajna poruka.
7. i18n HR/EN (`progress.*`) + pristupačnost (`progressbar` s `accessibilityValue`, oznake brojeva).
8. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = XP traka i streak na Danas (6) i Profilu (6). Traci treba cilj — koncept definira krivulju razina (level 2 = 100 XP, +15 %) i "izvedeno, ne spremljeno", pa ju koristim samo za prikaz; otključavanja i level-up su korak 32 (faza 3) i ne diram ih. Prikaz broja razine već u fazi 1 je moja odluka u izvedbi → pitanje za Bornu. Freeze tokeni (korak 34) i streakovi zabrana (28) nisu ovaj korak. Avatar/orb (33) nije ovaj korak.

**Napravljeno:**
- Bez novih ovisnosti, bez migracije.
- Čisto `src/core/gamification/level.ts`: krivulja iz koncepta — koraci 100, 115, 130, 150, 175… XP (×1,15, zaokruženo na 5); `xpForLevelStep`, `levelProgress(totalXp)` → razina, XP unutar razine, XP do sljedeće, udio trake. Samo prikaz; otključavanja i level-up su korak 32.
- Čisto `progressSummary(events, checkins, today, checkinDay)` → ukupni XP, XP danas, razina, glavni streak. Streak se računa prema **danu upita** (iza ponoći jučer), da upit ispunjen u 00:30 ne izgleda neubrojen.
- Repo `listEveningCheckins` (datum, vrsta, ocjena; samo večernji, uzlazno).
- `src/features/progress/`: `useProgress` (osvježava se na `notifyProgressChanged()`, na Gotovo iz obavijesti preko `useBlocksVersion` i pri fokusu taba — tabovi ostaju montirani); okidači u kvačici/uređivanju/brisanju bloka, spremanju večernjeg upita i jutarnje prijave.
- **XpStreakBar** na vrhu Danas: "Razina N", "Niz: N", traka, "+N XP danas", "X / Y XP do razine N+1", poticajna poruka (ubrojeno / ispuni upit / upit pokreće novi niz — bez kazni i bez crvenog).
- **ProgressCard** na Profilu (sekcija "Napredak"): razina + ukupni XP, veća traka, tri broja (XP danas, Dani zaredom, Najduži niz), ista poruka; brojevi formatirani po jeziku.
- `src/ui/progress-bar.tsx` (statična traka, `accessibilityRole="progressbar"` s vrijednošću). i18n HR/EN (`progress.*`, `profile.progress`) bez plural oblika ("Niz: 5", "Dani zaredom").
- 12 novih testova (ukupno 403). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (403/403), `expo export --platform android` ✅ (4.5 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox): izgled trake, osvježavanje pri prelasku na Profil.
- Traka je statična; animacija punjenja i level-up su koraci 32/35. Freeze tokeni (34) još ne utječu na streak.
- Odluka u izvedbi: broj razine se prikazuje već sada (koncept stavlja levele u fazu 3) — traci treba cilj, a krivulja je iz koncepta.

**Pitanja za Bornu:**
35. XP traka pokazuje napredak do sljedeće razine ("Razina 3", krivulja iz koncepta: 100 XP, pa +15 % po razini). Odgovara li da se razina vidi već u fazi 1, ili želiš traku bez broja razine dok ne dođu otključavanja (korak 32)?
36. Streak se zove "Niz" u HR UI-ju ("Niz: 5", "Dani zaredom"). Želiš li ostaviti engleski "streak" i u hrvatskom?

**Sljedeće:** korak 16 — dnevna dijagnoza (lokalna): na kraju upita struktura dijagnoze (Ukratko, Napredak, Pohvale…) iz statistike dana i usporedbe s jučer, spremanje u `reports`.

## 2026-11-10 06:43 · Korak 14 — Jutarnji brief
**Plan (recenziran prije koda):**
1. Grana `wip/korak-14`; bez novih ovisnosti i bez migracije (`checkins` već ima `kind: morning`, `sleepStart`, `wakeTime`; jedinstveni indeks jedan jutarnji po danu).
2. Čisto u `src/core/checkin/morning.ts`: `createMorningDraft(settings, date, saved)` (prijava sna unaprijed popunjena: zaspao = ciljani krevet prethodne večeri, probudio = buđenje tog dana — "dva taba": po potrebi pomakni, pa Spremi); `sleepDurationMinutes` (preko ponoći); `isMorningDraftValid`; `morningXpAwards` (krevet ±30 min od cilja → 20 XP, postojeći `xpForBedtime`; buđenje bez snooze se ne može znati → ne dodjeljuje se); `greetingFor(minutes)` (jutro / dan / večer); `briefSummary(blocks, nowMinutes)` (broj blokova bez sna, broj zadataka, prvi sljedeći blok). Testovi.
3. Repo `getMorningCheckin` / `saveMorningCheckin` (jedna sinkrona transakcija: upsert jutarnjeg checkina, XP sna zamijeni se pri ponovnom spremanju, `mood` ostaje `null` — raspoloženje se ne prati). Testovi nad Node SQLite-om.
4. Otvaranje: dodir jutarnje obavijesti → `requestMorningBrief()` (isti mehanizam kao večernji upit); na Danas i kartica "Jutarnji brief" dok jutarnja prijava nije spremljena (da se brief može otvoriti i bez obavijesti).
5. UI `src/features/morning/`: modal — pozdrav + sat i datum; prijava sna (Zaspao / Probudio `ClockStepper`, trajanje sna, Spremi → +XP; spremljeno → prikaz + Uredi); raspored dana kao vodoravne kartice koje se listaju (vrijeme, naziv, vrsta, "2/5"; prazno → poruka); gumbi **Prilagodi** (zatvori brief → timeline Danas za uređivanje) i **Kreni** (kratki fade "Dan počinje", pa zatvori; prava animacija je korak 35).
6. i18n HR/EN + pristupačnost (oznake steppera, kartica, live region za XP).
7. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = ekran iz notifikacije (4), pozdrav (2, 5), prijava sna u dva taba (2, 3, 5), kartice dana (5), Prilagodi / Kreni (5). Puni koncept prijave ima i "Kako se osjećaš 1–5?", ali Borna je 2026-11-09 odlučio da se **raspoloženje ne prati** → izostavljeno. Prilagodba rasporeda lošem snu je korak 29, izbor sadržaja jutarnje obavijesti (broj blokova, streak…) u postavkama nije ovaj korak — tekst obavijesti ostaje općenit (pitanje). XP za krevet na vrijeme je iz tablice koncepta (nije nova odluka). Kartica na Danas je ulaz za testiranje bez obavijesti — kad se skriva, pitanje za Bornu.

**Napravljeno:**
- Bez novih ovisnosti, bez migracije (jutarnji checkin već postoji u shemi, jedan po danu).
- Čisto `src/core/checkin/morning.ts`: `targetBedtimeFor` (krevet prethodne večeri prema buđenju tog dana, vikendom vikend), `createMorningDraft` (prijava unaprijed popunjena iz ciljeva ili spremljene prijave), `sleepDurationMinutes` (preko ponoći), `isMorningDraftValid`, `morningXpAwards` (krevet ±30 min od cilja → 20 XP; bez kazne), `greetingFor` (04–12 jutro, 12–18 dan, inače večer), `briefBlocks` / `briefSummary` / `briefStartIndex` (blokovi bez sna, broj blokova i zadataka, prvi neriješeni trenutni/sljedeći blok).
- Repo `getMorningCheckin` / `saveMorningCheckin` (jedna transakcija; ponovno spremanje ažurira isti red i zamjenjuje XP sna; `mood` ostaje `null`). Jutarnja prijava ne utječe na glavni streak.
- Dodir jutarnje obavijesti → `requestMorningBrief()` → brief se otvori na Danas čim su podaci učitani.
- `src/features/morning/`: **MorningBrief** (modal) — pozdrav prema dobu dana + vrijeme i datum, sažetak ("Blokova danas: 4 · zadataka: 2. Prvi: Posao u 09:00."), **prijava sna** (Zaspao / Probudio, trajanje, Spremi → +XP; spremljeno → sažetak + Uredi), **kartice dana** (vodoravno listanje sa snapom, od trenutnog/sljedećeg bloka, "2/5", točkice, prazno stanje), **Prilagodi** (zatvori → timeline Danas) i **Kreni** (kratki fade "Dan počinje", poštuje "smanji pokrete", pa zatvori). **MorningCard** na Danas dok san nije prijavljen.
- i18n HR/EN (`morning.*`), pristupačnost (oznake kartica "1 od 5…", live region za XP, hint za Prilagodi).
- 25 novih testova (ukupno 391). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (391/391), `expo export --platform android` ✅ (4.5 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox): listanje kartica i početna pozicija, fade "Dan počinje", otvaranje iz obavijesti.
- Raspoloženje se ne pita (odluka 2026-11-09), iako ga puni koncept spominje u jutarnjoj prijavi.
- "Buđenje bez snooze" (+10 XP iz tablice) app ne može znati → ne dodjeljuje se.
- Tekst jutarnje obavijesti je i dalje općenit; izbor sadržaja (broj blokova, prvi blok, streak) u postavkama nije bio dio koraka.
- Prilagodba rasporeda lošem snu je korak 29; prava animacija "Dan počinje" korak 35.

**Pitanja za Bornu:**
32. Kartica "Jutarnji brief" na Danas vidi se cijeli dan dok san nije prijavljen. Želiš li da nestane nakon podneva (ili nakon nekog sata), ili da ostane?
33. Treba li jutarnja obavijest već sada nositi sadržaj dana ("Danas 4 bloka i 2 zadatka. Prvi: posao u 9:00.") — to je dio "biraš što sadrži" iz koncepta; mogu to dodati kao mali korak (bez postavki, fiksan sadržaj)?
34. XP za krevet na vrijeme (20) se dodjeljuje kroz jutarnju prijavu (zaspao unutar ±30 min od cilja). Odgovara li?

**Sljedeće:** korak 15 — XP traka + streak u UI-ju (Danas i Profil).

## 2026-11-10 00:43 · Korak 13c — Postavke i onboarding: dorade
**Plan (recenziran prije koda):**
1. Grana `wip/korak-13c`. Migracija `0002_settings_refinements`: `settings` + `weekend_wake_time` (NULL = isto kao radni dan), `morning_notif_enabled` / `evening_notif_enabled` / `wind_down_notif_enabled` (default 1); `language` smije biti `system`. Zod shema i Drizzle prate; test migracije nad Node SQLite-om.
2. Čisto (`src/core/schedule/wake.ts` ili `onboarding`): `isWeekend(date)` (sub/ned), `wakeTimeFor(settings, date)`, `bedtimeBefore(settings, date)` (krevet večer prije dana = buđenje tog dana − sati sna), `weekendWakeWarning` (razlika > 60 min, preko ponoći ispravno). Testovi.
3. Okidači: horizont **7 dana** (`DEFAULT_SCHEDULE_DAYS = 7`, 7 × 3 = 21 ≤ 64); isključene vrste se ne zakazuju (i otkazuju); wind-down večeri prije vikend-dana računa se iz vikend buđenja; jutarnja obavijest vikendom pomaknuta za razliku vikend − radni dan buđenja (zadana jutarnja = buđenje). Podsjetnici blokova: isti horizont 7 dana, budžet ostaje 64 − dnevne − 4. Testovi.
4. Jezik: `settings.language: system | hr | en`; app pri pokretanju primjenjuje spremljenu preferenciju; Profil sprema izbor u settings (trajno). Onboarding nudi i "Jezik uređaja".
5. Onboarding: **0–3 zabrane** (korak se može preskočiti bez zabrane); korak sna dobiva vikend buđenje (zadano = radni dan) + upozorenje kad je razlika > 1 h.
6. Profil: prekidač za svaku od tri dnevne obavijesti (sprema + resync), vikend/radni dan buđenje; **kartica "Obavijesti su isključene" s gumbom "Otvori postavke"** (`Linking.openSettings`) kad je dopuštenje odbijeno — na Profilu i na Danas.
7. Doba dana prema buđenju: zora = buđenje → +3 h, dan do večeri, večer = krevet − 5 h (zadano 07:00 / 8 h → zora 07–10, dan 10–18, večer od 18; sada je fiksno 05/09/18); prije buđenja = večer. Theme provider čita postavke. Testovi.
8. Privremena ikona/splash (narančasti orb na tamnoj pozadini, PNG generiran skriptom), `app.json` boje. i18n HR/EN za sve. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji koraka: vikend buđenje + upozorenje > 1 h (1, 2, 5), `language: system` (1, 4), 0–3 zabrane (5), prekidači tri dnevne obavijesti (1, 3, 6), horizont 7 dana (3), kartica za odbijeno dopuštenje (6), doba dana prema buđenju (7), ikona/splash (8). Odluka u izvedbi (nije Bornova): vikend = subota i nedjelja; jutarnja obavijest vikendom se pomiče s buđenjem, a wind-down prati buđenje sljedećeg dana — zapisati kao napomenu/pitanje. Granica večeri (krevet − 5 h) je moja pretpostavka da zadane vrijednosti ostanu slične — pitanje za Bornu. Prekidač za podsjetnike blokova nije dio koraka (pitanje 28 otvoreno). Korak je velik: radim redom 1→8 i commitam nakon svake cjeline; ako ponestane budžeta, nastavak na `wip/korak-13c`.

**Napravljeno:**
- Bez novih ovisnosti. Migracija `0002_settings_refinements`: `settings` + `weekend_wake_time` (NULL = kao radni dan) i `morning_notif_enabled` / `evening_notif_enabled` / `wind_down_notif_enabled` (zadano uključeno); `language` sada `system | hr | en`. Test migracije nad postojećim redom postavki.
- Čisto `src/core/schedule/wake.ts`: vikend = subota i nedjelja, `wakeTimeFor`, `bedtimeOn` (krevet prati buđenje *sljedećeg* dana), `wakeShiftMinutes` (najkraćim putem preko ponoći), `weekendWakeWarning` (> 60 min).
- Okidači: horizont **7 dana** (21 dnevna obavijest; podsjetnici blokova dobivaju 64 − 21 − 4 = 39 mjesta, isti horizont); isključene vrste se ne zakazuju, a već zakazane se otkažu; jutarnja vikendom pomaknuta za razliku vikend − radni dan; wind-down se računa po noći iz buđenja sljedećeg dana (petak i subota navečer prate vikend buđenje, ispravno i iza ponoći).
- Onboarding: jezik nudi "Jezik uređaja" (zadano); korak sna ima buđenje radnim danom i vikendom (vikend prati radni dan dok se ne promijeni) + upozorenje > 1 h + krevet za petak/subotu; zabrane **0–3** (korak se može preskočiti).
- `features/settings`: zajedničko stanje postavki (`loadSettings`, `updateSettings`, `useSettings`) — učitavanje/spremanje primijeni jezik i granice doba dana, spremanje ponovo zakaže obavijesti. Jezik je sada trajno spremljen (i `system`).
- Profil (`features/profile`): jezik, buđenje radni dan / vikend s upozorenjem, **prekidač za svaku od tri dnevne obavijesti** (s vremenom, vikend jutro posebno). Sve se sprema odmah.
- **Kartica "Obavijesti su isključene"** s gumbom **Otvori postavke** (`Linking.openSettings`) na Danas i Profilu kad je dopuštenje odbijeno; sync javlja stanje dopuštenja pri svakoj provjeri (i po povratku iz postavki).
- **Doba dana prema buđenju:** zora = buđenje → +3 h, dan do 5 h prije kreveta, zatim večer (07:00 / 8 h → 07–10 / 10–18 / 18+); radi i preko ponoći; vikendom prema vikend buđenju. Dok nema postavki, stare fiksne granice.
- "Što imaš sutra?" slaže termine od sutrašnjeg buđenja (vikendom vikend vrijeme).
- **Privremena ikona i splash:** narančasti orb na tamnoj pozadini (`scripts/generate-placeholder-icons.py`, Pillow); iOS koristi `icon.png` (uklonjen template `expo.icon`), Android adaptive i splash na `#0B0B10`. `ClockStepper` premješten u `src/ui`.
- 14 novih testova (ukupno 366). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (366/366), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox): Switch, kartica dopuštenja i povratak iz postavki, nova ikona/splash (treba novi dev build da se vide ikona i splash).
- Odluke u izvedbi (moje, ne Bornove): vikend = subota i nedjelja; jutarnja obavijest se vikendom pomiče za istu razliku kao buđenje; večernji upit ostaje isto vrijeme svaki dan; večer počinje 5 h prije kreveta.
- Vremena jutarnje/večernje obavijesti i sati sna se zasad mijenjaju samo u onboardingu (Profil ima buđenje i prekidače).
- Supabase shema (korak 17) mora pratiti nove stupce `settings`.

**Pitanja za Bornu:**
29. Vikendom se jutarnja obavijest pomiče zajedno s buđenjem (npr. 07:00 → 09:00), a večernji upit ostaje isti. Odgovara li, ili želiš i večernji upit vikendom drukčije?
30. Večer (tamniji gradijent) počinje 5 h prije kreveta (uz 23:00 krevet = 18:00). Odgovara li ta granica?
31. Treba li u Profilu i uređivanje vremena obavijesti i sati sna (zasad samo u onboardingu)?

**Sljedeće:** korak 14 — jutarnji brief (ekran iz notifikacije: pozdrav, prijava sna, kartice dana, Prilagodi / Kreni).

## 2026-11-09 22:43 · Korak 13b — Podsjetnici blokova
**Plan (recenziran prije koda):**
1. Grana `wip/korak-13b`; bez novih ovisnosti i bez migracije.
2. Čisto u `src/core/notifications/block-reminders.ts`: id podsjetnika `block:<blokId>@<dan>T<HH:MM>` (promjena termina → novi id), odgoda `snooze:<blokId>`; `upcomingBlockReminders(blocks, now, limit)` — samo `planned`, sve vrste osim sna, okida na početku bloka, strogo poslije `now`, sortirano, unutar budžeta; `blockReminderBudget` = 64 − dnevni okidači − rezerva za odgode; `SNOOZE_MINUTES = 15`, `snoozeFireAt`; `planBlockReschedule` (otkaži zastarjele, zakaži nedostajuće; odgode blokova koji više nisu planirani se otkazuju); `blockActionEffect(block, action)` → označi gotovo / odgodi / otvori blok / ništa (blok obrisan ili već riješen). Testovi.
3. Repo `listBlocksBetween(db, user, from, to)` (+ test) za horizont zakazivanja (isti kao dnevne obavijesti, 3 dana).
4. Feature `sync.ts`: zajednički `NotificationRequest` (kategorija, kanal), `syncBlockReminders` kroz isti `NotificationScheduler` adapter, Android kanal `blocks`; `expoScheduler` postavlja `categoryIdentifier`. Testovi s lažnim schedulerom.
5. `notifications-sync`: uz dnevne zakaže i podsjetnike; odgovori — Gotovo → `setBlockStatus(done)` (XP odmah, isti put kao kvačica) + makni obavijest; Odgodi → nova obavijest za 15 min; Iskrslo i dodir → otvori app na Danas s uređivačem tog bloka (puni "Iskrslo" flow je korak 27). Danas se osvježi (store promjena blokova).
6. Ponovno zakazivanje nakon svake promjene blokova (timeline, upit, "Što imaš sutra?").
7. i18n HR/EN (tekst podsjetnika, kanal), provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = obavijest na početku svakog bloka osim sna (2, 4, 5), Gotovo = status + XP (2, 5 — `setBlockStatus` već ne duplicira XP s upitom), Odgodi 15 min (2, 5), Iskrslo otvara app (5), zakazivanje uz dnevne unutar iOS limita (2, 4). Akcije zasad otvaraju app (`opensAppToForeground: true`) jer obrada u pozadini dok je app ugašen nije pouzdana bez dev builda za provjeru — napomena/pitanje. Horizont ostaje 3 dana (7 dana je korak 13c). Isključivanje podsjetnika u Profilu nije u ovom koraku.

**Napravljeno:**
- Bez novih ovisnosti, bez migracije.
- Čisto u `src/core/notifications/block-reminders.ts`: id `block:<blokId>@<dan>T<HH:MM>` i odgoda `snooze:<blokId>`; `needsReminder` (planiran, nije san); `upcomingBlockReminders` (početak bloka, strogo poslije sada, sortirano, do budžeta); `blockReminderBudget` (64 − dnevne − rezerva 4 za odgode); `planBlockReschedule` (zastarjeli podsjetnici i odgode riješenih blokova se otkazuju; dnevne i tuđe se ne diraju); `SNOOZE_MINUTES = 15`, `snoozeFireAt`; `blockActionEffect` (Gotovo/Odgodi samo za planiran blok, Iskrslo otvara blok, obrisan blok → ništa). `localDateTime` iz `triggers.ts` je izvezen.
- Repo `listBlocksBetween(db, user, from, to)`.
- `features/notifications/sync.ts`: zajednički `NotificationRequest` (kanal + kategorija akcija), `syncBlockReminders`, `scheduleSnooze` (zamjenjuje prethodnu odgodu bloka), `cancelBlockReminders`; Android kanal `blocks` (HIGH); `expoScheduler` postavlja `categoryIdentifier`.
- `syncNotificationsNow`: uz dnevne zakazuje podsjetnike za blokove od danas do +2 dana (isti horizont), unutar ostatka limita iOS-a; bez dopuštenja otkazuje i njih; poziv dok sync traje pokreće još jedan prolaz (promjena blokova se ne gubi).
- Akcije: **Gotovo** → `setBlockStatus(done)` (isti put kao kvačica: status + XP u transakciji, upit ne duplicira) + osvježi Danas/upit + resync; **Odgodi** → nova obavijest za 15 min; **Iskrslo** → app se otvori na Danas s uređivačem tog bloka (ako je blok danas). Dodir podsjetnika samo otvara app. Obavijest se nakon akcije miče iz centra obavijesti.
- Ponovno zakazivanje nakon svake promjene blokova: timeline (dodaj/uredi/obriši/kvačica), spremanje upita, "Što imaš sutra?".
- i18n HR/EN (`notifications.block.*`, `notifications.channel.blocks`).
- 18 novih testova (ukupno 352). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (352/352), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju (sandbox). Akcije zasad **otvaraju app** (`opensAppToForeground: true`) jer obrada u pozadini dok je app ugašen nije pouzdana bez provjere na dev buildu; Gotovo/Odgodi bi idealno radili bez otvaranja — provjeriti na uređaju (pitanje 27).
- Iskrslo za blok koji nije današnji (npr. sutrašnji) samo otvara Danas. Puni "Iskrslo" flow je korak 27.
- Blokovi preko 3 dana unaprijed dobivaju podsjetnik tek kad uđu u horizont (pri otvaranju appa); horizont 7 dana dolazi u 13c — tada provjeriti budžet (7 × 3 dnevne = 21, ostaje 39 za blokove).
- Android 12+: točno vrijeme okidanja ovisi o dopuštenju za exact alarm (nije traženo; obavijesti mogu kasniti nekoliko minuta).
- Isključivanje podsjetnika blokova u Profilu nije dio koraka (13c ima prekidače samo za tri dnevne obavijesti).

**Pitanja za Bornu:**
27. Da li Gotovo i Odgodi na podsjetniku smiju raditi bez otvaranja appa (kad se provjeri na uređaju), ili ti je ok da se app otvori?
28. Želiš li prekidač u Profilu i za podsjetnike blokova (uz tri dnevne obavijesti iz 13c)?

**Sljedeće:** korak 13c — postavke i onboarding: dorade (vikend buđenje, `language: system`, 0–3 zabrane, prekidači obavijesti, horizont 7 dana, kartica za odbijeno dopuštenje, doba dana prema buđenju, privremena ikona/splash).

## Promjena koncepta (Borna, 2026-11-09 21:14) — dijagnoze, napredak, trackeri
Borna je proširio koncept; detalji u `docs/CONCEPT.md` (sekcije Dijagnoze, Napredak u odnosu na prošlost, Opcionalni trackeri, Gamifikacija) i u Claude Docs konceptu. `BUILD_PLAN.md` je usklađen (16, 16b, 31, 31b, 34, 34b, 36–37c, 42).
- **Dijagnoze** umjesto "izvještaja": svaku večer dan; nedjeljom dan + tjedan; kraj mjeseca dan + tjedan + mjesec; 31. 12. sve četiri. Struktura: Ukratko → Napredak → Pohvale → Što smo primijetili → Veliki problemi → Ideje za napredak. Detaljno, psihološki, iskreno ali nikad bezobrazno. Najvažniji dio appa — kvaliteta promptova je prioritet.
- **Napredak naspram prošlosti, ne savršenstva**: dnevni rezultat 0–100, usporedbe s jučer / prošli tjedan / mjesec / godina, osobni rekordi, streak boljih tjedana. Mora se vidjeti na prvi pogled.
- **Gamifikacija**: streakovi, questovi, bedževi; lagani Solo Leveling štih (rang E–S, statovi). Ne mora biti "igrica".
- **Opcionalni trackeri** (isključeni po defaultu): kalorije (cilj vs pojedeno), novac (limit potrošnje vs potrošeno, po želji stanje). **Raspoloženje se ne prati** (Borna odlučio 2026-11-09 22:02).

## Odluke (Borna, 2026-11-10) — odgovori na pitanja 25–43
Ovo su Bornove odluke iz ankete; vrijede za sve sljedeće korake. Pitanja 25–43 su zatvorena (37 je zamijenio korak 16b). Provedba: koraci **16c** i **16d** u BUILD_PLAN.md.
- **Dnevni rezultat — područja (P39, promjena koncepta):** korisnik sam bira što prati: **plan**, **san**, **zabrane** (bilo koja kombinacija). Bira u **onboardingu** (prvi ulazak), uvijek može promijeniti u postavkama, i od tada se boduje tako. **Zadano je samo plan.** San i zabrane ulaze u rezultat samo ako su odabrani. Cilj: napredak u bilo kojem ili svim područjima života. Težine **plan 50 / zabrane 30 / san 20**; s manje odabranih područja omjeri se **razmjerno preraspodijele** (plan+san = 71/29, plan+zabrane = 62/38, zabrane+san = 60/40; jedno područje = 100 %).
- **San u rezultatu (P40):** postupno — ±30 min od cilja = puni bodovi, linearno do 0 na 2 h (ostaje).
- **Prag trenda (P41):** 5 bodova (ostaje).
- **Rekord tjedna/mjeseca (P42):** **bez uvjeta** — ulazi svaki tjedan/mjesec s barem jednim ocijenjenim danom (ukloniti pravilo "barem pola dana").
- **Danas prije upita (P43):** prikazati **oba** — jučerašnji konačni rezultat velik, današnji "u tijeku" manji ispod; nakon upita današnji konačni.
- **Ideje u dijagnozi (P38):** ako se problem ponavlja, **ponovljena ideja ostaje** (da se zna da nije riješeno — važna je baš zato što se ponavlja) i **dodaje se nova ideja** uz nju.
- **XP traka (P35):** **samo XP, bez broja razine** dok ne dođu otključavanja (korak 32) — traka pokazuje XP bez "Razina N".
- **Naziv streaka (P36):** "Niz" ostaje.
- **XP sna (P34):** 20 XP kroz jutarnju prijavu ostaje.
- **Kartica Jutarnji brief (P32):** ostaje na Danas cijeli dan dok san nije prijavljen.
- **Jutarnja obavijest (P33):** da, mali korak — fiksan sadržaj dana ("Danas 4 bloka i 2 zadatka. Prvi: posao u 9:00."); biranje sadržaja u postavkama kasnije.
- **Vikend (P29):** i **večernji upit** (i wind-down) vikendom se pomiču za istu razliku kao buđenje.
- **Večer u temi (P30):** 5 h prije kreveta ostaje.
- **Profil (P31):** dodati uređivanje vremena jutarnje/večernje obavijesti i sati sna.
- **Akcije podsjetnika (P27):** Gotovo i Odgodi rade **bez otvaranja appa** (provjeriti na uređaju / dev buildu); Iskrslo otvara app.
- **Podsjetnici blokova (P28):** zadano **uvijek uključeni**; u postavkama se mogu isključiti.
- **Planiranje sutra i Danas (P25, smjer proizvoda):** plan se radi **zajedno s appom** — korisnik da info što mora i kada te kakve su mogućnosti; ako nešto ne može (i zašto), napiše to i plan se slaže prema tome. **Korisnik mora odobriti plan za sutra**; tek tada je spreman i vidi se **već iste noći** i sutra. Plan je glavna značajka appa: Danas kao **dashboard / raspored sati** (kao u školi) dok vrijeme ide — trenutni blok otvoren/istaknut, ispod što je sljedeće, sa strane status "trenutno: na poslu". **Brzi odabiri uče iz povijesti**: što se ponavlja (npr. trening svako jutro ili večer) nudi se u tom terminu, a korisnik uvijek prilagodi kako mu odgovara.
- **Tipkani blok s vremenom (P26):** ostaje Zadatak (daje XP).

## Odluke (Borna, 2026-11-09) — odgovori na pitanja 1–24
Ovo su Bornove odluke; vrijede za sve sljedeće korake. Pitanja 1–24 su zatvorena.
- **Večernji upit (12b):** checklist ima tri opcije **U redu / Djelomično / Nije** (`partial`); za Djelomično i Nije odmah u checklisti pitanje **"kad kasnije?"** (sutra / drugi dan / preskoči). Upit ispunjen **prije 04:00 pripada prethodnom danu**. Glavni streak = postoji ocjena dana (ostaje); dan samo s "Nešto je iskrslo" bez upita **ne** čuva streak. (P8, 9, 21, 22, 23)
- **XP:** zadatak bez težine = lagani + bonus za planirani termin (**15**), samo blokovi vrste Zadatak (P20). **Kvačica Gotovo na timelineu daje XP odmah**; upit samo potvrđuje i ne smije duplicirati (P18). Djelomično daje **pola XP-a zadatka, zaokruženo naviše** (15 → 8) (P24).
- **Baza:** jedinstveni indeksi — jedan jutarnji i jedan večernji checkin po danu, jedan `rule_log` po zabrani po danu (P7). `rule_logs` model odgovara (P6).
- **Podsjetnici blokova (13b, mali korak nakon 13):** za **sve blokove osim sna**, s akcijama Gotovo / Odgodi / Iskrslo; **Odgodi = 15 min** (P16, 19).
- **Postavke i onboarding:** dodati **vikend vrijeme buđenja** + upozorenje ako je razlika > 1 h (P10); `settings.language` dobiva **`system`** (P5, 11); onboarding dopušta **0–3 zabrane** (P13); zadana vremena ostaju (P12); svaka od tri dnevne obavijesti se može **isključiti** u Profilu (P14); horizont zakazivanja **7 dana** (P15); kad je dopuštenje odbijeno — **kartica s gumbom "Otvori postavke"** (P17).
- **Dizajn:** paleta ostaje (P1); granice doba dana **prate vrijeme buđenja** (npr. zora = buđenje do +3 h) (P2); tema prati sustav, tamna zadana (P3); napraviti **jednostavnu privremenu ikonu/splash** (narančasti orb na tamnoj pozadini) (P4).
- **Accounti (2026-11-09):** Supabase projekt **`ritam`** postoji (org `umetnix`, ref `imsbokdyusrwyvyjvjfw`, regija eu-central-1, URL `https://imsbokdyusrwyvyjvjfw.supabase.co`, besplatni plan). Koraci 17–19 rade s pravim projektom: migracije ostaju u `supabase/migrations/` (izvor istine), a na remote se primjenjuju tek kad prođu lokalno. URL i publishable ključ idu u `.env` kao `EXPO_PUBLIC_SUPABASE_URL` / `EXPO_PUBLIC_SUPABASE_KEY` (`.env` u `.gitignore`, u repou samo `.env.example`). **Anthropic API ključ Borna sam upisuje** u Supabase → Edge Functions → Secrets kao `ANTHROPIC_API_KEY`; nikad u repo ni chat. Borna ima Expo (EAS) account za development build.
- **LLM (2026-11-09):** Borna je upisao `ANTHROPIC_API_KEY` u Supabase secrets projekta `ritam` (jedan ključ za sve modele). Modeli po funkciji, kao postavka u Edge Functionu (ne u kodu appa): **plan-day i write-report → `claude-sonnet-5-5`**, **parse-input → `claude-haiku-5-5`**. Ključ se prvi put provjerava u koraku 20 (MCP nema popis secreta).


## 2026-11-09 20:43 · Korak 13 — Večernji upit: "Što imaš sutra?"
**Plan (recenziran prije koda):**
1. Grana `wip/korak-13`; `npm ci`. Bez novih ovisnosti i bez migracije (blokovi idu u postojeći `schedule_blocks`).
2. Čisto u `src/core/schedule/tomorrow.ts`: `QUICK_PICKS` (brzi odabiri: id, vrsta, trajanje — npr. posao/škola fiksno, trening/učenje/obaveze zadatak); `planStartMinutes(wakeTime)` (buđenje + 30 min, na četvrt sata); `nextFreeSlot(occupied, minutes, wakeTime)` (nastavlja iza zadnjeg bloka, ne prije buđenja, unutar dana); `parseTypedEntry(text)` — lokalno prepoznaje vrijeme u tipkanom tekstu ("Trening 18-19", "sastanak 9:30–11", "zubar u 15") i ostatak je naziv (LLM `parse-input` dolazi u koraku 21); `quickPickDraft` / `typedDraft` → `BlockDraft`; `tomorrowDraftsValid`. Testovi.
3. Repo `createBlocks(db, user, inputs)` — svi blokovi u jednoj sinkronoj transakciji (sve ili ništa). Test nad Node SQLite-om.
4. UI `src/features/evening/tomorrow-plan.tsx`: ekran "Što imaš sutra?" — gore "već u planu" (sutrašnji blokovi, npr. premješteni iz "kad kasnije?"), brzi odabiri (čipovi), polje za tipkanje + Dodaj, popis novih stavki (dodir → postojeći `BlockEditor` za vrijeme/naziv/vrstu, ukloni), Potvrdi (sprema) / Preskoči.
5. Ulaz: nakon spremanja upita ekran potvrde (+XP) nudi "Što imaš sutra?" (koncept: izvještaj, pa sutra); kartica upita kad je ispunjen nudi i "Planiraj sutra". Sutra = dan upita + 1 (prije 04:00 → današnji dan). Nakon potvrde osvježi Danas.
6. i18n HR/EN (`evening.tomorrow.*`, nazivi brzih odabira) + pristupačnost.
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = ručni unos (brzi odabiri 2/4 + tipkanje 2/4), pregled (4), potvrdi (3/4). Google Calendar (24), glas (30) i LLM (21) su drugi koraci — ne sada; tipkano se lokalno pretvara u jedan blok po unosu, bez LLM-a. Brzi odabiri su fiksni popis (bez učenja iz povijesti) — pitanje za Bornu. Vrijeme brzog odabira se slaže iza zadnjeg bloka od buđenja; korisnik ga mijenja u editoru. Blokovi su `source: user`, `status: planned`. Dnevni izvještaj (16) još ne postoji, pa "sutra" ide odmah iza potvrde upita.

**Napravljeno:**
- Bez novih ovisnosti, bez migracije.
- Čisto u `src/core/schedule/tomorrow.ts`: `QUICK_PICKS` (Posao 8 h i Škola/faks 6 h fiksno, Trening 1 h, Učenje 1,5 h, Obaveze 1 h, Kućanski poslovi 1 h, Čitanje 30 min kao zadatak, Druženje 2 h fiksno), `tomorrowOf`, `planStartMinutes` (buđenje + 30 min), `nextFreeSlot` (iza zadnjeg bloka, ne prije buđenja, unutar dana), `parseTypedEntry` (lokalno prepoznaje "Trening 18-19", "od 9:30 do 11", "10.15–11.45", "Zubar u 15", "at 9:30", "ručak 13:00"; neispravno vrijeme ostaje u nazivu), `typedDraft` (samo početak → 1 h; bez vremena → sljedeći slobodni termin), `isTomorrowPlanValid`, `tomorrowInputs` (`user` / `planned`, po početku).
- Repo `createBlocks` — svi blokovi plana u jednoj sinkronoj transakciji, neispravan ulaz → ništa se ne zapisuje.
- UI `TomorrowPlan` (`src/features/evening/tomorrow-plan.tsx`, cijeli ekran): "Već u planu" (sutrašnji blokovi, npr. premješteni iz "kad kasnije?"), čipovi brzog odabira, polje za tipkanje + Dodaj, "Novo za sutra" (dodir → postojeći `BlockEditor` za naziv/vrijeme/vrstu, Ukloni), Preskoči / Potvrdi → potvrda s brojem novih blokova. `useTomorrowPlan` (blokovi dana + vrijeme buđenja iz postavki).
- Ulazi: ekran potvrde upita (+XP) ima "Što imaš sutra?"; kartica upita kad je ispunjen ima "Planiraj sutra". Sutra = dan upita + 1 (upit prije 04:00 → današnji dan, pa se timeline osvježava nakon spremanja). `formatDay` premješten u `features/today/format-day.ts`.
- i18n HR/EN (`evening.tomorrow.*`, `evening.card.planTomorrow`, `evening.done.planTomorrow`).
- 34 nova testa (ukupno 334). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (334/334), `expo export --platform android` ✅.

**Problemi/napomene:**
- Nije isprobano na uređaju/simulatoru (sandbox) — provjereno typecheckom, lintom, testovima i bundleom.
- Prijelaz iz upita na "Što imaš sutra?" ima pauzu od 400 ms jer iOS ne prikaže novi modal dok se prethodni zatvara — provjeriti na uređaju.
- Termini brzih odabira se slažu jedan iza drugog od buđenja (bez praznina, bez provjere preklapanja s tipkanim terminima); korisnik ih mijenja u editoru. Pravi raspored slaže LLM u koracima 21–22.
- Tipkani unos daje jedan blok po unosu i uvijek vrstu Zadatak (i kad ima vrijeme); mijenja se u editoru.
- Naziv brzog odabira sprema se na jeziku koji je aktivan u trenutku dodavanja.

**Pitanja za Bornu:**
25. Brzi odabiri su zasad fiksni popis od 8 (Posao, Škola/faks, Trening, Učenje, Obaveze, Kućanski poslovi, Čitanje, Druženje) sa zadanim trajanjima. Odgovara li popis, ili želiš da se kasnije uče iz tvojih čestih blokova / da ih uređuješ u Profilu?
26. Tipkani blok s navedenim vremenom (npr. "Zubar u 15") — da bude Fiksno umjesto Zadatak? Zasad je Zadatak (daje XP), a vrsta se mijenja u editoru.

**Sljedeće:** korak 13b — podsjetnici blokova (obavijest na početku svakog bloka osim sna; Gotovo / Odgodi 15 min / Iskrslo).

## 2026-11-09 18:43 · Korak 12b — Večernji upit: dorade (odluke 2026-11-09)
**Plan (recenziran prije koda):**
1. Grana `wip/korak-12b`; `npm ci`. Bez novih ovisnosti.
2. Migracija `0001` (drizzle-kit + ručni dodaci): `checkin_items` dobiva `outcome` (`ok` / `partial` / `not`, popunjeno iz `ok`), `later_date` (kamo je premješteno; NULL = preskoči) i `moved_block_id`; prije indeksa uklanja duplikate (ostaje najnoviji); **jedinstveni indeksi** `checkins(user_id, date, kind)` i `rule_logs(rule_id, date)`. Domenske Zod sheme prate (`ok` ostaje = `outcome === 'ok'`). Test migracije nad Node SQLite-om.
3. Čisto u `src/core/checkin/evening.ts`: odgovor checkliste `outcome: ok | partial | not | null` + `later: tomorrow | other | skip | null` + `laterDate`; validacija (Djelomično/Nije traži "kad kasnije?", "drugi dan" traži dan 2–7 dana unaprijed); `blockStatusAfterCheckin` (U redu → `done`, Djelomično → `partial`, Nije + kasnije → `moved`, Nije + preskoči → `skipped`); `movedBlockInput` (isti naziv i vrijeme na novi dan, `planned`); `eveningCheckinDate(now)` (prije 04:00 → prethodni dan); nacrt iz spremljenog upita vraća i "kad kasnije?".
4. XP zadatka **izveden iz statusa bloka** (`taskXpForBlock`: zadatak `done` → 15, `partial` → ceil(15/2) = 8, ostalo 0) i jedna sinkronizacija po bloku (`syncBlockTaskXp`: obriši XP zadatka tog bloka, upiši ispravan). Koristi je i kvačica timelinea (XP odmah) i upit → nikad duplicirano; upit sam piše samo XP upita (15) i zabrana.
5. Repo: `setBlockStatus` (transakcija: status + XP) za kvačicu; `deleteBlock` briše i XP zadatka bloka; `saveEveningCheckin` — statusi + XP preko sinkronizacije, premješteni blokovi stvoreni/ažurirani/obrisani (ponovno spremanje ne duplicira; dirnuti premješteni blok se ne briše). Testovi.
6. UI: checklist s tri opcije **U redu / Djelomično / Nije**; za Djelomično/Nije komentar + "Kad kasnije?" (Sutra / Drugi dan / Preskoči; Drugi dan → izbor dana). Upit koristi vlastiti datum (prije 04:00 jučerašnji) i učitava blokove tog dana; kvačica osvježava i upit. i18n HR/EN.
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = Djelomično s pola XP-a (3, 4, 6), "kad kasnije?" s novim blokom i statusom (3, 5, 6), upit prije 04:00 (3, 6), XP odmah na kvačicu bez dupliciranja (4, 5), jedinstveni indeksi (2). Odluka o statusu: Djelomično **ostaje `partial`** i kad se ostatak premjesti (da XP za djelomično ne nestane), a premješta se samo ostatak kao novi blok; Nije + kasnije → `moved` — zapisano kao napomena. Promjena modela `checkin_items` (outcome, later_date, moved_block_id) je nužna da Djelomično i premještanje prežive ponovno otvaranje upita; Supabase shema (korak 17) će to pratiti.

**Napravljeno:**
- Bez novih ovisnosti.
- Migracija `0001_evening_refinements`: `checkin_items` + `outcome` (`ok` / `partial` / `not`, postojeći "Nije" popunjeni kao `not`), `later_date`, `moved_block_id`; uklanjanje duplikata (ostaje najnoviji); jedinstveni indeksi `checkins(user_id, date, kind)` i `rule_logs(rule_id, date)`. Dedupe i popunjavanje ručno provjereni nad starom shemom s duplikatima. Zod shema stavke prati (`ok` mora odgovarati `outcome`, "U redu" se ne premješta).
- Čisto u `src/core/checkin/evening.ts`: odgovor `outcome` + `later` (`tomorrow` / `other` / `skip`) + `laterDate`; nacrt nosi `date`; `eveningCheckinDate` (prije 04:00 → jučer), `otherDayOptions` (+2 … +7 dana), `resolveLaterDate`, `isChecklistAnswerValid`, `blockStatusAfterCheckin(outcome, movedTo)`, `taskXpForBlock` (zadatak `done` 15, `partial` 8), `movedBlockFields`; `eveningXpAwards` sada samo upit + zabrane. `xpForTaskPartial` u gamifikaciji (ceil pola).
- Repo: `block-xp.ts` (`syncBlockTaskXp` — XP zadatka bloka uvijek točno jedan, izveden iz statusa); `setBlockStatus` (kvačica: status + XP u transakciji); `updateBlock` usklađuje XP kad se promijeni status/vrsta/dan; `deleteBlock` briše i XP bloka (sada sinkron); `saveEveningCheckin(db, user, draft)` — statusi i XP preko iste sinkronizacije, premješteni blokovi (novi / ponovo korišteni i preseljeni / obrisani dok su neodrađeni; odrađeni se ne diraju), zapis zabrane zamjenjuje i drugi zapis istog dana.
- UI: checklist **U redu / Djelomično / Nije**; za Djelomično i Nije komentar + "Kad kasnije?" (Sutra / Drugi dan / Preskoči; Drugi dan → popis dana). Upit ima vlastiti dan (`useNow().eveningDate`) i učitava blokove tog dana; kartica prije 04:00 piše "Večernji upit · jučer"; kvačica na timelineu odmah daje XP i osvježava upit. i18n HR/EN.
- 15 novih testova (ukupno 300). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (300/300), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju/simulatoru (sandbox) — provjereno typecheckom, lintom, testovima i bundleom.
- Odluka u izvedbi: Djelomično ostaje `partial` i kad se ostatak premjesti (novi blok za ostatak), da 8 XP-a za odrađeni dio ne nestane; Nije + kasnije → `moved`, Nije + preskoči → `skipped`.
- Premješteni blok dobiva isti termin na novi dan (ne provjerava se preklapanje); kalendarski/iskrsli blok premješten rukom postaje Fiksno.
- `xp_events` s `source = 'task'` i `sourceId = blok` je sada rezerviran za XP izvršenja bloka — korak 27 ("Iskrslo", +5 za preraspoređivanje) mora koristiti drugi `sourceId` ili izvor.
- Kvačica nakon spremljenog upita mijenja status i XP, ali ne i stavku upita; ponovno otvaranje upita prikazuje spremljeni odgovor (ne trenutni status).
- Supabase shema (korak 17) mora pratiti nove stupce `checkin_items` i jedinstvene indekse.

**Pitanja za Bornu:** nema novih.

**Sljedeće:** korak 13 — večernji upit: "Što imaš sutra?" (ručni unos blokova za sutra: brzi odabiri + tipkanje, pregled, potvrdi). Premješteni blokovi iz "kad kasnije?" već se pojavljuju na sutrašnjem danu.

## 2026-11-09 13:43 · Korak 12 — Večernji upit: checklist
**Plan (recenziran prije koda):**
1. Grana `wip/korak-12`; `npm ci`. Bez novih ovisnosti i bez nove migracije (tablice `checkins`, `checkin_items`, `rule_logs`, `xp_events` već postoje).
2. Čisto u `src/core/checkin/evening.ts`: koraci `checklist → rules → rating` (korak zabrana se preskače ako danas nijedna ne vrijedi); `checklistBlocks(blocks)` (svi blokovi dana osim sna); `rulesActiveOn(rules, date)` (po `activeDays`); nacrt `{ items: [{ blockId, ok: bool|null, comment }], rules: [{ ruleId, kept: bool|null, trigger }], rating, note }`; `createEveningDraft(blocks, rules, date, saved?)` (blok `done` → unaprijed "U redu"; postojeći upit tog dana → njegovi odgovori); validacija po koraku (sve stavke odgovorene, ocjena 1–5); `blockStatusAfterCheckin` (U redu → `done`, Nije → `skipped`, `partial`/`moved` ostaju); `eveningXpAwards` (upit 15, zabrana po težini 5/10/20, zadatak "U redu" po tablici iz koraka 7). Testovi.
3. Repo `src/db/repos/checkins.ts`: `getEveningCheckin(db, user, date)` (checkin + stavke + rule_logs) i `saveEveningCheckin(...)` u **jednoj sinkronoj transakciji**: upsert večernjeg checkina (jedan po danu), stavke (`kind: task`, `refId` = blok), rule_logs (okidač samo za prekršaj), statusi blokova, xp_events. Ponovni upit istog dana zamjenjuje svoje stavke/logove/XP (bez dupliciranja XP-a). Testovi nad Node SQLite-om (spremanje, ponavljanje, sve-ili-ništa).
4. UI `src/features/evening/`: `EveningCheckinFlow` (cijeli ekran u `Modal`, napredak "1/3", Natrag/Dalje/Spremi): checklist — kartica po bloku s U redu / Nije, za Nije polje komentara; zabrane — Držao sam se / Prekršio sam, za prekršaj polje okidača; ocjena — 1–5 + rečenica. Nakon spremanja kratka potvrda s XP-om.
5. Ulaz: kartica "Večernji upit" na tabu Danas (Ispuni / Ispunjeno ✓ + Uredi); dodir večernje obavijesti otvara upit (mali store namjere u `features/notifications` koji Danas sluša).
6. i18n HR/EN za sve nove tekstove (+ pristupačnost).
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = checklist U redu / Nije + komentar (2, 4), zabrane (2, 4), ocjena dana (2, 4), sprema checkin + checkin_items + rule_logs + xp_events (3). Koncept točke 3 (otvorena pitanja), "kad kasnije?" za zadatke i dnevni izvještaj su drugi koraci (16, 13/27) → ne sada, zapisano kao pitanja. Glas nije u ovom koraku (30). XP: tablica iz koncepta, bez kazni; blok nema težinu (zadaci s težinom dolaze u koraku 25) → zadatak "U redu" = lagani + bonus za planirani termin (15), samo za blokove vrste `task` — odluka zapisana kao pitanje. Glavni streak već čita `dayRating` (korak 7), pa ga spremljeni upit automatski produljuje. Datum upita = današnji lokalni dan (upit poslije ponoći ide na novi dan) — pitanje.

**Napravljeno:**
- Bez novih ovisnosti, bez nove migracije.
- Čisto u `src/core/checkin/evening.ts`: koraci `checklist → rules → rating` (zabrane se preskaču kad danas nijedna ne vrijedi), `checklistBlocks` (bez sna), `weekdayOf` / `rulesActiveOn`, `createEveningDraft` (gotovi blokovi unaprijed "U redu"; već spremljen upit → njegovi odgovori), `isEveningStepValid` / `isEveningDraftComplete`, `blockStatusAfterCheckin` (U redu → `done`, Nije → `skipped`, `partial`/`moved` ostaju), `eveningXpAwards` (upit 15, zabrana 5/10/20, zadatak "U redu" 15 = lagani + planirani termin; bez kazni), `cleanText`, `sumAwards`.
- Repo `src/db/repos/checkins.ts`: `getEveningCheckin`, `saveEveningCheckin` (jedna sinkrona transakcija: checkin, `checkin_items` s `kind: task` i `refId` = blok, `rule_logs` s okidačem samo za prekršaj, statusi blokova, `xp_events`; ponovno spremanje istog dana zamjenjuje stavke/zapise/XP tog upita — XP se ne duplicira, XP drugih izvora ostaje), `listXpEvents`.
- `src/features/evening/`: `useEveningCheckin` (zabrane koje danas vrijede + spremljeni upit), `EveningCheckinFlow` (cijeli ekran u `Modal`: napredak, Natrag/Dalje/Spremi, Zatvori; nakon spremanja "+N XP" potvrda), koraci `ChecklistStep` (U redu / Nije + komentar), `RulesStep` (Držao sam se / Prekršio sam + okidač, prikazuje "zašto"), `RatingStep` (1–5 + rečenica), `EveningCard` na tabu Danas (Započni / Ispunjeno ✓ s ocjenom + Uredi).
- Dodir večernje obavijesti otvara upit (`features/notifications/open-requests.ts`, Danas ga otvori čim su podaci učitani).
- `ChoiceGroup` prima `selected: null` (još bez odgovora).
- i18n HR/EN (`evening.*`).
- 21 novi test. Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (285/285), `expo export --platform android` ✅ (4.2 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju/simulatoru (sandbox) — provjereno typecheckom, lintom, testovima i bundleom.
- Kvačica na timelineu nakon spremljenog upita mijenja samo status bloka, XP se ne preračunava dok se upit ponovo ne spremi (Uredi).
- Upit poslije ponoći ide na novi dan (vidi pitanje 22).
- Glasovni komentar (korak 30), "kad kasnije?" za zadatke, otvorena pitanja dana i dnevni izvještaj nisu dio ovog koraka.

**Pitanja za Bornu:**
20. XP za zadatak "U redu" u upitu: blokovi još nemaju težinu, pa računam kao lagani zadatak + bonus za planirani termin (15 XP), samo za blokove vrste Zadatak (ne Fiksno/Kalendar). Odgovara li, ili želiš drukčiju zadanu težinu?
21. "Nije" postavlja blok na `skipped` (preskočeno). Želiš li u upitu i izbor "Djelomično" (status `partial`)?
22. Ako upit ispuniš poslije ponoći (npr. u 00:30), ide na novi dan i jučerašnji streak puca. Da upit do npr. 04:00 ide na prethodni dan?
23. "Kad kasnije?" za zadatke koji nisu odrađeni (koncept, točka 1) — u kojem koraku: uz 13 ("Što imaš sutra?") ili uz 27 ("Nešto je iskrslo")?

**Sljedeće:** korak 13 — večernji upit: "Što imaš sutra?" (ručni unos blokova za sutra: brzi odabiri + tipkanje, pregled, potvrdi).

## 2026-11-09 10:43 · Korak 11 — Danas: timeline
**Plan (recenziran prije koda):**
1. Grana `wip/korak-11`; `npm ci`. Bez novih ovisnosti (uređivanje u RN `Modal`, vremena stepperom ±15 min kao u onboardingu).
2. Čisto u `src/core/schedule/timeline.ts`: `blockPhase(block, nowMinutes)` → `past` / `current` / `upcoming` (san koji prelazi ponoć: tekući od početka do kraja dana); `currentBlockId(blocks, nowMinutes)` (kod preklapanja — onaj koji je kasnije počeo); `isDone(block)` / `toggledStatus(status)` (`planned` ↔ `done`; ostali statusi pripadaju večernjem upitu, pa ih dodir vraća u `done`).
3. Čisto u `src/core/schedule/block-draft.ts`: nacrt bloka `{ title, start, end, kind }` (ručno: `task` / `fixed`; uređeni blok drugog tipa zadržava svoj tip), `newBlockDraft(blocks, nowMinutes)` (počinje na kraju zadnjeg bloka ili na sljedećih 15 min, traje 1 h, ostaje unutar dana), `shiftDraftStart/End` bez omatanja (kraj uvijek nakon početka), `isBlockDraftValid`, `draftFromBlock`, `draftToInput(draft, date)` (izvor `user`, status `planned`). Testovi za sve rubove (kraj dana, preko ponoći, prazan naziv).
4. `src/features/today/`: `useTodayBlocks()` (učita blokove za današnji lokalni dan, sat se osvježava svake minute, novi dan u ponoć → novi popis; `reload` nakon svake promjene) — preko postojećih repo funkcija (`listBlocksForDate`, `createBlock`, `updateBlock`, `deleteBlock`).
5. UI: ekran Danas (`src/app/index.tsx`) — naslov s datumom (lokaliziran), popis blokova (vrijeme, naziv, tip, kvačica Gotovo), trenutni blok istaknut (akcent okvir + oznaka "Sada"), prošli prigušeni; prazno stanje s pozivom na dodavanje; gumb "+ Dodaj blok". Dodir kartice → uređivanje; `BlockEditor` modal (naziv, početak/kraj, tip, Spremi / Obriši s potvrdom / Odustani).
6. i18n HR/EN za sve nove tekstove.
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = prikaz blokova dana (5), trenutni blok istaknut (2, 5), označi gotovo (2, 5), ručno dodaj/uredi/obriši (3–5). XP za izvršen blok **ne** pišem ovdje — koncept i plan stavljaju pisanje `xp_events` u večernji upit (korak 12), inače bi se XP dupliciralo; zapisano kao pitanje. Podsjetnici za pojedine blokove (obavijesti s Gotovo/Odgodi/Iskrslo) nisu u kriteriju koraka 11 → ne sada (pitanje 16 i dalje otvoreno). Preklapanje blokova se ne zabranjuje (koncept ništa ne kaže, a fiksne obaveze se mogu preklapati) — samo prikaz. Jutarnji dio sna od jučer se ne prikazuje (pripada jučerašnjem bloku).

**Napravljeno:**
- Bez novih ovisnosti.
- Čisto u `src/core/schedule/`: `timeline.ts` — `blockRange`, `blockPhase` (`past` / `current` / `upcoming`; san preko ponoći je na današnjem timelineu tekući do ponoći), `currentBlockId` (kod preklapanja kasnije započeti), `toggledStatus` (`planned` ↔ `done`), `minutesOfDay`; `block-draft.ts` — nacrt bloka, `newBlockDraft` (nastavlja na kraj zadnjeg bloka ili na prvih punih 15 min, 1 h, unutar dana), `shiftDraftStart` (čuva trajanje) / `shiftDraftEnd` (kraj ≥ početak + 15 min, najkasnije 23:59), `isBlockDraftValid` (ista Zod shema kao spremljeni blok), `draftToInput` (`user` / `planned`), `draftToPatch` (mijenja samo naziv, vrijeme, tip — status i izvor ostaju).
- `src/features/today/`: `useNow` (lokalni dan + minuta, osvježava se svakih 30 s, prelazi na novi dan u ponoć), `useDayBlocks` (učitavanje preko postojećih repo funkcija, akcije dodaj / uredi / obriši / Gotovo, ponovno učitavanje nakon svake), `BlockCard` (vrijeme, naziv, vrsta, kvačica; trenutni blok s akcent okvirom i oznakom "Sada", prošli i gotovi prigušeni, gotovi precrtani), `BlockEditor` (modal: naziv, početak/kraj stepperom ±15 min, vrsta Zadatak/Fiksno, Spremi / Odustani / Obriši s potvrdom), `TodayScreen` (lokalizirani datum, prazno stanje, greška s "Pokušaj ponovo", "+ Dodaj blok"). Tab Danas više nije placeholder.
- i18n HR/EN (`today.*`), uključujući pristupačnost (checkbox, opis kartice).
- 31 novi test. Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (264/264), `expo export --platform android` ✅ (4.4 MB).

**Problemi/napomene:**
- Nije isprobano na uređaju/simulatoru (sandbox) — provjereno typecheckom, lintom, testovima i bundleom.
- Označavanje Gotovo zasad samo mijenja status bloka; XP ne piše (vidi pitanje 18). Večernji upit (korak 12) će iz statusa znati što je napravljeno.
- Blokovi se mogu preklapati; nema upozorenja. Ručno se biraju samo vrste Zadatak i Fiksno; blok druge vrste (kalendar, san, iskrslo) pri uređivanju zadržava vrstu.
- Najkasniji kraj bloka je 23:59 (format `HH:MM` nema 24:00); blok preko ponoći ručno nije moguć (samo san).
- Podsjetnici za pojedine blokove (obavijest s Gotovo/Odgodi/Iskrslo) se još ne zakazuju — čeka odgovor na pitanje 16 i bit će prirodan dio koraka 27 ili zasebnog malog koraka; ne radim bez odluke.

**Pitanja za Bornu:**
18. Treba li kvačica "Gotovo" na timelineu odmah dati XP (10/25/50 po težini zadatka, +5 u planiranom terminu), ili se XP dodjeljuje tek u večernjem upitu (korak 12) kad potvrdiš dan? Zasad: tek u upitu, da se ne duplicira.
19. Podsjetnik na početku svakog bloka (obavijest s Gotovo/Odgodi/Iskrslo) — želiš li ga za sve blokove, samo za zadatke, ili uključivo u postavkama? I u kojem koraku (predlažem mali zaseban korak nakon 12)?

**Sljedeće:** korak 12 — večernji upit, checklist (U redu / Nije + komentar), zabrane, ocjena dana; sprema checkin + checkin_items + rule_logs + xp_events.

## 2026-11-09 06:43 · Korak 10 — Notifikacije (integracija)
**Plan (recenziran prije koda):**
1. Grana `wip/korak-10`; `npm ci`; `expo-notifications` (SDK 58 → 58.1.8) preko `EXPO_OFFLINE=1 npx expo install`. Config plugin u `app.json`: `["expo-notifications", { "enableRemoteNotifications": false }]` — koncept traži samo lokalne obavijesti, pa bez APNs entitlementa. API provjeren iz tipova paketa (docs.expo.dev nedostupan iz sandboxa).
2. Čisto u `src/core/notifications/`: kategorija akcija `block` (bez `:`/`-`, pravilo paketa) s akcijama `done` / `snooze` / `cameUp` (Gotovo / Odgodi / Iskrslo); `parseNotificationResponse(actionId, data)` → namjera (`open` za dnevne obavijesti, `blockAction` za akcije bloka) ili `null`; payload `data` obavijesti `{ source: 'ritam', kind, triggerId }`; `isDailyTriggerId(id)` da se pri ponovnom zakazivanju otkazuju **samo** naši dnevni okidači.
3. `src/features/notifications/sync.ts` (bez Reacta, s ubrizganim adapterom oko `expo-notifications`): `syncDailyNotifications(api, settings, now, t)` — `getAllScheduled` → `planReschedule` (samo naši id-jevi) → otkaži višak, zakaži nedostajuće s `DATE` okidačem, `identifier = trigger.id`, Android kanal `daily`, tekst na jeziku iz settingsa. Testovi s lažnim adapterom (ništa/sve/djelomično, tuđe obavijesti ostaju, bez dopuštenja se ništa ne zakazuje).
4. `src/features/notifications/setup.ts`: `setNotificationHandler` (prikaži i u prvom planu), Android kanal, registracija kategorije `block` s prevedenim gumbima, `ensurePermission()` — pita samo ako status još nije određen.
5. `NotificationsSync` komponenta u root layoutu unutar `OnboardingGate` (dakle nakon onboardinga — tada se prvi put traži dopuštenje, kako koncept predviđa): pri mountu i svakom povratku appa u prvi plan (`AppState` → `active`) učita settings, osigura dopuštenje i zakaže. Slušatelj odgovora na obavijest parsira namjeru; učinci akcija bloka (označi gotovo, odgodi, iskrslo) dolaze s koracima 11/27 — sada samo bilježi.
6. i18n HR/EN: naslovi i tekstovi triju obavijesti, gumbi akcija, ime Android kanala.
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`, `expo config` (plugin se razrješava); BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = dopuštenje (4–5), zakazivanje (3), kategorije akcija Gotovo/Odgodi/Iskrslo (2, 4), ponovno zakazivanje pri otvaranju appa (5), config plugin (1). Okidači i horizont dolaze iz koraka 9, ne mijenjam pravila. Koncept: jutarnja obavijest sadrži raspored + prijavu sna — to je jutarnji brief (korak 14); sada je tekst općenit. Podsjetnici za pojedine blokove nisu u ovom koraku (nema ni timelinea, korak 11) — kategorija je spremna za njih. Trajanje "Odgodi" nije definirano u konceptu → pitanje, ne izmišljam.

**Napravljeno:**
- `expo-notifications` 58.1.8 (`EXPO_OFFLINE=1 npx expo install`); config plugin u `app.json` s `enableRemoteNotifications: false` (samo lokalne obavijesti, bez APNs entitlementa — provjereno kroz `expo config`).
- Čisto u `src/core/notifications/`: `actions.ts` — kategorija `block` s akcijama `done` / `snooze` / `cameUp`, payload `data` (`dailyNotificationData`, `blockNotificationData`), `parseNotificationData` i `parseNotificationResponse` → namjera (`open` / `openBlock` / `blockAction`); `permission.ts` — `decidePermission` (`allowed` / `ask` / `denied`, iOS provisional = dopušteno, odbijeno se ne pita ponovo); `triggers.ts` — `isDailyTriggerId`, a `planReschedule` sada gleda samo naše dnevne id-jeve (podsjetnici blokova i tuđe obavijesti se ne otkazuju).
- `src/features/notifications/`: `sync.ts` (`syncDailyNotifications`, `cancelDailyNotifications` preko `NotificationScheduler` adaptera, Android kanal `daily`); `expo-notifications.ts` (jedino mjesto koje zove paket: handler u prvom planu, kanal, kategorija s prevedenim gumbima, `ensurePermission`, `expoScheduler` s `DATE` okidačem i `identifier = trigger.id`); `NotificationsSync` u root layoutu unutar `OnboardingGate` — pri otvaranju appa i svakom povratku u prvi plan učita settings, prvi put zatraži dopuštenje (dakle odmah nakon onboardinga), zakaže; bez dopuštenja otkaže naše obavijesti. `syncNotificationsNow()` je izvezen za kasnije promjene postavki.
- i18n HR/EN: tekstovi triju obavijesti (na jeziku iz settingsa), gumbi Gotovo / Odgodi / Iskrslo, ime Android kanala.
- 25 novih testova (akcije, dopuštenje, filtriranje id-jeva, sync s lažnim adapterom). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (233/233), `expo export --platform android` ✅ (4.3 MB).

**Problemi/napomene:**
- Nije pokrenuto na uređaju — expo-notifications ne radi u Expo Go za sve značajke, treba development build (`eas build --profile development` ili `npx expo run:android|ios`). Provjereno samo typecheckom, lintom, testovima i bundleom.
- Dodir obavijesti zasad samo otvara app: ekrani večernjeg upita (korak 12) i jutarnjeg briefa (korak 14) još ne postoje. Gumbi Gotovo / Odgodi / Iskrslo su registrirani, ali podsjetnici blokova se još ne zakazuju i akcije nemaju učinak — treba timeline (korak 11) i "Nešto je iskrslo" (korak 27). Zasad sve akcije otvaraju app (`opensAppToForeground: true`).
- Promjena jezika ne mijenja tekst već zakazanih obavijesti (id ostaje isti) — novi tekst stiže s okidačima idućih dana. Kad Profil bude spremao jezik u settings (pitanje 11), treba pri promjeni jezika otkazati i ponovo zakazati.
- Android: `DATE` okidač s `bestEffort` isporukom (bez dopuštenja za točne alarme) — obavijest može kasniti nekoliko minuta u Doze načinu.
- docs.expo.dev i Expo API nedostupni iz sandboxa; API provjeren iz tipova paketa u `node_modules/expo-notifications`.

**Pitanja za Bornu:**
16. Koliko traje "Odgodi" na podsjetniku bloka (npr. 10 / 15 / 30 min, ili korisnik bira)? Koncept to ne definira — treba za korak 11/27.
17. Kad korisnik odbije dopuštenje za obavijesti, želiš li u appu (npr. Danas ili Profil) poruku s gumbom za postavke sustava, ili ništa?

**Sljedeće:** korak 11 — Danas: timeline (prikaz blokova dana, trenutni blok istaknut, označi gotovo, ručno dodaj/uredi/obriši blok).

## 2026-11-08 20:43 · Korak 9 — Notifikacije (logika)
**Plan (recenziran prije koda):**
1. Grana `wip/korak-9`; `npm ci`. Bez novih ovisnosti, bez expo-notifications (to je korak 10).
2. `src/core/notifications/triggers.ts` (čisto, bez Reacta): tri vrste okidača — `morning` (jutarnja obavijest), `evening` (večernji upit), `windDown` (krevet − `windDownMinutes`, krevet = buđenje − sati sna, preko postojećeg `bedtimeFor`).
3. `dailyNotificationTimes(settings)` → `{ morning, evening, windDown }` kao "HH:MM" (neispravan ulaz → `null`, kao ostatak `core`-a).
4. `upcomingTriggers(settings, now, { days })` → sortirani popis `{ id, kind, date, time, fireAt }` samo za okidače **nakon** `now`, od danas do `days` dana unaprijed (zadano 3 → najviše 9 obavijesti; tvrda granica 64 = limit iOS-a, `days` se ograničava). `fireAt` se gradi kao lokalno vrijeme uređaja (DST rješava `Date`); `date` je kalendarski dan okidanja. Stabilan `id` = `kind:date`.
5. `planReschedule(scheduledIds, desired)` → `{ toCancel, toSchedule }` (čisto) — za ponovno zakazivanje pri otvaranju appa u koraku 10, da se ne briše i ponovno zakazuje sve.
6. Testovi: zadane vrijednosti (07:00 / 8 h / 45 min → wind-down 22:15), krevet i wind-down preko ponoći, `windDownMinutes = 0`, okidač točno u `now` se preskače, današnji prošli okidači se preskaču, prijelaz mjeseca/godine, sortiranje, granica dana, neispravan ulaz, diff (ništa/sve/djelomično).
7. Provjere `tsc --noEmit`, `expo lint`, `npm test`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = čisto računanje sljedećih okidača (jutro, večer, wind-down) iz settingsa + limit iOS-a — točke 2–4, 6. Vremena dolaze iz `settings` (koje je korisnik postavio u onboardingu), ne izmišljam nova pravila. Tekstovi obavijesti, akcije (Gotovo/Odgodi/Iskrslo), dopuštenja i podsjetnici za blokove su korak 10/11+, ne sada. Točka 5 je mala čista pomoćna funkcija koja služi kriteriju koraka 10 ("ponovno zakazivanje pri otvaranju appa") — ostaje jer je čista logika obavijesti.

**Napravljeno:**
- Bez novih ovisnosti.
- `src/core/notifications/triggers.ts`: vrste `morning` / `evening` / `windDown`; `dailyNotificationTimes(settings)` (wind-down = krevet − `windDownMinutes`, krevet preko postojećeg `bedtimeFor`; 07:00 / 8 h / 45 min → 22:15); `upcomingTriggers(settings, now, { days })` → sortirani `{ id, kind, date, time, fireAt }` strogo nakon `now`, zadano 3 dana (9 obavijesti), horizont ograničen na [1, 21] tako da nikad ne prijeđe limit iOS-a od 64; `fireAt` je lokalno vrijeme uređaja (provjereno i preko prijelaza ljetno/zimsko vrijeme); `planReschedule(scheduledIds, desired)` → `{ toCancel, toSchedule }`.
- Id okidača je `kind:YYYY-MM-DD@HH:MM` — sadrži vrijeme, pa promjena postavki sama otkaže stare okidače i zakaže nove.
- 19 novih testova (pokrenuto i u UTC, Europe/Zagreb i America/New_York). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (208/208).

**Problemi/napomene:**
- Wind-down poslije ponoći (npr. krevet 02:00) pripada kalendarskom danu okidanja, ne "noći prethodnog dana" — za zakazivanje je to točno; ako večernji upit padne iza ponoći, povezivanje s danom checkina riješit će korak 12.
- `windDownMinutes = 0` znači obavijest u vrijeme kreveta (ne "isključeno"). Isključivanje pojedinih obavijesti nije u konceptu ni u `settings` — vidi pitanje 14.
- Horizont od 3 dana: ako korisnik ne otvori app 3 dana, obavijesti prestanu dok ga ponovo ne otvori (korak 10 zakazuje pri svakom otvaranju) — vidi pitanje 15.

**Pitanja za Bornu:**
14. Treba li u postavkama moći isključiti pojedinu obavijest (npr. wind-down), ili su sve tri uvijek uključene?
15. Zakazujem 3 dana unaprijed (tehnički može do 21). Ako app ne otvoriš duže, obavijesti stanu. Želiš li duži horizont (npr. 7 dana), uz rizik da jutarnja obavijest pokaže zastario raspored?

**Sljedeće:** korak 10 — notifikacije (integracija): `expo-notifications`, dopuštenje, zakazivanje okidača iz koraka 9 (`upcomingTriggers` + `planReschedule`), kategorije akcija (Gotovo / Odgodi / Iskrslo), ponovno zakazivanje pri otvaranju appa, config plugin u `app.json`.

## 2026-11-08 13:43 · Korak 8 — Onboarding
**Plan (recenziran prije koda):**
1. Grana `wip/korak-8`; `npm ci`. Bez novih ovisnosti (unos vremena kao stepper ±15 min, ne date-picker paket).
2. Čista logika `src/core/onboarding/`: `bedtimeFor(wake, sleepHours)` (preko ponoći), zadane vrijednosti (buđenje 07:00, 8 h, jutarnja obavijest = buđenje, večernja = krevet − wind-down − 60 min da upit bude *prije* wind-downa, wind-down 45 min), `stepClock` (±15 min s omatanjem), nacrt onboardinga + validacija po koraku i pretvorba u `SettingsInput` i 1–3 `RuleInput` (kroz postojeće Zod sheme). Testovi.
3. Repo za zabrane (`createRule`, `listRules`) + `completeOnboarding(db, userId, draft)` koji u **jednoj transakciji** sprema settings i zabrane (sve ili ništa). Testovi nad Node SQLite-om.
4. Lokalni korisnik: `LOCAL_USER_ID` konstanta dok ne stigne auth (korak 18).
5. UI `src/features/onboarding/`: 4 ekrana redom — jezik → buđenje + sati sna (prikaz izračunatog kreveta) → vrijeme jutarnje/večernje obavijesti → 1–3 zabrane (naziv, zašto, težina 1–3; vrijedi svaki dan, cijeli dan — detaljno uređivanje je korak 28). Natrag/Dalje, gumb Dalje onemogućen dok korak nije ispravan.
6. Root layout: `OnboardingGate` — učita settings; ako ih nema → onboarding, inače tabovi. Jezik iz settingsa primijeni se pri startu (zamjenjuje privremenu in-memory preferenciju za spremljene korisnike).
7. Svi tekstovi HR/EN kroz i18n (+ test da ključevi postoje u oba jezika — već postoji).
8. Provjere `tsc`, `lint`, `test`, `expo export --platform android`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = jezik → buđenje i sati sna → obavijesti → 1–3 zabrane, sprema u settings/rules — točke 2–6. Puni koncept onboarding ima i prijavu (Supabase), Google Calendar, tjedne zadatke, dopuštenje za notifikacije i prvi quest — to su kasniji koraci (18, 24, 25, 10, 34), ne sada. Koncept traži buđenje "odvojeno za radne dane i vikend" + upozorenje o socijalnom jetlagu, ali `settings` ima samo jedan `wakeTime` → ne mijenjam shemu, zapisujem kao pitanje. Nema zakazivanja obavijesti (korak 9/10).

**Napravljeno:**
- Bez novih ovisnosti (vremena se unose stepperom ±15 min).
- `src/core/onboarding/`: koraci `language → sleep → notifications → rules`; `bedtimeFor` (07:00 + 8 h → 23:00, preko ponoći), `shiftClock`, `clampSleepHours` (4–12 h, po 15 min), `splitHours`, `suggestNotificationTimes` (jutarnja = buđenje, večernji upit = krevet − wind-down 45 min − 60 min), `createDefaultDraft`, `isStepValid` / `isDraftComplete` (kroz postojeće Zod sheme), `toSettingsInput`, `toRuleInput` (svaki dan, cijeli dan, `icon: null`).
- `src/db/repos/rules.ts`: `createRule`, `getRule`, `listRules`. `src/db/repos/onboarding.ts`: `completeOnboarding` — settings (upsert) + 1–3 zabrane u **jednoj transakciji**, nepotpun nacrt baca `IncompleteOnboardingError`.
- `src/core/user/local-user.ts`: `LOCAL_USER_ID` dok ne stigne auth (korak 18).
- UI: `src/ui/` dobio `Button`, `Stepper` (s accessibility adjustable akcijama), `TextField`, `ChoiceGroup`; `src/features/onboarding/` — `OnboardingFlow` (4 ekrana, Natrag/Dalje, Dalje onemogućen dok korak nije ispravan; promjena jezika odmah prevodi UI; vremena obavijesti prate san dok ih korisnik ručno ne pomakne) i `OnboardingGate` u root layoutu (nema settingsa → onboarding; inače primijeni spremljeni jezik i prikaže tabove).
- i18n HR/EN za sve tekstove onboardinga.
- 23 nova testa (logika + repo, uključujući rollback transakcije). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (189/189), `expo export --platform android` ✅ (4.2 MB).

**Problemi/napomene:**
- Nije pokrenuto na uređaju/simulatoru (web ne radi zbog expo-sqlite bez wasm postavki) — UI je provjeren samo typecheckom, lintom i bundleom.
- Iz punog koncepta onboarding još ima prijavu, Google Calendar, tjedne zadatke, dopuštenje za notifikacije i prvi quest — dolaze s koracima 18, 24, 25, 10 i 34.
- Promjena jezika u Profilu se još ne sprema u settings (Profil i dalje mijenja samo preferenciju u memoriji), pa pri sljedećem pokretanju pobjeđuje jezik iz onboardinga — vidi pitanje 11.

**Pitanja za Bornu:**
10. Koncept traži buđenje **odvojeno za radne dane i vikend** + upozorenje ako je razlika > ~1 h (socijalni jetlag), a `settings` ima samo jedan `wakeTime`. Da dodam `weekendWakeTime` (nova migracija) i drugi stepper u onboardingu, ili zasad ostaje jedno vrijeme?
11. Profil nudi "Jezik uređaja", a `settings.language` može biti samo `hr`/`en`. Da dodam `system` kao dopuštenu vrijednost u settings (pa Profil sprema izbor), ili Profil sprema samo hr/en?
12. Zadana vremena: jutarnja obavijest = vrijeme buđenja, večernji upit = 1 h prije wind-downa (07:00/8 h → 21:15), wind-down 45 min. Odgovara li?
13. Onboarding traži barem 1 zabranu (koncept: "1–3"). Treba li dopustiti preskakanje?

**Sljedeće:** korak 9 — notifikacije (logika): `src/core/notifications/` računa sljedeće okidače (jutro, večer, wind-down) iz settingsa, samo nekoliko dana unaprijed (limit iOS-a), s testovima.

## 2026-11-08 10:43 · Korak 7 — Logika XP-a i streaka
**Plan (recenziran prije koda):**
1. Grana `wip/korak-7`; `npm ci`. Bez novih ovisnosti.
2. `src/core/time/local-date.ts` (čisto): `addDays(date, n)`, `daysBetween(a, b)` nad `YYYY-MM-DD` (UTC aritmetika, bez vremenskih zona i DST-a). Testovi: prijelaz mjeseca/godine, prijestupna godina, negativni pomaci.
3. `src/core/gamification/xp.ts`: tablica XP-a točno iz koncepta (lagani/srednji/teški zadatak 10/25/50, +5 u planiranom terminu, zabrana 5/10/20 po težini, večernji upit 15, krevet ±30 min 20, buđenje bez snoozea 10, preraspoređeno s objašnjenjem 5) kao konstante + čiste funkcije koje vraćaju iznos (i `source` iz `XP_SOURCES`) za svaku akciju. Samo izračun iznosa — bez pisanja u bazu (to je korak 12).
4. Agregacija iz `xp_events` ("izvedeno, ne spremljeno"): `totalXp(events)`, `xpForDate(events, date)`, `xpByDate(events)`. Bez levela (faza 3).
5. `src/core/gamification/streak.ts`: glavni streak = dani zaredom s ispunjenom večernjom provjerom. `isEveningCheckinComplete` (večernji checkin s ocjenom dana — ocjena je zadnji obavezni korak provjere), generička `streakFromDates(dates, today)` → `{ current, longest, lastDate, doneToday }`: duplikati se ignoriraju, streak je živ ako je zadnji dan danas ili jučer (današnji upit još nije propušten), datumi iz budućnosti se ignoriraju. `mainStreak(checkins, today)` je preko nje. Generička funkcija služi kasnije i za streakove po zabrani (korak 28).
6. Freeze tokeni **nisu** u ovom koraku (BUILD_PLAN: "freeze kasnije", koncept: faza 3) — samo ostaviti API koji ih kasnije može primiti.
7. Testovi za sve (rubovi: prazno, samo danas, prekid jučer, prekid prije 2 dana, duplikati, budućnost, longest ≠ current, preko mjeseca). Provjere `tsc --noEmit`, `expo lint`, `npm test`.
8. BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = čiste funkcije u `src/core/gamification/` (XP iz eventova, glavni streak iz checkina) + testovi — točke 3–5, 7. Iznosi XP-a i definicija glavnog streaka doslovno iz punog koncepta (Gamifikacija); "nema kazni" poštovano (iznosi > 0, prekršaj ne oduzima). Leveli, freeze, questovi i streak po zabrani ostaju za kasnije korake. Nema UI-ja ni baze. "Ispunjena večernja provjera = postoji ocjena dana" je tehnička interpretacija — zapisuje se kao pitanje.

**Napravljeno:**
- Bez novih ovisnosti.
- `src/core/time/local-date.ts`: `addDays`, `daysBetween` (UTC aritmetika nad `YYYY-MM-DD`, DST ne utječe), `localDateOf(Date)`.
- `src/core/gamification/xp.ts`: `XP_TABLE` doslovno iz koncepta (zadatak 10/25/50 + 5 u terminu, zabrana 5/10/20, upit 15, krevet ±30 min 20, bez snoozea 10, preraspoređeno s objašnjenjem 5); funkcije `xpForTaskDone`, `xpForRuleKept`, `xpForEveningCheckin`, `xpForBedtime` (odstupanje preko ponoći, granica 30 min uključena), `xpForWakeWithoutSnooze`, `xpForRescheduledWithReason` → `{ source, amount }` spremno za `xp_events`; zbrojevi `totalXp`, `xpForDate`, `xpByDate`. `TASK_DIFFICULTIES` (`easy/medium/hard`) definirano ovdje jer tablica `tasks` još ne postoji.
- `src/core/gamification/streak.ts`: generički `streakFromDates(dates, today)` → `{ current, longest, lastDate, doneToday }` (živ ako je zadnji dan danas ili jučer; duplikati, neispravni i budući datumi se ignoriraju); `isEveningCheckinComplete` i `mainStreak(checkins, today)`.
- 26 novih testova. Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (166/166).

**Problemi/napomene:**
- Freeze tokeni, leveli i streak po zabrani namjerno nisu ovdje (faza 3 / korak 28); `streakFromDates` je spreman za ponovnu upotrebu.
- "Preraspoređeno s objašnjenjem" ide pod XP izvor `task` (u `XP_SOURCES` nema zasebnog izvora za iskrsle stvari).
- Spajanje s bazom (pisanje `xp_events`, čitanje checkina) dolazi s koracima 12 i 15.

**Pitanja za Bornu:**
8. Glavni streak računam kao "postoji večernji checkin s ocjenom dana" (ocjena je zadnji obavezni korak provjere). Je li to dovoljno, ili provjera mora biti ispunjena do kraja (i "Što imaš sutra?")?
9. Treba li dan kad je sve "Nešto je iskrslo" (bez upita) čuvati glavni streak, ili to vrijedi samo za streakove zadataka/navika? (Koncept: preraspoređivanje "ne kvari streak".)

**Sljedeće:** korak 8 — onboarding (jezik → buđenje i sati sna → vremena obavijesti → 1–3 zabrane; sprema u settings/rules).

## 2026-11-08 06:43 · Korak 6 — Lokalna baza
**Plan (recenziran prije koda):**
1. Grana `wip/korak-6`; `npm ci`; `expo-sqlite` (SDK 58) + `expo-crypto` (UUID) preko `EXPO_OFFLINE=1 npx expo install`; `drizzle-orm` (stabilni 0.45) i `drizzle-kit` (dev). Config plugin `expo-sqlite` u `app.json` ako ga paket traži.
2. `src/db/schema.ts` (Drizzle `sqliteTable`): 7 tablica iz koraka 5 — `settings`, `schedule_blocks`, `checkins`, `checkin_items`, `rules`, `rule_logs`, `xp_events`; stupci 1:1 s Zod shemama (snake_case u bazi), boolean kao `integer` mode boolean, `activeDays`/`activeHours` kao JSON tekst. Indeksi za upite po danu (`user_id, date`); jedinstveno samo ono što koncept implicira (jedan red settings po korisniku). FK `checkin_items → checkins`, `rule_logs → rules`.
3. Migracije: `drizzle.config.ts` (dialect sqlite, driver expo) → `drizzle-kit generate` u `src/db/migrations/` (SQL + `migrations.js`); Metro `sourceExts += sql` i `babel-plugin-inline-import` da se SQL bundla; pokretanje preko `useMigrations` u root layoutu (ekran greške ako migracija padne).
4. Repo funkcije (`src/db/repos/`), bez Reacta, primaju `db` kao parametar (lako testirati): settings — `getSettings(userId)`, `saveSettings` (upsert); schedule_blocks — `createBlock`, `getBlock`, `listBlocksForDate` (sortirano po početku), `updateBlock` (patch), `deleteBlock`. Ulaz se validira postojećim Zod shemama prije pisanja, izlaz se parsira u domenske tipove; `id`/`createdAt`/`updatedAt` postavlja repo (injektabilni `newId`/`now`).
5. Testovi repoa nad stvarnim SQLite-om u Nodeu (ugrađeni `node:sqlite` preko Drizzle `sqlite-proxy` drivera, iste migracije): migracije se primjenjuju, CRUD radi, neispravan ulaz se odbija i ništa ne piše, `updatedAt` se mijenja, lista po danu je sortirana i filtrirana po korisniku. Ako `node:sqlite` ne radi u jestu → `better-sqlite3` (samo dev).
6. Provjere: `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`.
7. BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = expo-sqlite + Drizzle, sheme i migracije za 7 tablica, CRUD za settings i schedule_blocks — točke 2–5. CRUD za ostale tablice nije tražen (dolazi s koracima 7/8/12). Nema UI-ja osim pokretanja migracija pri startu; nema synca (korak 19), Supabase sheme (17) ni lokalnog korisnika/onboardinga (8) — repo prima `userId` izvana. Drizzle 1.0 je beta → stabilni 0.45. Ne dira `ios/`/`android/`.

**Napravljeno:**
- Paketi: `expo-sqlite` ~58.0.15 (+ config plugin u `app.json`), `expo-crypto` ~58.0.7 (UUID), `drizzle-orm` 0.45.4; dev: `drizzle-kit` 0.31, `babel-plugin-inline-import`, `@types/node` 22 (samo za test adapter).
- `src/db/schema.ts`: 7 tablica (snake_case stupci, boolean kao integer, `active_days`/`active_hours` kao JSON, `sleep_hours` real). Indeksi `(user_id, date)` za dnevne upite, jedinstveni `settings.user_id`, FK `checkin_items → checkins` (cascade), `rule_logs → rules` (cascade) i `→ checkins` (set null).
- Migracije: `drizzle.config.ts` + `npm run db:generate` → `src/db/migrations/0000_init.sql` + `migrations.js`; `babel.config.js` (inline-import `.sql`) i `metro.config.js` (`sourceExts += sql`). SQL je potvrđeno u Android bundleu.
- `src/db/db.ts` (`createDb` — uključuje `foreign_keys`), `src/db/open.ts` (`getDb()` — `ritam.db`, WAL). `src/ui/database-gate.tsx`: `useMigrations` u root layoutu; loader dok traje, poruka (HR/EN) ako padne.
- Repoi (`src/db/repos/`): settings — `getSettings`, `saveSettings` (upsert, `id`/`createdAt` ostaju), `deleteSettings`; schedule_blocks — `createBlock`, `getBlock`, `listBlocksForDate` (po početku), `updateBlock` (patch, cijeli rezultat se validira), `deleteBlock`. Sve po `userId`; ulaz i izlaz kroz Zod sheme iz koraka 5; neispravan ulaz baca `ZodError` i ništa ne piše. `newId`/`now` injektabilni.
- Testovi (`src/db/db.test.ts`, 19): pravi Drizzle expo driver i prave migracije nad Node `node:sqlite` (mali adapter u `src/db/testing/`), CRUD, izolacija po korisniku, odbijanje neispravnog ulaza, FK.
- Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (140/140), `expo export --platform android` ✅ (3.4 MB).

**Problemi/napomene:**
- docs.expo.dev opet nedostupan; korišten SKILL.md iz `node_modules/expo-sqlite` i tipovi Drizzlea. Drizzle 1.0 je još beta → stabilni 0.45.
- Nije pokrenuto na uređaju. expo-sqlite je u Expo Go-u, ali dodan je config plugin → za dev build treba novi build.
- Web nije podešen za expo-sqlite (treba wasm + COOP/COEP zaglavlja) — app je mobilni; ako web zatreba, upute su u `node_modules/expo-sqlite/skills/.../web-and-config.md`.
- Repoi su `async`, ali Drizzle expo driver je sinkron ispod — za male količine podataka ok.
- Jedinstvenost checkina po (korisnik, dan, vrsta) i rule_loga po (zabrana, dan) **nije** nametnuta u bazi (samo indeksi) — vidi pitanje 7.

**Pitanja za Bornu:**
7. Smije li postojati samo jedan jutarnji i jedan večernji checkin po danu (i jedan zapis po zabrani po danu)? Ako da, dodat ću jedinstvene indekse u sljedećoj migraciji.

**Sljedeće:** korak 7 — logika XP-a i streaka (`src/core/gamification/`: XP iz eventova, glavni streak iz checkina) s testovima.

## 2026-11-07 20:43 · Korak 5 — Domenski tipovi
**Plan (recenziran prije koda):**
1. Grana `wip/korak-5`; `npm ci`; `zod` (4.x, čisti JS) preko `expo install` (offline način — Expo API je iza proxyja blokiran).
2. `src/core/domain/common.ts`: zajednički primitivi — `id` (neprazan string), `userId`, `createdAt`/`updatedAt` (ISO datetime), `localDate` (`YYYY-MM-DD`, stvarni datum), `clockTime` (`HH:MM` preko postojećeg `parseClock`), `rating1to5`, `baseEntity` (id, userId, createdAt, updatedAt — "svaka tablica" iz koncepta).
3. Sheme + `z.infer` tipovi, po jedna datoteka, polja točno iz modela podataka u konceptu: `settings`, `schedule_blocks`, `checkins`, `checkin_items`, `rules`, `rule_logs`, `xp_events`. Enumi kao `as const` nizovi (kind, source, status, weight…).
4. Pravila validacije samo tamo gdje ih koncept implicira: ocjene 1–5, težina zabrane 1/2/3, XP `amount` > 0 (bez kazni), blok `end` nakon `start` (osim `sleep` koji smije prijeći ponoć), `activeDays` jedinstveni dani 0–6.
5. `rule_logs` nema u tablici koncepta (spominje se kao izvor streakova) — minimalno: `ruleId`, `date`, `kept`, `trigger?`, `checkinId?` (iz večernjeg upita "Držao sam se / Prekršio sam (+ okidač)"). Zapisati kao pitanje.
6. Testovi validacije: ispravni primjeri prolaze, svaki ključni rub pada (datum 2026-02-30, 24:00, ocjena 0/6, amount 0, end ≤ start, duplikat dana…), `safeParse` bez iznimki.
7. Provjere: `tsc --noEmit`, `expo lint`, `npm test`; BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriterij koraka = tipovi + Zod sheme za 7 navedenih tablica + testovi validacije — točke 2–6. Polja iz koncepta, bez novih značajki; `tasks`, `disruptions`, `reports`, `quests`, `llm_calls` nisu u ovom koraku (kasnije faze). Jedini dodatak izvan popisa polja: `title` na bloku (fixed/sleep blok bez `taskId` mora imati naziv za timeline) — zapisano. Bez baze (korak 6), bez Reacta, bez UI-ja.

**Napravljeno:**
- `zod` 4.6 (jedina nova ovisnost; čisti JS).
- `src/core/domain/` (čisto, bez Reacta): `common.ts` (id, ISO timestamp s vremenskom zonom, `YYYY-MM-DD` sa stvarnom provjerom datuma, `HH:MM`, ocjena 1–5, dan u tjednu 0–6, `baseEntityShape`), `settings.ts`, `schedule-block.ts`, `checkin.ts` (checkins + checkin_items), `rule.ts` (rules + rule_logs), `xp-event.ts`; tipovi preko `z.infer`, enumi kao `as const` nizovi.
- Validacija: blok mora završiti nakon početka (san smije prijeći ponoć), zabrana: težina 1/2/3, barem jedan dan bez duplikata, `activeHours` `null` = cijeli dan i smije prijeći ponoć; rule_log okidač samo kad je zabrana prekršena; XP iznos cijeli i > 0 (bez kazni); `sleepHours` 4–12 u koracima od 15 min; `windDownMinutes` 0–180; nepoznati ključevi se odbacuju.
- 49 novih testova (`domain.test.ts`). Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (121/121), `expo export --platform android` ✅.

**Problemi/napomene:**
- `npx expo install` ne može doći do Expo API-ja (proxy 403) — korišten `EXPO_OFFLINE=1 npx expo install zod`.
- Dodano polje `title` na `schedule_blocks` (nije u popisu polja koncepta, ali timeline treba naziv za blok bez zadatka).
- `settings.language` je `hr | en` kao u konceptu; odabir "Jezik uređaja" iz koraka 3 se zasad ne može spremiti u settings (vidi pitanje 5).
- Granice (sleepHours 4–12, wind-down do 180 min, komentar do 2000 znakova) su tehnički zadane, lako promjenjive.

**Pitanja za Bornu:**
5. Treba li `settings.language` moći biti i "Jezik uređaja" (`system`), ili se jezik uvijek fiksira u onboardingu (koncept kaže `hr/en`)?
6. `rule_logs` nije u tablici koncepta pa sam ga definirao minimalno: zabrana, datum, držao/prekršio, okidač (samo kod prekršaja), veza na večernji checkin. Odgovara li?

**Sljedeće:** korak 6 — lokalna baza (expo-sqlite + Drizzle ORM, sheme i migracije za tablice iz koraka 5, CRUD za settings i schedule_blocks).

## 2026-11-07 13:43 · Korak 4 — Dizajn tokeni
**Plan (recenziran prije koda):**
1. Grana `wip/korak-4`; `npm ci`.
2. NativeWind: docs.expo.dev nedostupan; npm pokazuje da je stabilni NativeWind 4.2.7 vezan uz Tailwind 3 + `react-native-css-interop`, a v5 je još RC — nije provjereno stabilno za SDK 58 / RN 0.88 + React Compiler. Prema kriteriju koraka → **StyleSheet + tokeni**, bez novih ovisnosti. Gradijent preko ugrađenog RN 0.88 stila `backgroundImage: 'linear-gradient(...)'` (tipovi potvrđeni u `node_modules/react-native`), pa ne treba `expo-linear-gradient`.
3. Čisti tokeni u `src/core/theme/` (bez React importa): `palette` (dark primarna + light), semantičke boje (`background`, `surface`, `text`, `textMuted`, `border`, `accent`…), `spacing` (4-pt skala), `radius`, `typography` (veličine/težine/lineHeight, sistemski font), gradijenti `dawn`/`day`/`evening` kao tokeni po shemi.
4. Čiste funkcije: `dayPhaseAt(minuteOfDay)` → `dawn | day | evening` (fiksne granice zasad: zora 05:00–09:00, dan 09:00–18:00, večer ostatak; kasnije se mogu vezati uz vrijeme buđenja — zapisati kao pitanje), `linearGradientCss(gradient)` → CSS string, `contrastRatio(a, b)` (WCAG). Testovi: granice faza, CSS string, kontrast teksta na pozadini/površini ≥ 4.5 i muted ≥ 3 za obje sheme, light i dark imaju iste ključeve.
5. `src/ui/theme/`: `ThemeProvider` + `useTheme()` (shema iz `useColorScheme`, zadano dark kad je `null`; faza dana iz sata, osvježava se svake minute), `navigationTheme` za expo-router `ThemeProvider` iz tokena.
6. Primijeniti tokene: `_layout.tsx` (provider + boje navigacije/tabova), `PlaceholderScreen` (pozadina s gradijentom faze dana), Profil — bez hardkodiranih boja/razmaka.
7. Provjere: `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`.
8. BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji (dark-first paleta, gradijent zora/dan/večer kao tokeni, tipografija, razmaci, radius, tema provider, provjera NativeWinda) pokriveni točkama 2–6. Koncept ne propisuje konkretne boje — paleta je početni prijedlog (topli akcent zbog orb-plamena), lako promjenjiv na jednom mjestu; granice faza dana su tehnički zadane i zapisuju se kao pitanje. Ne uvodi Zustand/bazu/animacije (Skia/Reanimated su faza 3), ne dira `ios/`/`android/`, `app.json` (splash/ikona) ostaje netaknut.

**Napravljeno:**
- Odluka: **StyleSheet + tokeni**, NativeWind nije uveden (stabilni 4.x vezan uz Tailwind 3 + css-interop, 5.x je RC; docs nedostupni za provjeru sa SDK 58). Nema novih ovisnosti.
- `src/core/theme/` (čisto, bez Reacta): `tokens.ts` — paleta, semantičke boje za dark (primarna/zadana) i light, gradijenti `dawn`/`day`/`evening` po shemi, `spacing` (4-pt), `radius`, `typography` (sistemski font); `phase.ts` — `dayPhaseAt`/`dayPhaseOf` (zora 05–09, dan 09–18, večer ostalo) i `linearGradientCss`; `contrast.ts` — WCAG kontrast. 28 testova, uključujući čitljivost teksta na svim pozadinama i gradijentima (≥ 4.5) za obje sheme.
- `src/ui/theme/`: `AppThemeProvider` + `useAppTheme()` (shema iz sustava, tamna kad je nepoznata; faza dana se osvježava svake minute), `navigationThemeFor()` za expo-router. Ime `useAppTheme` da se ne miješa s expo-routerovim `useTheme`.
- `src/ui/text.tsx` (`variant` + `tone`) i `src/ui/gradient-background.tsx` (ugrađeni RN `backgroundImage: linear-gradient`).
- Primijenjeno: tabovi (akcent, boje ikona, pozadina trake), navigacijska tema, placeholder ekrani (gradijent doba dana), Profil — nema više hardkodiranih boja u `src/`.
- Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (72/72), `expo export --platform android` ✅ (3.1 MB).

**Problemi/napomene:**
- Nije viđeno na uređaju — gradijent preko `backgroundImage` zahtijeva New Architecture (zadana u SDK 58); ako se ne prikaže, `backgroundColor` je rezerva. Vrijedi pogledati u `npx expo start`.
- Na iOS 26+ sustav sam crta pozadinu tab trake (`backgroundColor` nema efekta) — očekivano.
- Splash i ikona (`app.json`, plavi #208AEF iz templatea) nisu dirani — to je odluka o brendu.

**Pitanja za Bornu:**
1. Paleta je početni prijedlog: tamna pozadina + topli narančasti akcent (orb-plamen), zora breskva/ruža, dan plavo-tirkizni, večer ljubičasto-indigo. Odgovara li, ili imaš druge boje na umu?
2. Granice doba dana su fiksne (05/09/18 h). Želiš li da kasnije prate tvoje vrijeme buđenja iz onboardinga (npr. zora = buđenje do +3 h)?
3. Treba li svijetla tema uopće, ili app uvijek tamna? (Sad prati sustav, tamna je zadana.)
4. Splash/ikona još su iz templatea — imaš li logo/boju za splash?

**Sljedeće:** korak 5 — domenski tipovi + Zod sheme u `src/core/domain/` (settings, schedule_blocks, checkins, checkin_items, rules, rule_logs, xp_events) s testovima validacije.

## 2026-11-07 10:43 · Korak 3 — i18n
**Plan (recenziran prije koda):**
1. Grana `wip/korak-3`; `npm ci`.
2. Paketi: `npx expo install expo-localization` (SDK 58) + `i18next` i `react-i18next` (čisti JS, kompatibilne verzije s React 19). Config plugin `expo-localization` u `app.json` ako ga paket traži.
3. Čista logika u `src/core/i18n/language.ts` (bez React importa): tipovi `Language = 'hr' | 'en'`, `LanguagePreference = 'system' | Language`; `resolveLanguage(pref, deviceLanguageCodes)` → preferenca ako je ručna, inače prvi podržani jezik uređaja, fallback `en`. Testovi (HR uređaj, EN, nepodržan → en, redoslijed, velika slova/regije poput `hr-HR`).
4. `src/i18n/hr.json`, `en.json` (isti ključevi), `src/i18n/index.ts`: init i18next (`compatibilityJSON` po potrebi, `fallbackLng: 'en'`, bez `escapeValue`), tipizirani ključevi preko `i18next` module augmentation (TS strict). Test da HR i EN imaju identične ključeve.
5. Svi UI stringovi preko `t()`: labeli tabova u `_layout.tsx`, naslovi placeholder ekrana, "Uskoro".
6. Profil: prekidač jezika (Sustav / Hrvatski / English) — jednostavni gumbi bez dizajn tokena (korak 4); `i18n.changeLanguage`. Trajno spremanje preferencije nije u ovom koraku (nema još settings/baze — korak 6/8); zapisati.
7. Provjere: `tsc --noEmit`, `expo lint`, `npm test`, `expo export --platform android`.
8. BUILD_PLAN `[x]`, PROGRESS, merge na `main`, push.

*Recenzija plana:* kriteriji koraka (i18next + react-i18next + expo-localization, `hr.json`/`en.json`, jezik uređaja, prekidač u Profilu, tabovi prevedeni) pokriveni su točkama 2–6. Koncept navodi i18next (HR/EN) — u skladu. Fallback `en` je tehnički izbor za nepodržane jezike uređaja, ne promjena koncepta. Ne uvodi Zustand/bazu ni dizajn tokene; preferencija "sustav" samo u memoriji dok ne postoji settings tablica. Ne dira `ios/`/`android/`.

**Napravljeno:**
- Paketi: `expo-localization` ~58.0.5 (+ config plugin u `app.json`), `i18next` 27, `react-i18next` 18 (`expo install`).
- `src/core/i18n/language.ts`: `resolveLanguage(preferencija, jezici uređaja)` i `toSupportedLanguage` — ručni odabir pobjeđuje, inače prvi podržani jezik uređaja, fallback `en`. 18 testova.
- `src/i18n/hr.json` / `en.json`, `src/i18n/index.ts` (vlastita i18next instanca, sinkroni init, `setLanguagePreference`), `i18next.d.ts` — tipizirani ključevi (`t('tabs.today')` se provjerava u `tsc`). Test da HR i EN imaju iste, neprazne ključeve.
- Labeli tabova, naslovi placeholder ekrana i "Uskoro" idu kroz `t()`. Root layout prati promjenu jezika uređaja (`useLocales`) kad je odabran "Jezik uređaja".
- Profil: odabir jezika (Jezik uređaja / Hrvatski / English), privremeni minimalni stil.
- Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (44/44), `expo export --platform android` ✅ (3 MB).

**Problemi/napomene:**
- Odabir jezika se **ne sprema trajno** — nakon restarta app opet prati jezik uređaja. Spremanje ide u settings (korak 6 baza, korak 8 onboarding s odabirom jezika).
- Nije testirano na uređaju (samo bundle); prekidač vrijedi probati u `npx expo start` (expo-localization je u Expo Go-u, ali dodan config plugin → za dev build treba novi build).
- Nepodržan jezik uređaja (npr. njemački) → engleski. Ako bi Borna radije hrvatski kao zadani, to je jedna konstanta (`FALLBACK_LANGUAGE`).

**Sljedeće:** korak 4 — dizajn tokeni (dark-first paleta, gradijent po dobu dana, tipografija, razmaci, radius, tema provider; provjeriti NativeWind za SDK 58).

## 2026-11-07 06:44 · Korak 2 — Testovi
**Plan (recenziran prije koda):**
1. Grana `wip/korak-2`; `npm ci`.
2. Odabir runnera: provjeriti Expo SDK 58 docs (unit testing). Zadano `jest-expo` (službeni Expo preset, kasnije omogućuje i testove komponenti) preko `npx expo install jest-expo jest @types/jest`; ako ne radi s RN 0.88 / TS 6 → vitest samo za `src/core/**` i zapisati zašto.
3. Konfiguracija: `jest` u `package.json` (preset `jest-expo`, `testMatch` za `src/**/*.test.ts(x)`, ignorirati `node_modules`); skripte `test` i `test:watch`.
4. Sample test nad pravom čistom funkcijom bez React importa: `src/core/time/clock.ts` — `parseClock("HH:MM")` → minute od ponoći i `formatClock(min)` → "HH:MM" (trebat će onboardingu, blokovima i notifikacijama). Neispravan unos → `null`, bez iznimki. Testovi rubnih slučajeva.
5. TS/ESLint: `@types/jest` vidljiv u testovima, lint prolazi za `*.test.ts` (jest globali).
6. Provjere: `npx tsc --noEmit`, `npx expo lint`, `npm test`, `npx expo export --platform android` (testovi ne ulaze u bundle).
7. BUILD_PLAN `[x]`, PROGRESS ažuriran, merge na `main`, push.

*Recenzija plana:* kriterij je "runner + jedan sample test + `npm test`" — točke 2–5 to pokrivaju. `clock.ts` je mala pomoćna funkcija, ne nova značajka ni odluka iz koncepta (format vremena "HH:MM" je neutralan; tipovi/Zod su korak 5 i ovdje se ne uvode). Ne dira UI, i18n ni `ios/`/`android/`.

**Napravljeno:**
- Runner: **Jest 30 + `jest-expo` 58** (dev ovisnosti, `expo install` verzije). Konfiguracija u `package.json`: preset `jest-expo`, `testMatch` = `src/**/*.test.ts(x)`. Skripte `npm test` i `npm run test:watch`.
- Umjesto `@types/jest` koristi se `@jest/globals` s eksplicitnim importima u testovima: TS 6 više ne učitava globalne `@types` automatski, a ovako jest globali ne ulaze u tipove app koda.
- `src/core/time/clock.ts`: `parseClock("HH:MM")` → minute od ponoći / `formatClock(min)` → "HH:MM"; neispravno → `null`. 24 testa (rubni slučajevi + inverz za svaku minutu dana).
- Provjere: `tsc --noEmit` ✅, `expo lint` ✅, `npm test` ✅ (24/24), `expo export --platform android` ✅.

**Problemi/napomene:**
- docs.expo.dev ni ovaj put nije bio dostupan (fetch odbijen) — postavljeno prema README-u iz `node_modules/jest-expo` (SDK 58).
- Preset `jest-expo` vrti testove u RN (iOS) okruženju; za čiste `src/core` testove to je dovoljno, a omogućuje i testove komponenti kasnije.

**Sljedeće:** korak 3 — i18n (i18next + react-i18next + expo-localization, `hr.json`/`en.json`, jezik uređaja, prekidač u Profilu, labeli tabova).

## 2026-11-06 · Korak 1 — Čišćenje templatea + tabovi
**Plan (recenziran prije koda):**
1. Grana `wip/korak-1`; `npm ci`.
2. Obrisati primjer kod templatea: `src/app/explore.tsx`, `src/components/**`, `src/hooks/**`, `src/constants/theme.ts`, `src/global.css`, `scripts/reset-project.js` (+ npm skripta `reset-project`), nekorištene primjer slike (react-logo, expo-badge, expo-logo, logo-glow, tutorial-web, tabIcons).
3. Mape `src/core/`, `src/features/`, `src/ui/` (s kratkim README/`.gitkeep` da postoje u gitu).
4. Tab layout (Expo Router, `src/app/_layout.tsx`) s 5 tabova: Danas (`index`), Tjedan (`week`), Questovi (`quests`), Navike (`habits`), Profil (`profile`). Provjeriti API tabova u docs za SDK 58 (NativeTabs vs JS Tabs, ikone, web podrška).
5. Placeholder ekrani: zajednička komponenta `src/ui/placeholder-screen.tsx` (naslov + "uskoro"), minimalni stil bez dizajn tokena (to je korak 4). Labeli zasad hardkodirani HR — i18n je korak 3.
6. Provjere: `npx tsc --noEmit`, `npx expo lint`, `npx expo export --platform android` (bundla se).
7. Označiti korak u BUILD_PLAN, ažurirati PROGRESS, merge na `main`, push.

*Recenzija plana:* odgovara kriterijima (tabovi postoje, bundla se, mape postoje); ne uvodi i18n/tokene/logiku iz kasnijih koraka; ne dira `ios/`/`android/`. Imena ruta na engleskom (stabilni URL-ovi), labeli preko i18n kasnije.

**Napravljeno:**
- Obrisan sav primjer kod i slike templatea (`explore`, `components/`, `hooks/`, `constants/theme.ts`, `global.css`, `reset-project`), README očišćen od reset uputa.
- `src/app/_layout.tsx`: `NativeTabs` (expo-router/native-tabs) s 5 tabova — Danas `index`, Tjedan `week`, Questovi `quests`, Navike `habits`, Profil `profile`; ikone SF Symbol (iOS) + Material (Android). Tamna tema je zadana osim ako je uređaj u svijetlom načinu.
- Placeholder ekrani preko `src/ui/placeholder-screen.tsx`; mape `src/core/`, `src/features/`, `src/ui/` s kratkim README-om.
- ESLint: dodani `eslint` + `eslint-config-expo` (dev) i `eslint.config.js` (flat config) — prije nije bilo konfiguracije.
- Provjere: `tsc --noEmit` ✅ (nestale su 3 greške iz templatea), `expo lint` ✅, `expo export --platform android` ✅ (bundle 2.9 MB).

**Problemi/napomene:**
- U sandboxu je Expo API blokiran proxyjem; `expo lint`/`expo install`/`expo export` rade s `EXPO_OFFLINE=1`. Docs.expo.dev nije bio dostupan — API NativeTabs provjeren iz tipova u `node_modules/expo-router` (SDK 58).
- Splash: uklonjen `preventAutoHideAsync` (template ga je skrivao animiranim overlayem koji je obrisan) — splash se sad skriva automatski.
- Nije testirano na uređaju/emulatoru (samo bundle). Vrijedi jednom pokrenuti `npx expo start` i provjeriti tabove na telefonu.

**Sljedeće:** korak 2 — test runner za `src/core/**` (jest-expo ili vitest) + `npm test`.

## 2026-11-05 · Korak 0 — Skeleton
- Kreiran Expo projekt (default template, Expo SDK 58, Expo Router, TypeScript).
- Dodani `docs/CONCEPT.md`, `docs/BUILD_PLAN.md`, `docs/PROGRESS.md`, `CLAUDE.md`.
- Odluke: osnovni XP + streak već u fazi 1; LLM raspoređivač od prve verzije; Supabase cloud (account kasnije, do tada lokalno).
- Napomena: default template ima 3 TS greške (CSS module importi u `animated-icon.web.tsx`, `constants/theme.ts`, i tip u `app-tabs.web.tsx`) — sve su u primjer kodu koji korak 1 briše.
- **Sljedeće:** korak 1 — čišćenje templatea + 5 tabova.
