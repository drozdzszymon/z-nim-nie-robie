# Historia zmian w projekcie Z NIM NIE ROBIĘ

Zestawienie zmian wprowadzanych w kolejnych wydaniach aplikacji według konwencji [Keep a Changelog](https://keepachangelog.com/pl/1.1.0/) oraz [Semantic Versioning](https://semver.org/lang/pl/).

Pozostałe wersje językowe znajdziesz w plikach [English](CHANGELOG.en.md) oraz [Português (BR)](CHANGELOG.pt-BR.md).

## [2.4.1] (2026-12-31)

Poprawka awarii, przez którą wersja 2.4.0 zamykała się na Androidzie zaraz po uruchomieniu, bez żadnego komunikatu. Wersja przeglądarkowa działała poprawnie.

### Naprawione
- Przywrócono start aplikacji na Androidzie. Silnik Hermes w React Native 0.88.1 nie ma metody `Array.prototype.toSorted`, po którą wydanie 2.4.0 sięgnęło przy sortowaniu listy zawodników, par i trójek. Wszystkie osiem miejsc znów używa `[...tablica].sort()`.
- Te same wywołania wywracały też okno „Kto wypadł z treningu?”, dobór par przy nieparzystej liczbie dzieci i dorosłych oraz zadaniówki.

### Zmienione
- Reguła ESLint odrzuca `toSorted` w kodzie aplikacji, a nowy test uruchamia silnik parowania bez tej metody.
- Wersja aplikacji podniesiona do `2.4.1`, `android.versionCode` z `16` na `17`, `ios.buildNumber` z `4` na `5`.

## [2.4.0] (2026-12-02)

Szybszy solver parowania na 32-bitowych maskach bitowych, poprawki rotacji pauz i obsługi na wąskich ekranach telefonów, odchudzona i zabezpieczona wersja przeglądarkowa oraz dokumentacja techniczna projektu.

### Dodane
- Pełna dokumentacja techniczna i utrzymaniowa w pliku `DOKUMENTACJA.md` oraz konfiguracja obszaru roboczego `z-nim-nie-robie.code-workspace`.
- Własny szablon `public/index.html` z kartą podglądu `public/og-image.png`, danymi Schema.org JSON-LD, manifestem `public/manifest.webmanifest` i treścią startową widoczną przed załadowaniem skryptów.
- Pliki `public/robots.txt`, `public/sitemap.xml`, statyczna strona błędu `public/404.html` oraz bezpośrednie odnośniki do `/privacy/` na ekranie startowym i w oknie informacji o aplikacji.
- Potwierdzenie przed skasowaniem zapisanego treningu w oknie statystyk, przywracanie fokusu klawiatury po zamknięciu okien modalnych oraz skompresowane logotypy WebP dla wersji przeglądarkowej.

### Zmienione
- Przepisano pamięć podręczną solvera dokładnego w `matchmaker.ts` z `BigInt`/`Map` na płaską tablicę i 32-bitowe maski bitowe oraz przyspieszono dobór bezpiecznych par mieszanych w `training-helpers.ts`.
- Powiększono przyciski, zakładki, filtry i pola formularzy na ekranach mobilnych (`360 px`) do minimum `44x44 px` oraz uzupełniono etykiety i role dla czytników ekranu.
- W `public/.htaccess` dodano obsługę `ErrorDocument 404 /404.html`, przekierowanie HTTP na HTTPS, blokadę wykonywania skryptów PHP oraz nagłówki `Content-Security-Policy` (`script-src 'self'`), `Strict-Transport-Security`, `COOP`, `CORP`, `COEP` i `Permissions-Policy` po wydzieleniu skryptu strony prywatności do `public/privacy/privacy.js`.
- Skrypt `scripts/deploy-web.mjs` wymusza szyfrowane połączenie FTPS (`TLSv1.2+`) w trybie fail-closed i przed wysyłką blokuje dowiązania symboliczne oraz nieoczekiwane pliki ukryte w `dist/`.
- Zaktualizowano pakiety linii Expo SDK 58 (`expo 58.0.26`, `expo-router 58.0.32`, `react-native-reanimated 4.8.0`, `react-native-screens 4.30.1`) oraz zależność przechodnią `minimatch` do `11.0.9`, a także usunięto z repozytorium 18 zduplikowanych plików graficznych.
- Wersja aplikacji podniesiona do `2.4.0`, `android.versionCode` z `15` na `16`, `ios.buildNumber` z `3` na `4`.

### Naprawione
- Wyrównano warunek wyboru wolnego losu w `chooseByeCandidate` tak, aby przy remisie historii pauz odpoczywała pojedyncza osoba w mniejszościowym stroju (`GI` lub `NO-GI`) z zachowaniem pełnej rotacji w kolejnych rundach.
- Odpoczynek na jedną rundę (`ODPOCZYWA 1 RUNDĘ`) zapisuje numer docelowego gniazda rundy, dzięki czemu zaznaczenie osoby w środku trwającej walki nie przepada przy przejściu do przerwy ani w podziale wagowym.
- Funkcja `sanitizeStoredPlayers` odrzuca wagi poniżej 10 kg przy odczycie z pamięci lokalnej, a ekran ukończenia treningu zapisuje historię sesji dokładnie raz.
- Usunięto przycinanie długich pseudonimów przy przejściu z widoku telefonu na tablet oraz poprawiono kontrast alertów i odznak `KID GI` na ciemnym tle.

## [2.3.0] (2026-11-18)

Przejście na Expo SDK 58, React Native 0.88.1 oraz nowy silnik dźwięku `expo-audio`, połączone z redakcją komunikatów interfejsu, strony polityki prywatności i dokumentacji projektu.

### Zmienione
- Podniesiono główny stos uruchomieniowy do Expo SDK 58 (`58.0.23`), Expo Router `58.0.30`, React Native `0.88.1`, React `19.3.1`, AsyncStorage `3.1.1`, Gesture Handler `3.5.0`, Reanimated `4.7.1` oraz TypeScript `6.0.3`.
- Zastąpiono wycofany pakiet `expo-av` biblioteką `expo-audio` (`58.0.12`) skonfigurowaną bez uprawnienia dostępu do mikrofonu (`RECORD_AUDIO`), z zachowaniem odtwarzania gongu, podwójnego sygnału na 10 sekund przed końcem i przyciszenia muzyki w tle.
- Przebudowano obsługę przejść między fazami zegara z użyciem `useEffectEvent` oraz wykrywanie motywu w przeglądarce z użyciem `useSyncExternalStore`.
- Uproszczono komunikaty błędów walidacji, podpowiedzi opcji sparingowych, treść strony `/privacy` oraz dokumentację w trzech językach.
- Wersja aplikacji podniesiona do `2.3.0`, `android.versionCode` z `13` na `15`, `ios.buildNumber` z `2` na `3`.

## [2.2.0] (2026-11-15)

Przyspieszenie solvera dobierającego pary, rozbudowa okna bazy klubowej oraz poprawki układu na wąskich telefonach i w przeglądarce.

### Dodane
- Trwałe usuwanie zawodników bezpośrednio w oknie bazy klubowej za pomocą ikony kosza z potwierdzeniem.
- Przycisk anulowania edycji zawodnika i pasek błędu walidacji pod formularzem składu.
- Skróty klawiaturowe w przeglądarce (`Spacja` zatrzymuje i wznawia zegar, `Escape` zamyka otwarte okna i dymki pomocy, `Enter` zatwierdza formularz zawodnika, strzałki przesuwają suwak priorytetu).
- Pełne tłumaczenie strony polityki prywatności `/privacy` na brazylijski portugalski.
- Zestaw testów jednostkowych sprawdzających dobór par, rotację trójek i walidację danych (`npm test`).

### Zmienione
- Solver par oparto na programowaniu dynamicznym na maskach bitowych i tablicach indeksowanych, dzięki czemu dokładne wyliczenie obejmuje grupy do 12 osób zamiast 10, a pełna mata na 46 osób liczy się około 13 razy szybciej.
- Odliczanie rund spięto bezpośrednio z zegarem systemowym, co usuwa gubienie sekund na długich rundach i w nieaktywnych kartach przeglądarki.
- Na wąskich ekranach telefonów (360 px) podział wagowy układa się pionowo, a przyciski w oknach modalnych mieszczą się bez przycinania tekstu.
- Skrypt publikacji WWW pobiera kopię zapasową wyłącznie nadpisywanych plików aplikacji i weryfikuje certyfikat TLS serwera.
- Wersja aplikacji podniesiona z `2.1.0` do `2.2.0`, `android.versionCode` z `12` na `13`, `ios.buildNumber` z `1` na `2`.

### Naprawione
- Pary mieszane (`KID + ADULT`) wyświetlają się na siatce w trybach zadaniówek dwójkowych oraz drilli.
- Samotny dorosły trenujący z grupą dzieci w zadaniówkach trójkowych trafia zawsze do grupy zamiast znikać z widoku.
- Priorytet walk kobiecych zlicza zamknięte kolejki osobno dla dzieci i dorosłych, działa razem z podziałem wagowym i szanuje listę zawodników bez pauzy.
- Dziecko w kimonie `GI` dołączone do grupy dorosłych zachowuje pierwszeństwo parowania z dorosłym w `GI` także w dalszych rundach.
- Okno wypisywania zawodnika w trakcie zajęć działa w podziale wagowym i w fazie walki, a odpoczynek na jedną rundę przywraca osobę we wszystkich trybach treningu.
- Przerwa w trybie drilli wyświetla nagłówek `PRZERWA` oraz role `PRACA` i `ASYSTA` na kolejną rundę, a start sesji uwzględnia ustawiony czas przygotowania.
- Pole wagi przyjmuje ułamki z przecinkiem (np. `82,5`), pilnuje przedziału od 10 do 300 kg i blokuje powielenie pseudonimu przy edycji.
- Wersja przeglądarkowa nie zgłasza błędu `WakeLock` w ukrytej karcie i sama wznawia blokadę ekranu po powrocie na kartę.
- Usunięto wyciek obiektów dźwiękowych przy wielokrotnym uruchamianiu treningu.

## [2.1.0] (2026-05-29)

Domknięcie tłumaczeń angielskich i portugalskich na ekranie aktywnego zegara oraz rozdzielenie zrzutów ekranu na wersje językowe.

### Naprawione
- Przetłumaczono zaszyte wcześniej po polsku napisy na ekranie zegara, w tym fazy `BREAK` i `INTERVALO`, nagłówki grup mieszanych (`MIXED` oraz `MISTO`), komunikaty zmiany grup w trójkach i licznik etapu (`Stage` oraz `Etapa`).

### Zmienione
- Zrzuty ekranu w plikach `README` rozdzielono na osobne podkatalogi `Screenshots/pl`, `Screenshots/en` oraz `Screenshots/pt`.
- Wersja aplikacji podniesiona z `2.0.5` do `2.1.0`, a `android.versionCode` do `11` i `12`.

## [2.0.5] (2026-05-25)

Pierwsze wydanie zaakceptowane i opublikowane w sklepie Google Play w trzech językach (polskim, angielskim i portugalskim).

### Zmienione
- Uspokojono wygląd ekranu ustawień przez lżejsze kroje pisma (500 i 600), większe odstępy między sekcjami oraz płaskie karty czasu i przełączniki bez ciężkich cieni.
- Przełącznik `GOŚĆ` zyskał ten sam kształt co przyciski kategorii, płci i stroju, z fioletowym podświetleniem po kliknięciu.
- `android.versionCode` podniesiony z `9` na `10`.

### Naprawione
- Po obróceniu ekranu z pionu do poziomu (lub z powrotem) główna lista ustawień przewija się automatycznie na samą górę zamiast zatrzymywać się w połowie składu.

## [2.0.4-beta] (2026-05-07)

### Dodane
- Przełącznik `GOŚĆ` na karcie zawodnika oznaczany fioletową ikoną samolotu przed pseudonimem.
- Algorytm unika zestawiania dwóch gości ze sobą z priorytetem wyższym niż strój, waga i staż, łącząc ich w parę wyłącznie wtedy, gdy matematycznie nie ma innego wyjścia.
- Oznaczenie gościa działa tylko w bieżącej sesji i nie zapisuje się na stałe w bazie klubowej.

## [2.0.3-beta] (2026-04-22)

### Naprawione
- Pasek z listą osób odpoczywających wyświetla się w fazie przygotowania oraz w trakcie przerwy między rundami.

## [2.0.2-beta] (2026-04-20)

### Naprawione
- Blokada wygaszania ekranu przeniesiona do głównego układu aplikacji i wzmocniona jawnym wywołaniem `activateKeepAwakeAsync`, dzięki czemu tablet na ścianie nie gaśnie podczas rundy.

## [2.0.1-beta] (2026-04-20)

### Zmienione
- Wspólna siatka par na ekranie przygotowania zamiast osobnych kolumn z kolorowym oznaczeniem kategorii (`KID GI`, `KID NO-GI`, `ADULT GI`, `ADULT NO-GI` oraz pary mieszane) i legendą na górnym pasku.
- Para dostaje oznaczenie `GI` tylko wtedy, gdy obie osoby trenują w kimonie.
- Lista pauzujących wyświetla się bezpośrednio obok nagłówka fazy, zostawiając więcej miejsca na kafelki par.

### Dodane
- Dwa tryby w oknie wypisywania z treningu pozwalające zdjąć zawodnika do końca zajęć albo dać mu jedną rundę odpoczynku z automatycznym powrotem.

## [2.0.0-beta] (2026-04-20)

### Dodane
- Nowy tryb drilli ze stałymi parami na cały trening i zamianą ról A oraz B co rundę.
- Podział zadaniówek na trójki (sześć etapów rotacji) oraz dwójki (zamiana ról w połowie rundy).
- Wybór płci na karcie zawodnika oraz filtr walk kobiecych (wyłączony, priorytet lub osobne grupy).
- Czterostopniowy suwak ważący między stażem a wagą, opcjonalny podział maty na dwie grupy wagowe oraz wybór kolejności walk.
- Ekran wyboru języka przy pierwszym uruchomieniu, okno zawodników bez pauzy, ekran końcowy z podziękowaniem, karta informacyjna o wersji i podgląd nowych par już w czasie przerwy.

### Zmienione
- Rozmiar kart w trójkach i dwójkach dopasowany do tabletów o przekątnej 10,5 cala bez przewijania widoku.
- Poprawione utrzymanie priorytetu dźwięku na Androidzie.

### Naprawione
- Pojedyncze wyzwalanie ostrzeżenia na 10 sekund przed końcem rundy oraz równiejsza rotacja pauz w trybie dwójek.

## [1.0.0] (2026-04-18)

Pierwsze zamknięte wydanie testowe rozpowszechniane bezpośrednio w pliku APK poza sklepem Google Play.

[2.4.0]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.4
[2.3.0]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.3
[2.2.0]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.2
[2.1.0]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.1
[2.0.5]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.5
[2.0.4-beta]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.4-beta
[2.0.3-beta]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.3-beta
[2.0.2-beta]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.2-beta
[2.0.1-beta]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.1-beta
[2.0.0-beta]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v2.0.0-beta
[1.0.0]: https://github.com/drozdzszymon/z-nim-nie-robie/releases/tag/v1.0.0

