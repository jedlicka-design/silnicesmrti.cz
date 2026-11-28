// One-off fetch of the real Brno → Svitavy route along I/43 from the public OSRM demo server.
// Output: src/data/route-brno-svitavy.geojson (geometry + provenance).
// Run: npm run fetch-route
import { writeFile, mkdir } from 'node:fs/promises';

// Start: I/43 carriageway just north of its junction with I/42 (Brno – Královo Pole).
// End: roundabout "U Tří mostů" in Svitavy, junction of I/43 and I/34.
// Both points are nodes of OSM ways in route relation 3267981 (Silnice I/43).
const START = [16.6006576, 49.2244669];
const END = [16.4873004, 49.7581565];

const url =
  'https://router.project-osrm.org/route/v1/driving/' +
  `${START.join(',')};${END.join(',')}` +
  '?overview=full&geometries=geojson&steps=true';

const res = await fetch(url, { headers: { 'User-Agent': 'silnicesmrti-route-fetch' } });
if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
const data = await res.json();
if (data.code !== 'Ok') throw new Error(`OSRM: ${data.code}`);

const route = data.routes[0];
const steps = route.legs[0].steps;
const onI43 = steps
  .filter((s) => /(^|;\s*)43($|;)/.test(s.ref ?? ''))
  .reduce((sum, s) => sum + s.distance, 0);
const share = onI43 / route.distance;
console.log(`distance ${(route.distance / 1000).toFixed(2)} km, on I/43 ${(share * 100).toFixed(1)} %`);
if (share < 0.98) throw new Error('Route leaves I/43 — check start/end points.');

const geojson = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: {
        name: 'Brno (Královo Pole) → Svitavy (I/34), silnice I/43',
        start: 'Brno – Královo Pole, I/43 u křižovatky s I/42',
        end: 'Svitavy – okružní křižovatka U Tří mostů (I/43 × I/34)',
        distanceMeters: Math.round(route.distance),
        osrmDurationSeconds: Math.round(route.duration),
        source: 'OSRM demo server (router.project-osrm.org), data OpenStreetMap',
        sourceUrl: url,
        verifiedAgainst: 'OSM relation 3267981 (Silnice I/43)',
        fetchedAt: new Date().toISOString(),
        license: 'ODbL 1.0 — © OpenStreetMap contributors',
      },
      geometry: route.geometry,
    },
  ],
};

await mkdir('src/data', { recursive: true });
await writeFile('src/data/route-brno-svitavy.geojson', JSON.stringify(geojson));
console.log('saved src/data/route-brno-svitavy.geojson');
