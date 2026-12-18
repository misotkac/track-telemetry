# Project memory

## Product intent & audience

- Webová aplikácia so závodným rebríčkom pre okruh Slovakia Ring (Orechová Potôň, 5,922 km, 16 zákrut).
- Kľúčová funkcia: tabuľka pretekárov (rebríček) sa zobrazí hneď po načítaní; kliknutím na riadok (alebo Enter/medzerník) sa rozbalia detaily jednotlivých zákrut s rýchlosťami a vizuálnymi lištami.
- Dáta sa načítavajú z dvoch JSON súborov: `slovakia-ring-v4.json` (primárne dáta okruhu) a `youtube-derived.json` (dáta odvodené z YouTube OCR); načítavajú sa paralelne.
- Dátová integrita: každá položka nesie `source_type`, `confidence` a `verified` — polia sa musia zachovať a zobrazujú sa ako odznaky (neoverené YouTube OCR dáta majú žltý odznak, nízka confidence sa uvádza vedľa).
- Interaktívna mapa okruhu: podkladom je obrázok z repozitára (`slovakia-ring-v4.jpg`, `most.jpg`, `brno.jpg`) určený poľom `mapImage` v dátach okruhu; pri chýbajúcom obrázku jednoduchý fallback s ID okruhu.
- Interakcia s mapou: bez bodiek na kruhu trate — iba klikacie textové štítky (T1, T11, ST1…) ovládané aj klávesnicou; kliknutie vyroluje pod mapou porovnávaciu tabuľku rýchlostí a G-síl; opakovaný klik zatvorí. Vybraný štítok sa zafarbí (oranžový = zákruty, modrý = Speed Trapy). Pri rozbalenom aute v rebríčku sa pri štítkoch zobrazujú rýchlosti v km/h.
- Publikum: slovensky hovoriaci záujemcovia o motorsport.

## Brand personality & voice

- Precízna, technická, dátovo orientovaná — „motorsport telemetry" charakter.
- Komunikácia v slovenčine; chybové hlášky zrozumiteľné, nie technický žargón.

## Visual design & UX direction

- Čistý tmavý motorsport dizajn: takmer čierna plocha, červený akcent.
- Mapa ako fotografia s prekrývanými textovými štítkami namiesto SVG bodiek; farebné zvýraznenie aktívneho štítku podľa typu bodu.
- Tabuľka s tieňom, tabuľkovo zarovnané časy; hover reakcia riadkov; expanzia na klik/klávesnicu (prístupnosť).
- Vizuálne lišty na znázornenie rýchlostí v rozbalených detailoch.
- Mobile-friendly úpravy.
- Stav „Načítavam…" nesmie zaseknúť aplikáciu — pri chybe načítania jasná chybová hláška.

## Decisions, constraints & rationale

- Vite konfigurácia s `root: "src"`; dáta v `data/`, kód v `src/js/app.js`; logika mapy je samostatný modul.
- Používateľ preferuje obrázky z repozitára pred generovanou SVG mapou a textové štítky namiesto bodiek — ponechať tento vzor pri ďalších úpravách mapy.
- Chýbajúce dáta okruhu boli doplnené, aby sa predišlo zaseknutiu na načítacom stave; názov a podrobnosti sa dopĺňajú automaticky po načítaní JSON.
- Chybový stav pri neúspešnom načítaní JSON je výslovne preferovaný pred nekonečným načítavaním.
- Produkčný build prešiel bez chýb.

## Open questions & assumptions

- Predpoklad: dáta v `data/` sa budú dopĺňať/aktualizovať externe — načítanie musí byť odolné voči chýbajúcemu alebo poškodenému JSON; pole `mapImage` musí odrážať skutočné názvy súborov obrázkov.
- Otvorené: či sa má rebríček rozšíriť o ďalšie okruhy nad rámec Slovakia Ring (podpora pre Most a Brno už v dátach/obrázkoch existuje).