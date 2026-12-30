# Test pożaru, test masek, drukarka, zrzut paliwa: skąd wiemy

## Test pożaru
- Przebieg (trzymanie, FIRE TEST IN PROG, PASS/FAIL, lampki, dzwonek, przerwanie po puszczeniu): https://www.allairplaneflying.com/2024/04/boeing-787-fire-and-overheat-detection_8.html i raport NTSB DCA21FA085.
- Na oko: czas testu 8 s, poziom komunikatu na EICAS (biały). Pominięte: róg i lampka przy przednim kole (na zewnątrz).
## Maski
- RESET/TEST: żółty krzyż na chwilę w okienku (instrukcja QualityWings 787). Z EMERGENCY razem: krzyż ciągły (źródło o 737).
- Jedną myszką nie da się trzymać dwóch rzeczy, więc czerwona gałka liczy się jako obie naraz. Spadek ciśnienia na stronie STATUS: niezrobiony.
## Drukarka
- Kolejność POWER, FAIL, PAPER, SLEW, CANCEL, TEST/RESET: wyciągi paneli z wyszukiwarki, słabe źródło. FAIL i PAPER traktujemy jak lampki.
- Szczelina papieru: wnęka z tyłu panelu środkowego (226 mm). Prędkość druku na oko.
## Zrzut paliwa
- Dysze przed lotką, na ziemi zamknięte, stop na ilości do lądowania, minimum 3946 kg w zbiorniku głównym: https://data.scottbradford.us/share/787-FCOM-fuel-excerpt.pdf i wyniki wyszukiwania (niezweryfikowane w oryginale).
- Zawory w grze: 4 dysza L, 5 dysza P, 8 i 9 uzbrojenie. Miejsce dysz na oko.
## Ładownie i AURAL CANCEL (0.7.2)
- ARMED (biały), DISCH (bursztynowy), advisory BOTTLE DISCH CARGO, DISCH tylko po uzbrojeniu: wyniki wyszukiwania (fiszki https://www.brainscape.com/flashcards/fire-protection-3684827/packs/5462961, instrukcja QualityWings, TAT B787 ATA26). Źródła różnią się co do chwili zapalenia DISCH i komunikatu. Opóźnione butle po 15 min: niezrobione, nie byłoby ich widać.
- Napełnianie butli po 60 s postoju z wyłączonymi silnikami i ARM: nasze uproszczenie.
- AURAL CANCELED (advisory) i bursztynowe CANCEL: https://www.brainscape.com/flashcards/ch15-warning-systems-17505209/packs/22274484. Czy przycisk zostaje włączony po naciśnięciu, źródło nie mówi: u nas włącza i wyłącza. Wycisza tylko nasz dzwonek, nie głosy gry.
