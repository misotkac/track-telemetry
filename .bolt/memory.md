# Project memory

## Product intent & audience

- Webová aplikácia so závodnými rebríčekmi pre okruhy (primárne Slovakia Ring, Orechová Potôň, 5,922 km, 16 zákrut); zvažuje sa rozšírenie o ďalšie okruhy.
- Kľúčová funkcia: rebríček pretekárov sa zobrazí hneď po načítaní; kliknutím na riadok (alebo Enter/medzerník) sa rozbalia detaily zákrut s rýchlosťami, vizuálnymi lištami a veľkou mapou okruhu s klikateľnými štítkami zákrut.
- Úvodná stránka obsahuje karty okruhov s náhľadmi tratí.
- Dáta sa načítavajú z JSON súborov (`slovakia-ring-v4.json`, `youtube-derived.json`, `data/tracks/`, `data/laps/`) paralelne; mapy okruhov sa zobrazujú z obrázkov uložených v repozitári (`public/tracks/*.jpg`).
- Dátová integrita: položky nesú `source_type`, `confidence`, `verified` — zobrazujú sa ako odznaky (neoverené YouTube OCR dáta žltý odznak, nízka confidence vedľa).
- Publikum: slovensky hovoriaci záujemcovia o motorsport.

## Brand personality & voice

- Precízna, technická, dátovo orientovaná — „motorsport telemetry" charakter.
- Komunikácia v slovenčine; chybové hlášky zrozumiteľné, nie technický žargón.

## Visual design & UX direction

- Čistý tmavý motorsport dizajn: takmer čierna plocha, červený akcent.
- Tabuľka s tieňom, tabuľkovo zarovnané časy; karty okruhov s náhľadmi tratí.
- Interakcie: hover reakcia riadkov, expanzia detailov na klik/klávesnicu (prístupnosť), klikateľné štítky zákrut na mape.
- Mobile-friendly úpravy; vizuálne lišty pre rýchlosti v rozbalených detailoch.
- Stav „Načítavam…" nesmie zaseknúť aplikáciu — pri chybe jasné chybové hlásenie.

## Decisions, constraints & rationale

- Vite konfigurácia s `root: "src"`; kód v `src/js/app.js`.
- **Dôležité:** dáta aj obrázky musia byť v časti projektu, ktorú webový server skutočne servíruje (pozri `.bolt/prompt` pre aktuálne usporiadanie). Skorší problém: dáta v `data/` mimo servírovaného adresára spôsobovali 404, čím sa nezobrazovali náhľady máp ani detaily a hlásilo sa „dáta okruhu sa nepodarilo nájsť". Cesty pri načítaní boli aktualizované na servírované umiestnenie.
- Chybový stav pri neúspešnom načítaní JSON je výslovne preferovaný pred nekonečným načítavaním; chýbajúce dáta sa dopĺňajú, aby appka nezaseknutá na načítaní.
- Produkčný build prešiel bez chýb (vrátane overenia, že dáta aj obrázky máp sa dostanú do buildu).

## Open questions & assumptions

- Predpoklad: dáta sa budú dopĺňať/aktualizovať externe — načítanie musí byť odolné voči chýbajúcemu alebo poškodenému JSON.
- Otvorené: rozšírenie rebríčkov o ďalšie okruhy nad rámec Slovakia Ring (karty okruhov naznačujú viacero tratí).