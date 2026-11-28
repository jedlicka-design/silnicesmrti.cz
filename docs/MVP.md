# MVP 0.1 – simulace navigace
- Vite, TypeScript, MapLibre GL JS, OpenFreeMap Positron, HTML/CSS; Turf.js pouze pokud usnadní práci.
- Skutečná trasa Brno → Svitavy po I/43 jako lokální GeoJSON. Jednorázově získat z vhodného routovacího zdroje, ověřit průběh a zaznamenat původ/licenci. Start a cíl zvolit a zdokumentovat; žádná vymyšlená geometrie vydávaná za skutečnou.
- Světlé české UI, zvýrazněná trasa, šipka automaticky jedoucí po trase, kamera sleduje směr, náklon přibližně 60°. Plynulé zatáčky bez skoků úhlu.
- Rychlost, zbývající vzdálenost, doba do cíle a čas příjezdu. Oddělit simulovaný čas od reálného; zrychlení simulace nastavitelné. Pauza a restart.
- Responzivní mobilní i desktopové zobrazení, viditelná mapová atribuce, stav při chybě načtení mapy.
- Bez backendu, účtů, GPS, živé dopravy, API klíčů, fyziky, 3D modelů a politických billboardů. Alternativní trasy až později.

## Akceptace
Aplikace se spustí lokálně a sestaví statický build. Trasa skutečně sleduje I/43; šipka se pohybuje po ní, kamera se plynule otáčí, vzdálenost ubývá a časové údaje jsou konzistentní. Pauza zastaví simulaci, restart ji obnoví od začátku. Na konci auto zastaví. UI je čitelné na telefonu i desktopu. Uveď, co bylo skutečně otestováno.
