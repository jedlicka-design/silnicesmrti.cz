# Rozhodnutí
- Priorita: minimum času, vibe coding, hotové knihovny, malé iterace.
- Místo řízení auta automatická navigace; místo modelování celé krajiny skutečná mapa.
- OpenFreeMap Positron + MapLibre jako výchozí řešení. Veřejná instance nevyžaduje klíč, dostupnost není garantovaná. Ověřit aktuální podmínky a atribuci před publikací.
- Trasy uložit lokálně; žádný runtime routing. Mapové dlaždice se zatím načítají externě. Později lze zvážit vlastní PMTiles výřez.
- Maputnik až po prvním funkčním prototypu. Three.js a Kenney až po základní navigaci.
- Hosting: GitHub Pages z veřejného repa github.com/jedlicka-design/silnicesmrti.cz, deploy přes GitHub Actions (.github/workflows/deploy.yml) při pushi do main. Doména silnicesmrti.cz (apex, bez www; www jen přesměrovává). DNS spravuje vlastník u registrátora.
- Zatím se veřejně nasazuje jen placeholder/index.html. Přepnutí workflow na Vite build (dist/) až po výslovném souhlasu vlastníka.
- Adresář references/ je jen lokální (.gitignore): obsahuje cizí screenshoty a neověřenou rešerši, nepatří do veřejného repa.
- Neuzavřeno: přesné koncové body, zdroj trasy, rychlost simulace, finální UI, licence případných dalších assetů.
- Dokumentace a rešerše nejsou důkazem ověření zdrojů; před zveřejněním provést kontrolu.

Odkazy: https://openfreemap.org/ ; https://maplibre.org/maplibre-gl-js/docs/ ; https://maplibre.org/maputnik/ ; https://kenney.nl/assets/car-kit ; https://kenney.nl/assets/city-kit-roads ; https://protomaps.com/
