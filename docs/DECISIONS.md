# Rozhodnutí
- Priorita: minimum času, vibe coding, hotové knihovny, malé iterace.
- Místo řízení auta automatická navigace; místo modelování celé krajiny skutečná mapa.
- OpenFreeMap Positron + MapLibre jako výchozí řešení. Veřejná instance nevyžaduje klíč, dostupnost není garantovaná. Ověřit aktuální podmínky a atribuci před publikací.
- Trasy uložit lokálně; žádný runtime routing. Mapové dlaždice se zatím načítají externě. Později lze zvážit vlastní PMTiles výřez.
- Maputnik až po prvním funkčním prototypu. Three.js a Kenney až po základní navigaci.
- Hosting: GitHub Pages z veřejného repa github.com/jedlicka-design/silnicesmrti.cz, deploy přes GitHub Actions (.github/workflows/deploy.yml) při pushi do main. Doména silnicesmrti.cz (apex, bez www; www jen přesměrovává). DNS spravuje vlastník u registrátora.
- Zatím se veřejně nasazuje jen placeholder/index.html. Přepnutí workflow na Vite build (dist/) až po výslovném souhlasu vlastníka.
- Adresář references/ je jen lokální (.gitignore): obsahuje cizí screenshoty a neověřenou rešerši, nepatří do veřejného repa.
- Trasa (MVP 0.1): src/data/route-brno-svitavy.geojson, 64,5 km. Start: Brno – Královo Pole, I/43 hned za křižovatkou s I/42 (16.6006576, 49.2244669). Cíl: Svitavy, okružní křižovatka U Tří mostů, I/43 × I/34 (16.4873004, 49.7581565). Oba body jsou uzly OSM cest relace 3267981 (Silnice I/43).
- Zdroj trasy: jednorázový dotaz na veřejný OSRM demo server (data OSM, ODbL), skript scripts/fetch-route.mjs (npm run fetch-route). Ověřeno: 100 % délky má v OSRM ref 43; geometricky max. odchylka 6,5 m od cest OSM relace 3267981 (stav OSM 2026-11-28). Původ a licence jsou v properties GeoJSONu.
- Simulace 0.1: konstantní cestovní rychlost 80 km/h, rozjezd a brzdění 2,5 m/s², zrychlení 1×/10×/20×/40× (výchozí 20× ≈ 3,2 min reálného času). Simulované hodiny startují aktuálním časem; ETA = simulovaný čas + zbývající km / 80 km/h. Rychlostní profil podle obcí zatím ne.
- Turf.js nepoužit; geometrie (délka, bod na trase, azimut) je vlastní kód v src/route.ts.
- MapLibre v6 ve Vite: worker se musí importovat přes `?worker&url` a předat `setWorkerUrl` (jinak „Worker failed to load“). Vite worker.format = 'es'.
- Vozidlo je MapLibre Marker zarovnaný s mapou (rotationAlignment/pitchAlignment 'map'); kamera jumpTo každý frame, bearing vyhlazený exponenciálně s look-ahead bodem.
- Neuzavřeno: finální UI, instrukce manévrů (zatím jen „Pokračujte po I/43“), rychlostní profil, licence případných dalších assetů.
- Dokumentace a rešerše nejsou důkazem ověření zdrojů; před zveřejněním provést kontrolu.

Odkazy: https://openfreemap.org/ ; https://maplibre.org/maplibre-gl-js/docs/ ; https://maplibre.org/maputnik/ ; https://kenney.nl/assets/car-kit ; https://kenney.nl/assets/city-kit-roads ; https://protomaps.com/
