# Dokumentacja techniczna i utrzymaniowa projektu Z NIM NIE ROBIĘ

Kompletny opis architektury, konfiguracji, uruchamiania, walidacji oraz wdrażania aplikacji mobilnej i webowej `Z NIM NIE ROBIĘ` (`z-nim-nie-robie`, wersja `2.4.1`). Ten plik jest nadrzędnym dokumentem technicznym projektu. W razie rozbieżności między starszymi notatkami a tym plikiem wiążący jest stan opisany tutaj oraz bieżący kod źródłowy.

## Spis treści

1. [Nazwa, cel, odbiorcy i granice projektu](#1-nazwa-cel-odbiorcy-i-granice-projektu)
2. [Aktualny stan projektu i znane ograniczenia](#2-aktualny-stan-projektu-i-znane-ograniczenia)
3. [Mapa istotnych folderów i plików](#3-mapa-istotnych-folderów-i-plików)
4. [Architektura i przepływ danych](#4-architektura-i-przepływ-danych)
5. [Wymagania środowiskowe i wersje narzędzi](#5-wymagania-środowiskowe-i-wersje-narzędzi)
6. [Pierwsze uruchomienie od czystego środowiska](#6-pierwsze-uruchomienie-od-czystego-środowiska)
7. [Konfiguracja i pliki poświadczeń](#7-konfiguracja-i-pliki-poświadczeń)
8. [Codzienne używanie aplikacji](#8-codzienne-używanie-aplikacji)
9. [Wprowadzanie zmian i obowiązek aktualizowania dokumentacji](#9-wprowadzanie-zmian-i-obowiązek-aktualizowania-dokumentacji)
10. [Walidacja i wykonane kontrole](#10-walidacja-i-wykonane-kontrole)
11. [Wdrożenie, przechowywanie danych i kopie zapasowe](#11-wdrożenie-przechowywanie-danych-i-kopie-zapasowe)
12. [Rozwiązywanie problemów i najbliższe kroki](#12-rozwiązywanie-problemów-i-najbliższe-kroki)

## 1. Nazwa, cel, odbiorcy i granice projektu

`Z NIM NIE ROBIĘ` (identyfikator pakietu `pl.znimnierobie.app`, domena produkcyjna `https://znimnierobie.pl`) to wieloplatformowy zegar rundowy połączony z algorytmem dobierania par na salę brazylijskiego jiu-jitsu oraz grapplingu. Aplikacja powstaje na bazie Expo SDK 58, React Native 0.88.1 oraz TypeScript 6.0.3 i z jednego drzewa kodu obsługuje tablety i telefony z Androidem, iOS oraz przeglądarki internetowe.

Narzędzie jest pisane dla pełnoletnich trenerów i instruktorów prowadzących grupowe sparingi, zadaniówki oraz drille techniczne. Głównym urządzeniem docelowym jest dziesięciocalowy tablet ustawiony poziomo przy macie lub zawieszony na ścianie, natomiast układ automatycznie przełącza się w pionową kolumnę na wąskich ekranach telefonów od szerokości `360 px` wzwyż. Interfejs i strona polityki prywatności działają po polsku (`PL`), angielsku (`EN`) i brazylijskim portugalsku (`PT`).

Granice projektu są celowo wąskie. Program nie ma kont użytkowników, zdalnego serwera bazodanowego, synchronizacji między urządzeniami, płatności, reklam ani telemetrii. Nie prowadzi ewidencji składek członkowskich ani drabinek turniejowych. Cały skład klubu i historia stoczonych rund zostają wyłącznie w pamięci lokalnej urządzenia trenera.

## 2. Aktualny stan projektu i znane ograniczenia

Wersja `2.4.1` (`android.versionCode: 17`, `ios.buildNumber: "5"`) jest wersją produkcyjną publikowaną w Google Play i w wydaniach GitHub Releases. Zastąpiła `2.4.0`, która zamykała się na Androidzie przy starcie. Pod adresem `https://znimnierobie.pl` działa nadal build `2.4.0`, bo w przeglądarce tego błędu nie ma. Serwer ma też ostrzejszy nagłówek `Content-Security-Policy` niż `public/.htaccess` w repozytorium, więc przed `npm run release:web` trzeba oba pliki uzgodnić.

Co działa i zostało zweryfikowane:

- Cztery tryby zajęć na macie (klasyczne sparingi, zadaniówki w trójkach dzielone na sześć etapów, zadaniówki w dwójkach ze zmianą pozycji w połowie rundy oraz drille w stałych parach).
- Dokładny solver programowania dynamicznego na 32-bitowych maskach bitowych dla grup do 12 osób oraz przeszukiwanie wiązkowe dla większych sal, obsługujące unikanie powtórek, separację gości (`GOŚĆ`), zgodność stroju (`GI` i `NO-GI`), trzy tryby walk kobiecych (`WYŁ.`, `PRIORYTET`, `ZAWSZE`), podział wagowy na dwie grupy oraz listę `BEZ PAUZY (VIP)`.
- Zegar oparty na czasie zegara systemowego (`Date.now()`), odporny na usypianie kart w przeglądarce i długie rundy, z obsługą gongu, podwójnego sygnału na 10 sekund przed końcem i ściszania muzyki w tle przez `expo-audio` bez uprawnień do mikrofonu.
- Lokalne zarządzanie bazą klubową (dodawanie, edycja, filtrowanie, trwałe usuwanie zawodnika, waga dziesiętna od 10 do 300 kg), korekta składu w trakcie rundy (`WYPADŁ` do końca zajęć lub `ODPOCZYWA 1 RUNDĘ` na gniazdach rundowych) oraz okno statystyk z rankingiem frekwencji i najczęstszych par.
- Warstwa webowa w `public/` z własnym szablonem `index.html`, stroną błędu `404.html`, plikami `robots.txt` (RFC 9309 + `Content-Signal`), `sitemap.xml`, `manifest.webmanifest`, banerem `og-image.png`, zewnętrznym skryptem `/privacy/privacy.js`, lekkimi logotypami WebP oraz regułami Apache `.htaccess` ustawiającymi `Content-Security-Policy` (`script-src 'self'`), `Strict-Transport-Security`, `COOP`, `CORP`, `COEP`, `Permissions-Policy` i blokadę wykonywania plików `.php`.
- Utwardzony skrypt publikacji `scripts/deploy-web.mjs` wymuszający szyfrowane połączenie FTPS (`TLSv1.2+`) w trybie fail-closed, walidację drzewa `dist/` przeciw dowiązaniom symbolicznym i niechcianym plikom ukrytym oraz selektywną kopię zapasową przed nadpisaniem serwera.

Znane ograniczenia i kwestie otwarte:

- W drzewie zależności deweloperskich (`eslint` oraz `@expo/cli`) pozostaje przechodnia paczka `cross-spawn@7.0.6` ze zgłoszeniem `CVE-2026-137199`, ponieważ wskazane w bazie podatności wersje `7.1.0` oraz `6.0.7` nie zostały dotąd opublikowane w rejestrze npm. Pakiet nie trafia do paczki przeglądarkowej ani mobilnej.
- Kompilator `typescript` jest utrzymywany na linii `6.0.3`, a `eslint` na linii `9.39.5`. Przejście na `typescript@7.x` usuwa klasyczne API kompilatora JS używane przez `ts-api-utils` i loader testów jednostkowych w `tests/engine-and-helpers.test.mjs`, natomiast `eslint@10.x` łamie kompatybilność wtyczek w `eslint-config-expo@58.0.4`.
- Architektura `react-native-web@0.21.4` wstrzykuje arkusz stylów atomowych i dynamiczne atrybuty `style` w czasie działania, dlatego nagłówek `Content-Security-Policy` musi dopuszczać `'unsafe-inline'` w dyrektywie `style-src` (przy jednoczesnej pełnej blokadzie inline JS przez `script-src 'self'`).
- Konfiguracja `ios` w `app.json` jest utrzymywana, ale budowanie natywnej paczki na urządzenia Apple nie zostało zweryfikowane na maszynie macOS z Xcode i kontem Apple Developer.

## 3. Mapa istotnych folderów i plików

| Ścieżka | Rola |
| --- | --- |
| `z-nim-nie-robie.code-workspace` | Plik obszaru roboczego VS Code wskazujący katalog główny projektu, kodowanie UTF-8, lokalny SDK TypeScript i wykluczenia indeksowania artefaktów budowania. |
| `package.json` | Manifest pakietu npm, skrypty uruchomienia, testów, lintowania i wydań oraz lista zależności z regułą `overrides` dla `minimatch`. |
| `package-lock.json` | Zamrożone drzewo zależności npm gwarantujące powtarzalną instalację. |
| `app.json` | Konfiguracja Expo dla Androida, iOS i Web, wersje wydania, wtyczki `expo-audio`, `expo-splash-screen` oraz `with-adi-registration`. |
| `eas.json` | Profile budowania w chmurze EAS (`development`, `preview`, `production`) oraz konfiguracja automatycznej wysyłki AAB do Google Play. |
| `tsconfig.json` | Konfiguracja TypeScript w trybie `strict` z aliasem `@/*` wskazującym katalog główny. |
| `eslint.config.js` | Płaska konfiguracja ESLint 9 oparta na `eslint-config-expo/flat` z obsługą prefiksu `_` dla celowo nieużywanych zmiennych. |
| `app/_layout.tsx` | Korzeń nawigacji Expo Router spinający motyw kolorystyczny, ekran powitalny i główną blokadę wygaszania ekranu. |
| `app/(tabs)/_layout.tsx` | Układ pojedynczego ekranu z wyłączonym dolnym paskiem zakładek (`tabBar={() => null}`). |
| `app/(tabs)/index.tsx` | Kompletny interfejs aplikacji obejmujący ustawienia, formularz składu, zegary rundowe, siatki par, okna modalne, statystyki, dźwięk i dostępność klawiaturową. |
| `app/(tabs)/engine/matchmaker.ts` | Czysty algorytm dobierania par sparingowych i rotacji pauz (32-bitowe DP na maskach bitowych dla grup do 12 osób oraz przeszukiwanie wiązkowe). |
| `app/(tabs)/i18n.ts` | Słownik wszystkich komunikatów interfejsu, etykiet ARIA i podpowiedzi w językach `PL`, `EN` i `PT`. |
| `app/(tabs)/types.ts` | Definicje typów domenowych dla zawodników, par, historii walk, sesji statystyk i opcji sparingowych. |
| `app/(tabs)/README.md` | Krótki przewodnik po zawartości katalogu `app/(tabs)` odsyłający do dokumentacji głównej. |
| `constants/training-helpers.ts` | Walidatory wagi i formularza, sanityzacja danych odczytywanych z pamięci lokalnej, składanie trójek i logika gniazd odpoczynku na jedną rundę. |
| `hooks/use-safe-keep-awake.ts` | Bezpieczna nakładka na `expo-keep-awake` oraz przeglądarkowe `WakeLock`, odnawiająca blokadę ekranu po powrocie do karty. |
| `hooks/use-color-scheme.ts` | Odczyt schematu kolorów systemu na platformach natywnych. |
| `hooks/use-color-scheme.web.ts` | Hydratacja schematu kolorów w przeglądarce z użyciem `useSyncExternalStore`. |
| `tests/engine-and-helpers.test.mjs` | Zestaw 14 testów jednostkowych Node.js weryfikujących solver par, trójki, sanityzację pamięci lokalnej i zabezpieczenia skryptu FTPS. |
| `scripts/deploy-web.mjs` | Skrypt wdrożenia statycznej paczki `dist/` na serwer FTPS z kontrolą `TLSv1.2+`, walidacją plików ukrytych i selektywnym backupem do `backups/`. |
| `plugins/with-adi-registration.js` | Wtyczka konfiguracyjna Expo kopiująca token weryfikacji dewelopera Google Play do zasobów Androida podczas prebuildu. |
| `plugins/adi-registration.properties.example` | Szablon pliku weryfikacyjnego Google Play pokazujący wymagane położenie pliku bez prawdziwego tokenu. |
| `public/index.html` | Szablon HTML aplikacji webowej z metadanymi SEO/Open Graph, danymi Schema.org JSON-LD i semantyczną treścią przed hydratacją Reacta. |
| `public/404.html` | Statyczna strona błędu HTTP 404 z dyrektywą `noindex` i nawigacją powrotną. |
| `public/.htaccess` | Konfiguracja serwera Apache wymuszająca HTTPS, prawdziwy kod 404, kompresję, cache assetów, blokadę PHP i nagłówki bezpieczeństwa HTTP. |
| `public/privacy/index.html` | Samodzielna, trójjęzyczna strona polityki prywatności serwowana pod adresem `/privacy/`. |
| `public/privacy/privacy.js` | Zewnętrzny skrypt przełączania języka na stronie `/privacy/`, wydzielony pod wymogi `script-src 'self'` w CSP. |
| `public/robots.txt` | Reguły indeksowania RFC 9309 rozdzielające wyszukiwarki i indeksy odpowiedzi AI od crawlerów trenujących modele. |
| `public/sitemap.xml` | Mapa witryny ze ścieżkami produkcyjnymi `https://znimnierobie.pl/` oraz `https://znimnierobie.pl/privacy/`. |
| `public/manifest.webmanifest` | Manifest instalacji aplikacji webowej z kolorystyką `#07111F`. |
| `public/og-image.png` | Karta podglądu Open Graph (`1200x630 px`) dla udostępnień linku w komunikatorach i mediach społecznościowych. |
| `assets/` | Sygnały dźwiękowe MP3 (`boxing-bell`, `short-beep`, `side_stick_1`, `applause`), ikony mobilne w `assets/images/` oraz logotypy PNG (mobile) i WebP (web). |
| `docs/privacy-policy.md` | Wersja źródłowa polityki prywatności w formacie Markdown w trzech językach. |
| `docs/play-store/` | Instrukcja budowania i wysyłki AAB (`build-and-submit.md`), deklaracje Data Safety i IARC, opisy sklepowe oraz grafiki i zrzuty tabletowe. |
| `Screenshots/pl/`, `en/`, `pt/` | Zestawy po 20 zrzutów ekranu interfejsu dla polskiej, angielskiej i portugalskiej wersji językowej `README`. |
| `CHANGELOG.md`, `en.md`, `pt-BR.md` | Zapis zmian w kolejnych wydaniach w trzech wersjach językowych. |
| `LICENSE` | Zastrzeżenie praw autorskich autora z udostępnieniem kodu wyłącznie do wglądu. |

## 4. Architektura i przepływ danych

Punktem wejścia aplikacji wskazanym w `package.json` jest `expo-router/entry`. Router ładuje `app/_layout.tsx` (gdzie uruchamiana jest globalna blokada wygaszania ekranu `useSafeKeepAwake('BJJ_TIMER_ROOT')`), następnie `app/(tabs)/_layout.tsx`, a stamtąd właściwy ekran `app/(tabs)/index.tsx`. Aplikacja nie używa wielostronicowej nawigacji stosowej podczas treningu. Zamiast tego przełącza widoki wewnętrzną maszyną stanów `currentScreen` (`langPicker`, `settings`, `timer`, `zadaniowki_timer`, `finished`), co zapobiega przypadkowemu cofnięciu rundy przyciskiem wstecz na tablecie i zachowuje ciągłość odtwarzaczy audio.

Przepływ danych dzieli się na trzy odseparowane warstwy:

1. Warstwa czystej logiki domenowej w `app/(tabs)/engine/matchmaker.ts` oraz `constants/training-helpers.ts` nie importuje komponentów React Native i przyjmuje niemutowalne tablice obiektów `RealPlayer` oraz mapę historii `Map<string, HistoryRecord>`. Funkcja `generateRound` oddziela dzieci od dorosłych (promując najcięższe dziecko do najbezpieczniejszego dorosłego tylko przy obustronnej nieparzystości), wylicza koszt każdej pary według siedmiostopniowej hierarchii kryteriów i zwraca nowe zestawienia `matches` oraz listę osób pauzujących `resting`. Po starcie fazy walki `applyRoundResult` zwraca zaktualizowaną kopię zawodników z naliczonym długiem pauzy i licznikiem kolejnych walk.
2. Warstwa zegara i dźwięku w `app/(tabs)/index.tsx` trzyma docelowy znacznik końca fazy w `phaseEndTimeRef` (`Date.now() + ms`) i odświeża pozostały czas co `200 ms`. Dzięki temu uśpienie wątku JS lub przełączenie karty w przeglądarce nie powoduje opóźnienia gongu. Na 12 sekund przed końcem fazy uruchamia się bezgłośna pętla podtrzymująca priorytet audio (`interruptionMode: 'duckOthers'`), która ścisza muzykę w tle przed klaśnięciem na 10 sekund i końcowym gongiem.
3. Warstwa trwałości danych korzysta z `@react-native-async-storage/async-storage` (na urządzeniach mobilnych pamięć wewnętrzna aplikacji, a na Web standardowe `window.localStorage`). Każdy odczyt przechodzi przez funkcje `sanitizeStoredPlayers` oraz `sanitizeTrainingHistory`, które odrzucają uszkodzone rekordy, wymuszają przedział wagi od 10 do 300 kg i zamieniają pseudonimy na wielkie litery.

Źródłami prawdy dla utrwalanych danych po stronie klienta są wyłącznie poniższe klucze pamięci lokalnej:

| Klucz pamięci | Zakres | Przechowywana zawartość |
| --- | --- | --- |
| `BJJ_PLAYERS_DB` | Aplikacja główna | Tablica JSON obiektów `RealPlayer` tworzących stałą bazę klubową (zawsze z `isGuest: false`). |
| `BJJ_SKILL_LEVEL_SCHEMA_VERSION` | Aplikacja główna | Wersja schematu poziomów zaawansowania (`"2"`), sterująca jednorazową migracją starszych wpisów. |
| `BJJ_TRAINING_HISTORY` | Aplikacja główna | Tablica JSON zakończonych sesji `TrainingSession` wykorzystywana w oknie statystyk. |
| `BJJ_LANGUAGE` | Aplikacja główna | Wybrany kod języka interfejsu (`"PL"`, `"EN"` lub `"PT"`). |
| `privacy-lang` | Podstrona `/privacy/` | Wybrany język statycznej strony polityki prywatności (`"pl"`, `"en"` lub `"pt"`), z domyślnym odczytem `BJJ_LANGUAGE`. |

W wersji przeglądarkowej eksport `npx expo export --platform web` łączy statyczną zawartość katalogu `public/` ze zbudowanymi paczkami JS w `dist/`. Przed załadowaniem JavaScriptu przeglądarka i roboty indeksujące otrzymują z `public/index.html` pełne metadane oraz semantyczną kartę `<main>` wewnątrz `#root`, którą React zastępuje po zamontowaniu komponentu `App`.

## 5. Wymagania środowiskowe i wersje narzędzi

Wymagania potwierdzone i przetestowane w bieżącym środowisku deweloperskim (Windows):

| Narzędzie lub pakiet | Wersja potwierdzona | Uwagi eksploatacyjne |
| --- | --- | --- |
| System operacyjny | Windows 10 / 11 x64 | Kod projektu jest niezależny od systemu, wszystkie skrypty npm działają także na macOS i Linuksie. |
| Node.js | `v26.13.0` (wymagane `>= 20.x`) | Testy jednostkowe używają wbudowanego runnera `node --test`. Node zna więcej metod niż Hermes na telefonie, więc kod aplikacji nie może używać `Array.prototype.toSorted` (pilnuje tego reguła w `eslint.config.js`). |
| npm | `11.12.1` | Menedżer pakietów właściwy dla pliku `package-lock.json` (nie mieszaj z `yarn` ani `pnpm`). |
| Expo SDK | `~58.0.26` | Spójny zestaw pakietów `expo-*` z linii SDK 58. |
| React / React Native | `19.3.1` / `0.88.1` | Wraz z `react-native-web` `^0.21.4` dla eksportu przeglądarkowego. |
| TypeScript | `~6.0.3` | Nie podnoś do linii `7.x` dopóki `eslint-config-expo` i `ts-api-utils` wymagają klasycznego API `ts.transpileModule`. |
| ESLint | `^9.39.5` | Nie podnoś do linii `10.x` przed aktualizacją wtyczek Reacta w `eslint-config-expo`. |
| Docelowy Android | Android `7.0+` | Najlepsza czytelność na tabletach około 10,5 cala w orientacji poziomej oraz na telefonach od `360 px` szerokości. |

Wymagania zewnętrzne i nieustalone na samej stacji roboczej:

- `eas-cli` (`>= 18.5.0`) oraz aktywne logowanie na konto Expo właściciela (`owner: "simon_on"`) są wymagane wyłącznie przy budowaniu paczek Android AAB/APK w chmurze EAS (`npm run release:android`).
- Poświadczenia serwera hostingowego w pliku `.secrets/ftp.json` są wymagane wyłącznie do publikacji wersji WWW (`npm run release:web`). Sam eksport lokalny `npx expo export --platform web` nie wymaga żadnych sekretów.
- Konto serwisowe Google Cloud w pliku `.secrets/play-service-account.json` oraz opcjonalny token `plugins/adi-registration.properties` są wymagane do automatycznej wysyłki wydania do Google Play. Lokalna obecność i aktualność tych plików na maszynie wydawniczej właściciela jest nieustalona z poziomu samego repozytorium (pliki są słusznie wykluczone z Gita).
- Środowisko macOS z Xcode i kontem Apple Developer do budowy natywnej paczki iOS jest nieustalone (brak lokalnej weryfikacji buildu iOS).

## 6. Pierwsze uruchomienie od czystego środowiska

Otwórz projekt w VS Code za pomocą pliku obszaru roboczego `z-nim-nie-robie.code-workspace` (`Plik -> Otwórz obszar roboczy z pliku...` albo `code z-nim-nie-robie.code-workspace` z terminala). Wszystkie poniższe polecenia wykonuj w katalogu głównym projektu (tam, gdzie leży `package.json`).

1. Zainstaluj zależności z pliku blokady:
   ```powershell
   npm install
   ```
   Oczekiwany rezultat: utworzenie katalogu `node_modules/` bez błędów instalacji.

2. Potwierdź przejście testów jednostkowych, kontroli typów i lintera przed rozpoczęciem pracy:
   ```powershell
   npm test
   npx tsc --noEmit
   npm run lint
   ```
   Oczekiwany rezultat: `pass 14` i `fail 0` w `npm test` oraz brak komunikatów błędów z `tsc` i `eslint`.

3. Uruchom interaktywny serwer deweloperski Expo:
   ```powershell
   npx expo start
   ```
   Oczekiwany rezultat: start bundlera Metro z kodem QR i skrótami klawiszowymi (`w` otwiera podgląd w przeglądarce, `a` uruchamia aplikację na podłączonym emulatorze lub urządzeniu z Androidem).

4. Aby zbudować produkcyjną wersję statyczną strony WWW bez dotykania serwera zdalnego:
   ```powershell
   npx expo export --platform web
   ```
   Oczekiwany rezultat: wygenerowanie katalogu `dist/` zawierającego `index.html`, `404.html`, `privacy/index.html`, `privacy/privacy.js`, `.htaccess`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `og-image.png` oraz zahaszowane paczki JS i assety w `_expo/` i `assets/`. Po lokalnych testach usuń tymczasowy katalog `dist/`, jeśli nie wykonujesz od razu wdrożenia.

## 7. Konfiguracja i pliki poświadczeń

Projekt nie używa plików `.env` w kodzie aplikacji klienckiej, ponieważ cała logika działa po stronie urządzenia bez zewnętrznych kluczy API. Konfiguracja dzieli się na pliki jawne w repozytorium (`app.json`, `eas.json`, `public/.htaccess`) oraz lokalne pliki poświadczeń wydawniczych przechowywane poza Gitem w katalogu `.secrets/` i `plugins/`.

### Plik `.secrets/ftp.json` (wymagany tylko dla `npm run deploy:web` i `npm run release:web`)

Skrypt `scripts/deploy-web.mjs` odczytuje ten plik przy starcie. Dostęp do konta FTPS pochodzi z panelu hostingu obsługującego domenę `znimnierobie.pl`.

| Parametr | Typ | Wymagalność | Znaczenie i zachowanie domyślne |
| --- | --- | --- | --- |
| `host` | `string` | Wymagany | Nazwa hosta serwera FTPS operatora hostingu. |
| `port` | `number` | Opcjonalny | Port serwera FTPS, domyślnie `21` (Explicit FTPS z `AUTH TLS`). |
| `user` | `string` | Wymagany | Login konta FTP ograniczonego do katalogu domeny. |
| `password` | `string` | Wymagany | Hasło konta FTP (nigdy nie trafia do logów konsoli ani repozytorium). |
| `secure` | `boolean` lub `"implicit"` | Opcjonalny (domyślnie `true`) | Wymusza szyfrowanie TLSv1.2+. Ustawienie `false` kończy skrypt błędem, chyba że jawnie podano flagę `--allow-insecure-ftp`. |
| `remoteDir` | `string` | Opcjonalny | Docelowy katalog zdalny na serwerze, domyślnie `"/"`. |
| `rejectUnauthorized` | `boolean` | Opcjonalny (domyślnie `true`) | Weryfikuje łańcuch certyfikatu TLS względem zaufanych urzędów CA. Wyłączenie wymaga flagi `--allow-self-signed`. |
| `tlsServername` | `string` | Opcjonalny | Alternatywna nazwa hosta weryfikowana w certyfikacie TLS współdzielonego hostingu, gdy certyfikat nie pasuje bezpośrednio do pola `host` (dla domeny `znimnierobie.pl` domyślnie dopuszczany jest certyfikat `ftp.cyber-folks.pl`). |

Bezpieczny przykład struktury `.secrets/ftp.json` (wartości zastępcze):

```json
{
  "host": "ftp.przykladowy-hosting.pl",
  "port": 21,
  "user": "deploy_znimnierobie",
  "password": "ZASTAP_LOKALNYM_HASLEM_Z_PANELU_HOSTINGU",
  "secure": true,
  "remoteDir": "/public_html"
}
```

### Pozostałe pliki poświadczeń wydawniczych (Android / Google Play)

| Ścieżka pliku | Wymagalność | Przeznaczenie i sposób uzyskania |
| --- | --- | --- |
| `.secrets/play-service-account.json` | Wymagany przy `eas submit` (`npm run release:android`) | Klucz JSON konta serwisowego Google Cloud z włączonym Google Play Android Developer API i uprawnieniami wydawniczymi dla pakietu `pl.znimnierobie.app` (szczegóły w [docs/play-store/build-and-submit.md](docs/play-store/build-and-submit.md)). |
| `plugins/adi-registration.properties` | Opcjonalny w `preview`, zalecany w `production` | Token weryfikacji właściciela pakietu pobierany z Google Play Console (wzór w [plugins/adi-registration.properties.example](plugins/adi-registration.properties.example)). Przy braku pliku wtyczka wypisuje ostrzeżenie i pomija kopiowanie. |

## 8. Codzienne używanie aplikacji

Typowy przebieg prowadzenia treningu na sali wygląda następująco:

1. Przy pierwszym uruchomieniu na nowym tablecie lub w świeżej przeglądarce pojawia się ekran wyboru języka (`Polski`, `English`, `Português`). Wybór zapisuje się w `BJJ_LANGUAGE`, a później można go zmienić okrągłymi przyciskami `PL`, `EN`, `PT` na dole lewej kolumny.
2. W panelu `Dodaj zawodnika` wpisujesz pseudonim (do 35 znaków) oraz wagę w kilogramach (od `10` do `300`, z kropką lub przecinkiem dziesiętnym, np. `82,5`), wybierasz kategorię (`KID` lub `ADULT`), strój (`GI` lub `NO-GI`), płeć, poziom zaawansowania dorosłego (`POCZ.`, `ŚR.ZAAW.`, `ZAAW.`, `PRO`) i ewentualnie przełącznik `GOŚĆ`. Zatwierdzenie dopisuje osobę na dzisiejszą matę oraz do trwałej bazy klubowej `BJJ_PLAYERS_DB` (z wyzerowaną flagą gościa, bo status gościa obowiązuje wyłącznie na pojedynczych zajęciach).
3. Na kolejnych treningach klikasz `DODAJ Z BAZY`, wyszukujesz lub zaznaczasz obecnych dziś klubowiczów i przenosisz całą grupę na matę jednym przyciskiem. Kliknięcie kafelka na macie ładuje dane zawodnika do edycji, ikona `X` zdejmuje go z dzisiejszej maty, a ikona kosza w oknie bazy klubowej kasuje wpis na stałe po potwierdzeniu.
4. W sekcji `Czas i rytm rund` ustawiasz długość rundy w minutach (`0,1` do `120`), czas przygotowania w sekundach (`1` do `900`), czas przerwy w sekundach (`1` do `900`) oraz liczbę rund (`1` do `100`).
5. Wybierasz jeden z czterech wariantów pracy (`SPARINGI`, `ZADANIÓWKI -> TRÓJKI`, `ZADANIÓWKI -> DWÓJKI` albo `DRILLE`). W sparingach możesz dodatkowo wskazać osoby `BEZ PAUZY (VIP)`, ustawić czterostopniowy suwak między stażem a wagą, kolejność walk, podział wagowy sali z automatycznie wyliczanym progiem kilogramów oraz tryb walk kobiecych.
6. Po kliknięciu przycisku `START` aplikacja przechodzi przez fazy `PREP` (podgląd kart z parami), `WORK` (pełnoekranowy zegar walki) i `REST` (przerwa z natychmiastowym podglądem par wyliczonych na następną rundę). W przeglądarce klawisz `Spacja` zatrzymuje i wznawia odliczanie, a `Escape` zamyka otwarte okna modalne i przywraca fokus na przycisk wywołujący.
7. Jeśli w trakcie zajęć ktoś dozna urazu lub musi zejść z maty, przycisk `KTOŚ WYPADŁ?` zatrzymuje zegar i pozwala oznaczyć zejście do końca treningu (`WYPADŁ`) albo pauzę na jedną najbliższą kolejkę danej osoby (`ODPOCZYWA 1 RUNDĘ`). Po zamknięciu ostatniej rundy sesja dopisuje się jednokrotnie do `BJJ_TRAINING_HISTORY` i staje się widoczna pod przyciskiem statystyk (`📊`).

## 9. Wprowadzanie zmian i obowiązek aktualizowania dokumentacji

Przy rozbudowie projektu trzymaj się ustalonego podziału odpowiedzialności plików:

- Cała matematyka parowania, wag kar, rotacji pauz i składania trójek musi pozostać w czystych modułach `app/(tabs)/engine/matchmaker.ts` oraz `constants/training-helpers.ts`, bez zależności od Reacta czy DOM, i mieć pokrycie w `tests/engine-and-helpers.test.mjs`.
- Każdy napis widoczny dla użytkownika, komunikat błędu oraz etykieta `accessibilityLabel` / `aria-label` w aplikacji trafia do słownika `app/(tabs)/i18n.ts` we wszystkich trzech językach (`PL`, `EN`, `PT`), nigdy jako zaszyty literał w JSX.
- Nowe kontrolki dotykowe w `app/(tabs)/index.tsx` oraz na statycznych podstronach w `public/` muszą zachowywać minimalny wymiar `44x44 px` na widoku mobilnym `360x800`, kontrast tekstu minimum `4.5:1` na ciemnym tle (`#07111F` / `#111A27`) oraz pełną obsługę klawiatury i ról ARIA.
- Na podstronach statycznych w `public/` nie wolno dodawać skryptów inline `<script>` z kodem JS (poza nie-wykonywalnymi blokami `application/ld+json`) ani atrybutów zdarzeń w HTML (takich jak `onclick`), ponieważ produkcyjny nagłówek `Content-Security-Policy` dopuszcza wyłącznie zewnętrzne skrypty `script-src 'self'`.
- Ponieważ projekt jest repozytorium publikowanym na GitHubie (`drozdzszymon/z-nim-nie-robie`), obowiązuje całkowity zakaz dodawania do repozytorium, śledzonego `.gitignore` oraz paczek wdrożeniowych jakichkolwiek plików instrukcji dla AI (`.github/instructions/*`, `copilot-instructions.md`, `AGENTS.md`, `CLAUDE.md`) oraz zakaz dopisywania stopek `Co-authored-by: Copilot` do wiadomości commitów.

### Obowiązkowa zasada utrzymywania dokumentacji

Każda zmiana funkcji, logiki parowania, struktury katalogów, konfiguracji, zależności, komend, nagłówków serwerowych, procesu pracy lub stanu projektu wymaga zaktualizowania odpowiednich sekcji w `DOKUMENTACJA.md` oraz powiązanych opisów w `README.md` (a przy zmianach wydawniczych i prawnych także `README.en.md`, `README.pt-BR.md`, `CHANGELOG*.md`, `docs/privacy-policy.md` i `public/privacy/index.html`) w ramach tego samego zadania. Zadanie inżynierskie nie jest zakończone, dopóki dokumentacja w repozytorium nie odpowiada rzeczywistemu stanowi kodu.

## 10. Walidacja i wykonane kontrole

Podstawowy zestaw kontroli wykonywany w katalogu głównym po każdej zmianie kodu lub konfiguracji:

| Polecenie | Zakres sprawdzenia | Kryterium powodzenia |
| --- | --- | --- |
| `npm test` | 15 testów jednostkowych silnika `matchmaker.ts`, pomocników `training-helpers.ts` oraz zabezpieczeń `scripts/deploy-web.mjs`, w tym parowanie bez `toSorted`, tak jak na telefonie. | Kod wyjścia `0`, `pass 15`, `fail 0`. |
| `npx tsc --noEmit` | Pełna kontrola typów TypeScript 6 w trybie `strict`. | Kod wyjścia `0`, puste wyjście błędów. |
| `npm run lint` | Analiza statyczna ESLint 9 dla plików `.ts`, `.tsx`, `.js` i `.mjs` (w tym `public/privacy/privacy.js`). | Kod wyjścia `0`, `0` błędów i `0` ostrzeżeń. |
| `npx expo export --platform web` | Produkcyjny build statycznej aplikacji webowej do katalogu `dist/`. | Kod wyjścia `0`, wygenerowany `dist/index.html` oraz paczki w `dist/_expo/static/js/web/`. |
| `npx expo export --platform android --output-dir %TEMP%\bjj-android-check` | Próbna kompilacja paczki natywnej i bajtkodu Hermes (`.hbc`) bez wysyłania buildu do chmury EAS. | Kod wyjścia `0`, wygenerowany plik `entry-*.hbc` i `metadata.json` (po teście usuń katalog tymczasowy). |

Przed wysłaniem wydania do Google Play zainstaluj plik `.apk` z profilu `preview` na emulatorze Androida albo na telefonie i uruchom aplikację. Testy w Node i eksport Web nie wykryją metody, której nie ma Hermes.

Zakres sprawdzeń wydania `2.4.1` (31 grudnia 2026 r.):

- `npm test` `15/15`, `npx tsc --noEmit` i `npm run lint` bez błędów.
- Emulator Pixel 7 z Androidem 16 (API 36): start aplikacji, sparingi z przerwą i oknem wypisywania, zadaniówki w trójkach, drille, baza klubowa, statystyki, obrót ekranu i aktualizacja z `2.3.0` z zachowaniem danych.

Wcześniejsze sprawdzenia wydania `2.4.0` (2 grudnia 2026 r.):

- Zaliczone wszystkie powyższe komendy (`npm test` `14/14`, `npx tsc --noEmit`, `npm run lint`, eksport Web i eksport Android Hermes).
- Przeprowadzony lokalny audyt przeglądarkowy Playwright na rozdzielczościach `360x800`, `768x1024` i `1440x900` w schematach `light` i `dark` (`30` widoków, `0` niechcianego poziomego scrolla, `0` ucięć tekstu, `0` kolizji kontrolek, `0` celów dotykowych poniżej `44x44 px`), test trzech silników (`Chromium 159`, `Firefox 159`, `WebKit 27.2`) z aktywnym nagłówkiem `CSP` oraz audyt dostępności `axe-core` WCAG 2.2 AA (`0` naruszeń w `21` skanach).
- Zmierzone mediany Google Lighthouse z 3 przebiegów na lokalnym buildzie produkcyjnym (`/` mobile `84 / 100 / 100 / 100` z `LCP 649 ms`, `/` desktop `100 / 100 / 100 / 100` z `LCP 178 ms`, `/privacy/` mobile i desktop `100 / 100 / 100 / 100`), techniczny skan `seo-audit.mjs` (`SEO Score 93/100`, `GEO Score 99/100`, `P1: 0`), walidacja W3C narzędziami `vnu.jar` i `css-validator.jar` (`0` błędów w plikach projektu i arkuszach CSS) oraz pięć skanerów bezpieczeństwa (`Cloudflare security-audit`, `Ship Safe`, `Trivy`, `OWASP ZAP`, `Nuclei`).
- Kontrole niewykonane w tym przebiegu z przyczyn zewnętrznych obejmują test dymny wdrożonej produkcji na `https://znimnierobie.pl` (wdrożenie celowo wstrzymane przez właściciela do końca prac wieloetapowych) oraz budowę natywną na fizycznym środowisku iOS/macOS.

## 11. Wdrożenie, przechowywanie danych i kopie zapasowe

### Wdrożenie aplikacji webowej (`znimnierobie.pl`)

Publikację wersji przeglądarkowej uruchamia z katalogu głównego jedno polecenie:

```powershell
npm run release:web
```

Polecenie wykonuje najpierw `expo export --platform web`, a następnie uruchamia `node scripts/deploy-web.mjs`. Skrypt przed otwarciem połączenia sprawdza cały katalog `dist/` funkcją `validateDeployBundleTree` (odrzuca dowiązania symboliczne oraz wszelkie pliki zaczynające się od kropki poza `.htaccess`, co uniemożliwia przypadkowe wysłanie plików `.env` lub sekretów), łączy się z serwerem przez jawne FTPS `TLSv1.2+`, pobiera z serwera kopię zapasową wyłącznie tych plików i katalogów aplikacji, które mają zostać nadpisane, zapisuje ją lokalnie w `backups/www-<RRRR-MM-DDTHH-MM-SS-sssZ>/` i dopiero po udanym zapisie kopii wgrywa zawartość `dist/`. Jeżeli pobranie kopii zapasowej się nie powiedzie, skrypt przerywa działanie bez dotykania plików produkcyjnych.

Samo sprawdzenie łączności FTPS i wylistowanie katalogu zdalnego bez wysyłania plików wykonasz komendą:

```powershell
node scripts/deploy-web.mjs --list
```

W razie awarii po wdrożeniu odtworzenie poprzedniej wersji webowej polega na wgraniu zawartości odpowiedniego podkatalogu `backups/www-<znacznik-czasu>/` z powrotem do `remoteDir` na serwerze FTPS oraz sprawdzeniu kodów odpowiedzi `200` dla `/`, `/privacy/`, `/robots.txt` i `/sitemap.xml` oraz kodu `404` dla nieistniejącej ścieżki.

### Publikacja mobilna w Google Play (`pl.znimnierobie.app`)

Budowanie podpisanego pliku `.aab` w chmurze Expo oraz automatyczną wysyłkę na ścieżkę produkcyjną Google Play uruchamia polecenie:

```powershell
npm run release:android
```

Pełna procedura podbijania `version` i `android.versionCode`, generowania pliku `.apk` z profilu `preview`, konfiguracji klucza `.secrets/play-service-account.json` oraz ustawiania krajów dystrybucji znajduje się w [docs/play-store/build-and-submit.md](docs/play-store/build-and-submit.md). Deklaracje formularzy Data Safety i klasyfikacji wiekowej IARC są udokumentowane w [docs/play-store/data-safety-and-rating.md](docs/play-store/data-safety-and-rating.md), parametry grafik sklepowych w [docs/play-store/graphics-spec.md](docs/play-store/graphics-spec.md), a teksty karty sklepu w trzech językach w [docs/play-store/store-listing.md](docs/play-store/store-listing.md). Treść polityki prywatności leży równolegle w [docs/privacy-policy.md](docs/privacy-policy.md) oraz w produkcyjnym pliku [public/privacy/index.html](public/privacy/index.html).

## 12. Rozwiązywanie problemów i najbliższe kroki

| Objaw lub komunikat błędu | Diagnoza przyczyny | Potwierdzona metoda naprawy |
| --- | --- | --- |
| Aplikacja zamyka się na Androidzie bez komunikatu, a w przeglądarce działa | Niezłapany błąd JavaScript. W `2.4.0` przyczyną było `toSorted()`, którego nie ma Hermes. | Podłącz telefon z włączonym debugowaniem USB albo emulator, uruchom aplikację i przeczytaj `adb logcat -d -b crash`. Szukaj wpisu `JavascriptException`. |
| `Refusing unencrypted FTP transfer` przy uruchomieniu `deploy-web.mjs` | W pliku `.secrets/ftp.json` wpisano `"secure": false`. | Zmień wartość w `.secrets/ftp.json` na `"secure": true`, aby połączenie szło po `TLSv1.2+`. |
| `Hostname/IP does not match certificate's altnames` podczas `deploy-web.mjs` | Certyfikat TLS współdzielonego hostingu jest wystawiony na główną domenę operatora zamiast na domenę klienta podaną w `host`. | Dopisz w `.secrets/ftp.json` pole `"tlsServername"` z dokładną nazwą serwera operatora widoczną w certyfikacie TLS hostingu. |
| `Disallowed hidden entry in deploy bundle` podczas `deploy-web.mjs` | W katalogu `public/` lub `dist/` znalazł się plik ukryty inny niż dozwolony `.htaccess` (np. `.DS_Store` albo `.env`). | Usuń zbędny plik ukryty z `public/` i przebuduj paczkę komendą `npx expo export --platform web`. |
| Błąd `Cannot find module` lub awaria `npm run lint` / `npm test` po aktualizacji pakietów | Podniesiono `typescript` do linii `7.x` albo `eslint` do linii `10.x`, których obecny `eslint-config-expo@58.0.4` oraz loader w `tests/` nie obsługują. | Przywróć w `package.json` wersje `typescript: "~6.0.3"` oraz `eslint: "^9.39.5"` i wykonaj `npm install`. |
| Zablokowany skrypt w konsoli przeglądarki (`Refused to execute inline script`) na `/privacy/` lub `/` | Do pliku HTML w `public/` dopisano skrypt inline lub atrybut `onclick` naruszający `script-src 'self'` z `public/.htaccess`. | Przenieś kod JavaScript do zewnętrznego pliku `.js` w `public/` ładowanego znacznikiem `<script src="/privacy/privacy.js" defer></script>` i podepnij zdarzenia przez `addEventListener`. |
| Google Play odrzuca paczkę z błędem `Version code X has already been used` | Numer `android.versionCode` w `app.json` pokrywa się z paczką wgraną wcześniej do Play Console. | Zwiększ `android.versionCode` w `app.json` powyżej najwyższego numeru widocznego w konsoli Google Play i uruchom ponownie `npm run release:android`. |
| Brak dźwięku gongu w przeglądarce przy pierwszej rundzie | Przeglądarka blokuje odtwarzanie audio przed pierwszą interakcją użytkownika ze stroną albo karta jest wyciszona. | Kliknij przycisk `START` bezpośrednio na karcie zegara (kliknięcie odblokowuje kontekst audio w `initAudio`) i sprawdź ikonę głośnika na karcie przeglądarki. |

Otwarte kwestie i najbliższe kroki:

1. Przy kolejnym przeglądzie zależności sprawdź w rejestrze npm dostępność łatki pakietu `cross-spawn` powyżej wersji `7.0.6` oraz kompatybilność nowego `eslint-config-expo` z liniami `eslint 10` i `typescript 7`.
2. Jeśli planowane będzie wydanie aplikacji w App Store, przeprowadź pełną kompilację i testy na fizycznym środowisku macOS z Xcode oraz kontem Apple Developer.
