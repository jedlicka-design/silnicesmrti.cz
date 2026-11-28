import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
// MapLibre resolves its worker at runtime, which Vite cannot follow; bundle it explicitly.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import './style.css';
import { bearing, loadRoute, pointAt } from './route';

maplibregl.setWorkerUrl(workerUrl);

// --- Tunables -------------------------------------------------------------
const STYLE_URL = 'https://tiles.openfreemap.org/styles/positron';
const CRUISE_KMH = 80; // simulated speed on the open road
const ACCEL = 2.5; // m/s², used for starting and braking
const MULTIPLIERS = [1, 10, 20, 40];
const DEFAULT_MULTIPLIER = 20;
const ZOOM = 16;
const PITCH = 60;
/** Share of the screen height pushed above the vehicle (vehicle sits lower). */
const TOP_PADDING_RATIO = 0.42;
/** How quickly camera / vehicle bearing follow the road (1/s, real time). */
const CAMERA_TURN_RATE = 2.5;
const VEHICLE_TURN_RATE = 8;
// ---------------------------------------------------------------------------

const route = loadRoute();
const cruise = CRUISE_KMH / 3.6;

const el = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const ui = {
  instructionDistance: el('instruction-distance'),
  instructionRoad: el('instruction-road'),
  speed: el('speed'),
  arrival: el('arrival'),
  remainingTime: el('remaining-time'),
  remainingDistance: el('remaining-distance'),
  toggle: el<HTMLButtonElement>('toggle'),
  restart: el<HTMLButtonElement>('restart'),
  multiplier: el<HTMLButtonElement>('multiplier'),
  error: el('error'),
};

// --- Simulation state (all in simulated time) ------------------------------
const sim = {
  distance: 0, // meters traveled
  speed: 0, // m/s
  clock: Date.now(), // simulated wall clock in ms
  multiplier: DEFAULT_MULTIPLIER,
  paused: false,
  finished: false,
};
let cameraBearing = bearing(route.coords[0], pointAt(route, 100));
let vehicleBearing = cameraBearing;

function reset() {
  sim.distance = 0;
  sim.speed = 0;
  sim.clock = Date.now();
  sim.paused = false;
  sim.finished = false;
  cameraBearing = bearing(route.coords[0], pointAt(route, 100));
  vehicleBearing = cameraBearing;
}

function stepSimulation(dtSim: number) {
  const remaining = route.length - sim.distance;
  // Accelerate towards cruise speed, brake so we stop exactly at the end.
  const brakingLimit = Math.sqrt(2 * ACCEL * Math.max(remaining, 0));
  const target = Math.min(cruise, brakingLimit);
  sim.speed = sim.speed < target ? Math.min(target, sim.speed + ACCEL * dtSim) : target;
  sim.distance = Math.min(route.length, sim.distance + sim.speed * dtSim);
  sim.clock += dtSim * 1000;
  if (route.length - sim.distance < 0.5) {
    sim.distance = route.length;
    sim.speed = 0;
    sim.finished = true;
  }
}

/** Shortest signed angle difference a→b in degrees (-180..180). */
const angleDelta = (a: number, b: number) => ((b - a + 540) % 360) - 180;

function followBearing(current: number, target: number, rate: number, dtReal: number) {
  const k = 1 - Math.exp(-rate * dtReal);
  return (current + angleDelta(current, target) * k + 360) % 360;
}

// --- Formatting --------------------------------------------------------------
const kmFormat = new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const clockFormat = new Intl.DateTimeFormat('cs-CZ', { hour: '2-digit', minute: '2-digit' });

function formatDistance(meters: number) {
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${kmFormat.format(meters / 1000)} km`;
}

function formatDuration(seconds: number) {
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function renderUi() {
  const remaining = route.length - sim.distance;
  // ETA assumes cruise speed for the rest of the trip (no traffic in 0.1).
  const remainingSeconds = sim.finished ? 0 : remaining / cruise;
  ui.speed.textContent = String(Math.round(sim.speed * 3.6));
  ui.arrival.textContent = clockFormat.format(sim.clock + remainingSeconds * 1000);
  ui.remainingTime.textContent = formatDuration(remainingSeconds);
  ui.remainingDistance.textContent = formatDistance(remaining);
  if (sim.finished) {
    ui.instructionDistance.textContent = 'Jste v cíli';
    ui.instructionRoad.textContent = 'Svitavy';
  } else {
    ui.instructionDistance.textContent = formatDistance(remaining);
    ui.instructionRoad.textContent = 'Pokračujte po I/43 do Svitav';
  }
  ui.multiplier.textContent = `${sim.multiplier}×`;
  const paused = sim.paused || sim.finished;
  ui.toggle.classList.toggle('is-paused', paused);
  ui.toggle.setAttribute('aria-label', paused ? 'Pokračovat' : 'Pozastavit');
}

// --- Map -----------------------------------------------------------------
const map = new maplibregl.Map({
  container: 'map',
  style: STYLE_URL,
  center: route.coords[0],
  zoom: ZOOM,
  pitch: PITCH,
  bearing: cameraBearing,
  interactive: false,
  attributionControl: { compact: true },
});

const vehicleEl = document.createElement('div');
vehicleEl.className = 'vehicle';
vehicleEl.innerHTML =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4 34 34 20 27 6 34Z" fill="#6454D7" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>';
const vehicle = new maplibregl.Marker({
  element: vehicleEl,
  rotationAlignment: 'map',
  pitchAlignment: 'map',
})
  .setLngLat(route.coords[0])
  .addTo(map);

let mapLoaded = false;
map.on('error', (event: { error: unknown }) => {
  // Single tile hiccups are tolerated; failing to load the style is fatal.
  if (!mapLoaded) {
    console.error(event.error);
    ui.error.hidden = false;
  }
});

function updateCamera(dtReal: number) {
  // Look ahead roughly half a second of on-screen travel so turns start early and smoothly.
  const lookahead = 40 + sim.speed * sim.multiplier * 0.5;
  const here = pointAt(route, sim.distance);
  const end = sim.distance >= route.length - 1;
  if (!end) {
    const cameraTarget = bearing(here, pointAt(route, sim.distance + lookahead));
    const vehicleTarget = bearing(here, pointAt(route, sim.distance + 15));
    cameraBearing = followBearing(cameraBearing, cameraTarget, CAMERA_TURN_RATE, dtReal);
    vehicleBearing = followBearing(vehicleBearing, vehicleTarget, VEHICLE_TURN_RATE, dtReal);
  }
  vehicle.setLngLat(here).setRotation(vehicleBearing);
  map.jumpTo({
    center: here,
    bearing: cameraBearing,
    zoom: ZOOM,
    pitch: PITCH,
    padding: { top: map.getContainer().clientHeight * TOP_PADDING_RATIO, bottom: 0, left: 0, right: 0 },
  });
}

let lastFrame = performance.now();
function frame(now: number) {
  // Clamp so a background tab or slow frame does not teleport the car.
  const dtReal = Math.min((now - lastFrame) / 1000, 0.1);
  lastFrame = now;
  if (!sim.paused && !sim.finished) stepSimulation(dtReal * sim.multiplier);
  updateCamera(dtReal);
  renderUi();
  requestAnimationFrame(frame);
}

map.on('load', () => {
  mapLoaded = true;
  map.addSource('route', { type: 'geojson', data: route.geojson });
  map.addLayer({
    id: 'route-casing',
    type: 'line',
    source: 'route',
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': '#FFFFFF', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 6, 16, 16] },
  });
  map.addLayer({
    id: 'route-line',
    type: 'line',
    source: 'route',
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: { 'line-color': '#6454D7', 'line-width': ['interpolate', ['linear'], ['zoom'], 10, 3, 16, 10] },
  });
  lastFrame = performance.now();
  requestAnimationFrame(frame);
});

// --- Controls ------------------------------------------------------------
ui.toggle.addEventListener('click', () => {
  if (sim.finished) {
    reset();
    return;
  }
  sim.paused = !sim.paused;
});
ui.restart.addEventListener('click', reset);
ui.multiplier.addEventListener('click', () => {
  const i = MULTIPLIERS.indexOf(sim.multiplier);
  sim.multiplier = MULTIPLIERS[(i + 1) % MULTIPLIERS.length];
});
document.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    ui.toggle.click();
  }
});

renderUi();
