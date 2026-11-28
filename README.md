# silnicesmrti.cz
Satirický simulátor navigace po I/43 mezi Brnem a Svitavami. Pravidla pro AI asistenty jsou v AGENTS.md, dokumentace v docs/ (rozhodnutí v docs/DECISIONS.md). Lokální adresář references/ (screenshoty, rešerše) není v gitu. Změny prováděj postupně, ideálně s commity mezi úkoly.

## Vývoj
Potřeba Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typová kontrola + statický build do dist/
npm run fetch-route  # znovu stáhne trasu z OSRM (jen při změně start/cíl)
```

Ovládání: tlačítko pauza/pokračovat (nebo mezerník), zrychlení simulace, restart. Barvy UI jsou CSS proměnné v `src/style.css`, parametry simulace a kamery nahoře v `src/main.ts`.

## Nasazení
GitHub Pages přes `.github/workflows/deploy.yml`. Zatím se publikuje jen `placeholder/`.
