# Project memory

## Product intent & audience

- Multi-okruhová platforma „TRACK TELEMETRY & LEADERBOARD — Slovakia & Czech Republic Circuit Database" s rebríčkami a telemetriou pre 3 okruhy:
  - Slovakia Ring (Variant 4), 5 922 m (SK), 14 zákrut T1–T14 + 2 Speed Trapy (Cieľová rovinka, Zadná rovinka)
  - Autodrom Most, 4 212 m (CZ), 21 zákrut T1–T21 + 2 Speed Trapy
  - Automotodrom Brno, 5 403 m (CZ), 14 zákrut T1–T14 + 2 Speed Trapy (Cieľová rovinka, Rovinka pod lesom)
- Tok: úvodná obrazovka s 3 kartami okruhov (žiadny predvolený výber) → klik/Enter/medzerník na kartu hladko rozbalí rozhranie okruhu: veľká interaktívna SVG mapa + rebríček + detailná tabuľka.
- Mapa: čierny asfalt, červeno-biele obrubníky, štartová čiara, klikateľné body (oranžové = zákruty, modré = Speed Trapy). Klik na bod rozbalí porovnávaciu tabuľku pod mapou (rýchlosti + odhadované bočné G; pri Speed Trape max. rýchlosť).
- Prepojenie s rebríčkom: klik na auto v Leaderboarde zobrazí na mape štítky s rýchlosťami pri každej zákrute/rovince (stopa kola).
- Dáta: `data/tracks/<id>.json` (metadata + pole `mapImage`), `data/laps/<id>/youtube-derived.json`. Integritné polia `source_type`, `confidence`, `verified` sa zachovávajú a zobrazujú ako odznaky (žltý pre neoverené YouTube OCR, confidence vedľa).
- Obrázky máp v `public/tracks/` (`slovakia-ring-v4.jpg`, `most.jpg`, `brno.jpg`); načítavajú sa výhradne z `track.mapImage` podľa ID okruhu, nie podľa poradia — fallback pri chýbajúcom obrázku zobrazuje ID okruhu.
- Publikum: slovensky hovoriaci záujemcovia o motorsport.

## Brand personality & voice

- Precízna, technická, dátovo orientovaná — „motorsport telemetry" charakter.
- Slovenčina; zrozumiteľné chybové hlášky bez žargónu.

## Visual design & UX direction

- Tmavý motorsport štýl: čierna/carbon plocha, neónové oranžové a modré akcenty, svietiace/žiara efekty pri vybraných bodoch mapy.
- Kartový dashboard okruhov s dĺžkou, počtom zákrut, Speed Trapmi, vlajkou a zmenšeným náhľadom trate.
- Interakcie: hover riadkov, hladká expanzia kariet, prístupnosť (klávesová aktivácia), responzívne pre mobil aj desktop.

## Decisions, constraints & rationale

- Vite s `root: "src"`; dáta v `data/`, mapy v `public/tracks/`, kód v `src/js/app.js` + modul pre interaktívnu SVG mapu.
- Aplikácia zostáva nad statickými JSON dátami (žiadna DB schéma) — zadaná štruktúra `data/tracks/` a `data/laps/`.
- Výber obrázkov výhradne cez `track.mapImage` podľa ID (nie poradie v poli) — zámerne, pre spoľahlivosť pri dopĺňaní okruhov.
- Realistické demo dáta pre Most (Porsche 911 GT3 RS 1:38.2, BMW M4 1:44.5) a Brno (Porsche GT3 2:12.4, BMW M3 2:19.8) vrátane zákrut, Speed Trapov a integračných polí.
- Chybový stav pri neúspešnom načítaní JSON je preferovaný pred nekonečným načítavaním; produkčný build prešiel bez chýb.

## Open questions & assumptions

- Predpoklad: JSON v `data/` sa dopĺňa/aktualizuje externe — načítanie musí byť odolné voči chýbajúcemu/poškodenému súboru.
- Otvorené: či pridať ďalšie okruhy nad rámec týchto troch; či sa neskôr prejde z statických JSON na backend/DB.