# Project memory

## Product intent & audience

- Webová aplikácia so závodným rebríčkom pre okruh Slovakia Ring (Orechová Potôň, 5,922 km, 16 zákrut).
- Kľúčová funkcia: tabuľka pretekárov (rebríček) zobrazí sa hneď po načítaní; kliknutím na riadok (alebo Enter/medzerník) sa rozbalia detaily jednotlivých zákrut s rýchlosťami a vizuálnymi lištami.
- Dáta sa načítavajú z dvoch JSON súborov: `slovakia-ring-v4.json` (primárne dáta okruhu) a `youtube-derived.json` (dáta odvodené z YouTube OCR); obe sa načítavajú paralelne.
- Dátová integrita: každá položka nesie `source_type`, `confidence` a `verified` — tieto polia sa musia zachovať a zobrazujú sa ako odznaky (neoverené YouTube OCR dáta majú žltý odznak, nízka confidence sa uvádza vedľa).
- Publikum: slovensky hovoriaci záujemcovia o motorsport.

## Brand personality & voice

- Precízna, technická a dátovo orientovaná — „motorsport telemetry" charakter.
- Komunikácia v slovenčine; chybové hlášky zrozumiteľné, nie technický žargón.

## Visual design & UX direction

- Čistý tmavý motorsport dizajn: takmer čierna plocha, červený akcent.
- Tabuľka s tieňom, tabuľkovo zarovnané časy.
- Interakcie: hover reakcia riadkov, expanzia detailov na klik/klávesnicu (prístupnosť).
- Mobile-friendly úpravy.
- Vizuálne lišty na znázornenie rýchlostí v rozbalených detailoch.
- Stav „Načítavam…" nesmie zaseknúť aplikáciu — pri chybe načítania zobrazovať jasnú chybovú hlášku.

## Decisions, constraints & rationale

- Vite konfigurácia s `root: "src"` (vstup je v `src/`, koreň repozitára obsahuje `data/`).
- Štruktúra: dáta v `data/`, kód v `src/js/app.js`.
- Chýbajúce dáta okruhu boli doplnené, aby sa predišlo zaseknutiu na načítacom stave; názov a podrobnosti sa dopĺňajú automaticky po načítaní JSON.
- Chybový stav pri neúspešnom načítaní JSON je výslovne preferovaný pred nekonečným načítavaním.
- Produkčný build prešiel bez chýb.

## Open questions & assumptions

- Predpoklad: dáta v `data/` sa budú dopĺňať/aktualizovať externe — načítanie musí byť odolné voči chýbajúcemu alebo poškodenému JSON.
- Otvorené: či sa má rebríček rozšíriť o ďalšie okruhy nad rámec Slovakia Ring.