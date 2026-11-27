import * as THREE from 'three';

export interface FlightStop {
  id: string;
  city: string;
  country: string;
  region: string;
  lat: number;
  lng: number;
  /** Normalized progress along the 24h journey (0.0 to 1.0) */
  progress: number;
  /** Gifts delivered cumulatively by the time Santa leaves this stop */
  cumulativeGifts: number;
  greeting: string;
  traditionNote: string;
}

export const FLIGHT_STOPS: FlightStop[] = [
  {
    id: 'rovaniemi',
    city: 'Rovaniemi',
    country: 'Finland',
    region: 'Arctic Circle',
    lat: 66.5039,
    lng: 25.7294,
    progress: 0.0,
    cumulativeGifts: 0,
    greeting: 'Hyvää joulua!',
    traditionNote: 'Sleigh inspection complete at Santa’s Arctic Circle staging village.',
  },
  {
    id: 'anadyr',
    city: 'Anadyr',
    country: 'Russia',
    region: 'Bering Strait',
    lat: 64.7337,
    lng: 177.5089,
    progress: 0.04,
    cumulativeGifts: 14500000,
    greeting: 'С Рождеством!',
    traditionNote: 'First midnight crossing near the International Date Line under crisp polar stars.',
  },
  {
    id: 'suva',
    city: 'Suva',
    country: 'Fiji',
    region: 'South Pacific',
    lat: -18.1248,
    lng: 178.4501,
    progress: 0.08,
    cumulativeGifts: 62000000,
    greeting: 'Me nomuni na marau ni Siga ni Sucu!',
    traditionNote: 'Coastal villages celebrate with island feasts, choir harmonies, and lantern light.',
  },
  {
    id: 'auckland',
    city: 'Auckland',
    country: 'New Zealand',
    region: 'Oceania',
    lat: -36.8485,
    lng: 174.7633,
    progress: 0.12,
    cumulativeGifts: 148000000,
    greeting: 'Meri Kirihimete!',
    traditionNote: 'Crimson-blossomed Pohutukawa trees bloom brightly along summer harbors.',
  },
  {
    id: 'sydney',
    city: 'Sydney',
    country: 'Australia',
    region: 'Oceania',
    lat: -33.8688,
    lng: 151.2093,
    progress: 0.16,
    cumulativeGifts: 295000000,
    greeting: 'Season’s Greetings from Sydney!',
    traditionNote: 'Carols by Candlelight fill warm summer parks overlooking the harbor.',
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    country: 'Japan',
    region: 'East Asia',
    lat: 35.6762,
    lng: 139.6503,
    progress: 0.21,
    cumulativeGifts: 540000000,
    greeting: 'Merī Kurisumasu!',
    traditionNote: 'Winter illuminations shimmer across avenues alongside strawberry shortcake.',
  },
  {
    id: 'seoul',
    city: 'Seoul',
    country: 'South Korea',
    region: 'East Asia',
    lat: 37.5665,
    lng: 126.978,
    progress: 0.25,
    cumulativeGifts: 760000000,
    greeting: '메리 크리스마스!',
    traditionNote: 'Festive department store light facades sparkle over snowy Han River bridges.',
  },
  {
    id: 'manila',
    city: 'Manila',
    country: 'Philippines',
    region: 'Southeast Asia',
    lat: 14.5995,
    lng: 120.9842,
    progress: 0.29,
    cumulativeGifts: 990000000,
    greeting: 'Maligayang Pasko!',
    traditionNote: 'Glowing star-shaped Parol lanterns light every street for Noche Buena.',
  },
  {
    id: 'singapore',
    city: 'Singapore',
    country: 'Singapore',
    region: 'Southeast Asia',
    lat: 1.3521,
    lng: 103.8198,
    progress: 0.34,
    cumulativeGifts: 1240000000,
    greeting: 'Warmest Wishes from Orchard Road!',
    traditionNote: 'Tropical garden domes glow with golden light displays above Marina Bay.',
  },
  {
    id: 'bangkok',
    city: 'Bangkok',
    country: 'Thailand',
    region: 'Southeast Asia',
    lat: 13.7563,
    lng: 100.5018,
    progress: 0.38,
    cumulativeGifts: 1480000000,
    greeting: 'Suk San Wan Christmas!',
    traditionNote: 'Riverboats carry golden twilight reflections past illuminated riverside spires.',
  },
  {
    id: 'mumbai',
    city: 'Mumbai',
    country: 'India',
    region: 'South Asia',
    lat: 19.076,
    lng: 72.8777,
    progress: 0.43,
    cumulativeGifts: 1850000000,
    greeting: 'Shubh Christmas!',
    traditionNote: 'Paper star lanterns and sweet Kuswar platters welcome midnight bells.',
  },
  {
    id: 'dubai',
    city: 'Dubai',
    country: 'UAE',
    region: 'Middle East',
    lat: 25.2048,
    lng: 55.2708,
    progress: 0.48,
    cumulativeGifts: 2120000000,
    greeting: 'Eid Milad Majid!',
    traditionNote: 'Golden desert skyline reflects warm festive displays over the Persian Gulf.',
  },
  {
    id: 'nairobi',
    city: 'Nairobi',
    country: 'Kenya',
    region: 'East Africa',
    lat: -1.2921,
    lng: 36.8219,
    progress: 0.52,
    cumulativeGifts: 2390000000,
    greeting: 'Krismasi Njema!',
    traditionNote: 'Cypress trees wrapped in ribbons accompany joyous nyama choma family feasts.',
  },
  {
    id: 'cairo',
    city: 'Cairo',
    country: 'Egypt',
    region: 'North Africa',
    lat: 30.0444,
    lng: 31.2357,
    progress: 0.56,
    cumulativeGifts: 2660000000,
    greeting: 'Eid Milad Saeed!',
    traditionNote: 'Lanterns glow along the Nile as bells echo across historic Cairo.',
  },
  {
    id: 'athens',
    city: 'Athens',
    country: 'Greece',
    region: 'Mediterranean',
    lat: 37.9838,
    lng: 23.7275,
    progress: 0.60,
    cumulativeGifts: 2890000000,
    greeting: 'Kala Christougenna!',
    traditionNote: 'Decorated karavaki wooden boats shine in harbor squares in maritime tradition.',
  },
  {
    id: 'vienna',
    city: 'Vienna',
    country: 'Austria',
    region: 'Central Europe',
    lat: 48.2082,
    lng: 16.3738,
    progress: 0.64,
    cumulativeGifts: 3190000000,
    greeting: 'Frohe Weihnachten!',
    traditionNote: 'Historic Christkindlmarkt stalls scent the winter air with roasted chestnuts.',
  },
  {
    id: 'paris',
    city: 'Paris',
    country: 'France',
    region: 'Western Europe',
    lat: 48.8566,
    lng: 2.3522,
    progress: 0.68,
    cumulativeGifts: 3480000000,
    greeting: 'Joyeux Noël!',
    traditionNote: 'Le Réveillon tables glow beside chestnut-lined boulevards and Bûche de Noël.',
  },
  {
    id: 'london',
    city: 'London',
    country: 'United Kingdom',
    region: 'Western Europe',
    lat: 51.5074,
    lng: -0.1278,
    progress: 0.72,
    cumulativeGifts: 3760000000,
    greeting: 'Happy Christmas!',
    traditionNote: 'Regent Street angels shimmer overhead while mince pies await by the hearth.',
  },
  {
    id: 'reykjavik',
    city: 'Reykjavik',
    country: 'Iceland',
    region: 'North Atlantic',
    lat: 64.1466,
    lng: -21.9426,
    progress: 0.76,
    cumulativeGifts: 3910000000,
    greeting: 'Gleðileg jól!',
    traditionNote: 'Jólabókaflóð book-exchange evenings cozy up beneath dancing northern lights.',
  },
  {
    id: 'rio',
    city: 'Rio de Janeiro',
    country: 'Brazil',
    region: 'South America',
    lat: -22.9068,
    lng: -43.1729,
    progress: 0.80,
    cumulativeGifts: 4290000000,
    greeting: 'Feliz Natal!',
    traditionNote: 'A towering floating tree illuminates Rodrigo de Freitas Lagoon at midnight.',
  },
  {
    id: 'buenosaires',
    city: 'Buenos Aires',
    country: 'Argentina',
    region: 'South America',
    lat: -34.6037,
    lng: -58.3816,
    progress: 0.84,
    cumulativeGifts: 4540000000,
    greeting: '¡Feliz Navidad!',
    traditionNote: 'Paper globos lanterns drift upward into warm Southern Hemisphere summer skies.',
  },
  {
    id: 'newyork',
    city: 'New York',
    country: 'United States',
    region: 'North America',
    lat: 40.7128,
    lng: -74.006,
    progress: 0.88,
    cumulativeGifts: 4920000000,
    greeting: 'Happy Holidays from NYC!',
    traditionNote: 'Golden lights twinkle across Rockefeller Plaza and Fifth Avenue windows.',
  },
  {
    id: 'mexicocity',
    city: 'Mexico City',
    country: 'Mexico',
    region: 'North America',
    lat: 19.4326,
    lng: -99.1332,
    progress: 0.92,
    cumulativeGifts: 5260000000,
    greeting: '¡Feliz Navidad!',
    traditionNote: 'Las Posadas candlelit processions and star piñatas celebrate Nochebuena.',
  },
  {
    id: 'sanfrancisco',
    city: 'San Francisco',
    country: 'United States',
    region: 'Pacific Coast',
    lat: 37.7749,
    lng: -122.4194,
    progress: 0.95,
    cumulativeGifts: 5520000000,
    greeting: 'Joyful Tidings from the Bay!',
    traditionNote: 'Golden Gate mist parts beneath the sleigh’s final continental pass.',
  },
  {
    id: 'honolulu',
    city: 'Honolulu',
    country: 'United States',
    region: 'Central Pacific',
    lat: 21.3069,
    lng: -157.8583,
    progress: 0.98,
    cumulativeGifts: 5690000000,
    greeting: 'Mele Kalikimaka!',
    traditionNote: 'Palm-lined shores echo with ukulele carols beneath ocean starlight.',
  },
  {
    id: 'northpole',
    city: 'North Pole',
    country: 'Arctic Circle',
    region: 'Home Base',
    lat: 89.5,
    lng: 0,
    progress: 1.0,
    cumulativeGifts: 5750000000,
    greeting: 'Mission Accomplished!',
    traditionNote: 'All gifts delivered safely around the globe—reindeer resting by the hearth.',
  },
];

export const GLOBE_RADIUS = 2.0;

/**
 * Converts latitude/longitude (degrees) into 3D Cartesian coordinates on a sphere.
 * Standard Three.js SphereGeometry UV mapping puts lng=0 at +X? Wait: let's match Three.js SphereGeometry!
 * In Three.js SphereGeometry:
 *   phi starts at 0 (+X? Actually in SphereGeometry: x = -r * cos(phi) * sin(theta), y = r * cos(theta), z = r * sin(phi) * sin(theta))
 * Let's verify exact equirectangular UV <-> Vector3 mapping so CanvasTexture matches 100%!
 * For Three.js SphereGeometry:
 *   u in [0, 1] -> phi = u * 2 * PI
 *   v in [0, 1] -> theta = (1 - v) * PI
 *   x = -r * cos(phi) * sin(theta)
 *   y =  r * cos(theta)
 *   z =  r * sin(phi) * sin(theta)
 * On an equirectangular map where u = (lng + 180) / 360:
 *   lng = -180 -> u = 0   -> phi = 0    -> x = -r, z = 0
 *   lng = -90  -> u = 0.25 -> phi = PI/2 -> x = 0,  z = +r
 *   lng = 0    -> u = 0.5  -> phi = PI   -> x = +r, z = 0
 *   lng = +90  -> u = 0.75 -> phi = 3PI/2-> x = 0,  z = -r
 *   lat = +90  -> theta = 0 -> y = +r
 *   lat = -90  -> theta = PI -> y = -r
 */
export function latLngToVector3(
  lat: number,
  lng: number,
  radius: number = GLOBE_RADIUS
): THREE.Vector3 {
  const phi = ((lng + 180) / 360) * Math.PI * 2;
  const theta = ((90 - lat) / 180) * Math.PI;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

/**
 * Spherical great-circle interpolation between two unit/sphere vectors,
 * lifting smoothly to flight altitude above the globe surface.
 */
export function interpolateFlightPoint(
  a: FlightStop,
  b: FlightStop,
  localT: number,
  altitude: number = 0.14
): THREE.Vector3 {
  const va = latLngToVector3(a.lat, a.lng, 1).normalize();
  const vb = latLngToVector3(b.lat, b.lng, 1).normalize();
  const dot = THREE.MathUtils.clamp(va.dot(vb), -1, 1);
  const omega = Math.acos(dot);

  const dir = new THREE.Vector3();
  if (omega < 0.0001) {
    dir.copy(va).lerp(vb, localT).normalize();
  } else {
    const sinOmega = Math.sin(omega);
    const s0 = Math.sin((1 - localT) * omega) / sinOmega;
    const s1 = Math.sin(localT * omega) / sinOmega;
    dir.copy(va).multiplyScalar(s0).addScaledVector(vb, s1).normalize();
  }

  // Gentle arc lift peaking mid-leg
  const arcLift = Math.sin(localT * Math.PI) * 0.08;
  return dir.multiplyScalar(GLOBE_RADIUS + altitude + arcLift);
}

export const AUTONOMOUS_CIRCUIT_SECONDS = 150;

/**
 * Inverse spherical conversion from 3D Cartesian vector back to (lat, lng) degrees.
 */
export function vector3ToLatLng(vec: THREE.Vector3): { lat: number; lng: number } {
  const r = vec.length();
  if (r < 0.0001) return { lat: 0, lng: 0 };
  const theta = Math.acos(THREE.MathUtils.clamp(vec.y / r, -1, 1));
  const lat = 90 - THREE.MathUtils.radToDeg(theta);
  let phi = Math.atan2(vec.z, -vec.x);
  if (phi < 0) phi += Math.PI * 2;
  const lng = (phi / (Math.PI * 2)) * 360 - 180;
  return { lat, lng };
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

// Build a smooth, closed spherical Catmull-Rom spline through all 26 stops
// with great-circle midpoint anchors on long ocean crossings so the curve stays elevated and silky smooth.
interface SplineSample {
  pos: THREE.Vector3;
  tangent: THREE.Vector3;
  progress: number;
  altitudeNorm: number;
}

const SPLINE_TOTAL_SAMPLES = 1040;
const SPLINE_SAMPLES: SplineSample[] = (() => {
  const controlPoints: THREE.Vector3[] = [];
  for (let i = 0; i < FLIGHT_STOPS.length; i++) {
    const a = FLIGHT_STOPS[i];
    const b = FLIGHT_STOPS[(i + 1) % FLIGHT_STOPS.length];
    const va = latLngToVector3(a.lat, a.lng, 1).normalize();
    const vb = latLngToVector3(b.lat, b.lng, 1).normalize();
    controlPoints.push(va.clone().multiplyScalar(GLOBE_RADIUS + 0.135));

    // Insert spherical midpoint on long spans (> 28 deg angular separation)
    const angle = va.angleTo(vb);
    if (angle > 0.48) {
      const mid = va.clone().add(vb).normalize().multiplyScalar(GLOBE_RADIUS + 0.165);
      controlPoints.push(mid);
    }
  }

  const curve = new THREE.CatmullRomCurve3(controlPoints, true, 'centripetal', 0.5);
  const samples: SplineSample[] = [];

  for (let i = 0; i <= SPLINE_TOTAL_SAMPLES; i++) {
    const t = i / SPLINE_TOTAL_SAMPLES;
    const raw = curve.getPointAt(t % 1);
    const altitudeNorm = 0.13 + 0.025 * Math.sin(t * Math.PI * 12);
    const pos = raw.normalize().multiplyScalar(GLOBE_RADIUS + altitudeNorm);
    samples.push({
      pos,
      tangent: new THREE.Vector3(0, 0, 1),
      progress: t,
      altitudeNorm,
    });
  }

  // Compute smooth tangents along projected spherical spline
  for (let i = 0; i <= SPLINE_TOTAL_SAMPLES; i++) {
    const prev = samples[(i - 1 + SPLINE_TOTAL_SAMPLES) % SPLINE_TOTAL_SAMPLES].pos;
    const next = samples[(i + 1) % SPLINE_TOTAL_SAMPLES].pos;
    samples[i].tangent.copy(next).sub(prev).normalize();
  }

  return samples;
})();

export function getSplineRoutePoints(): { points: THREE.Vector3[]; progresses: number[] } {
  return {
    points: SPLINE_SAMPLES.map((s) => s.pos),
    progresses: SPLINE_SAMPLES.map((s) => s.progress),
  };
}

export interface LiveFlightTelemetry {
  progress: number;
  position: THREE.Vector3;
  tangent: THREE.Vector3;
  lat: number;
  lng: number;
  headingDeg: number;
  bankRad: number;
  altitudeKm: number;
  currentStop: FlightStop;
  nextStop: FlightStop;
  currentStopIndex: number;
  legProgress: number;
  giftsDelivered: number;
  speedKmh: number;
  mach: string;
}

const _worldNorth = new THREE.Vector3(0, 1, 0);
const _localEast = new THREE.Vector3();
const _localNorth = new THREE.Vector3();
const _normal = new THREE.Vector3();
const _dTan = new THREE.Vector3();
const _lateral = new THREE.Vector3();

export function computeFlightTelemetry(progress: number): LiveFlightTelemetry {
  const clamped = ((progress % 1) + 1) % 1;

  // Lookup smooth spline sample
  const exactIdx = clamped * SPLINE_TOTAL_SAMPLES;
  const idx0 = Math.floor(exactIdx) % SPLINE_TOTAL_SAMPLES;
  const idx1 = (idx0 + 1) % SPLINE_TOTAL_SAMPLES;
  const frac = exactIdx - Math.floor(exactIdx);

  const s0 = SPLINE_SAMPLES[idx0];
  const s1 = SPLINE_SAMPLES[idx1];

  const position = s0.pos.clone().lerp(s1.pos, frac);
  const tangent = s0.tangent.clone().lerp(s1.tangent, frac).normalize();

  // Compute turn curvature for realistic sleigh roll banking into turns
  const idxAhead = (idx0 + 8) % SPLINE_TOTAL_SAMPLES;
  const idxBehind = (idx0 - 8 + SPLINE_TOTAL_SAMPLES) % SPLINE_TOTAL_SAMPLES;
  _normal.copy(position).normalize();
  _dTan.copy(SPLINE_SAMPLES[idxAhead].tangent).sub(SPLINE_SAMPLES[idxBehind].tangent);
  _lateral.crossVectors(_normal, tangent).normalize();
  const curvature = _dTan.dot(_lateral);
  const bankRad = THREE.MathUtils.clamp(curvature * 1.9, -0.42, 0.42);

  // True spherical compass heading (0 = North, 90 = East, 180 = South, 270 = West)
  _localEast.crossVectors(_worldNorth, _normal);
  if (_localEast.lengthSq() < 0.0001) {
    _localEast.set(1, 0, 0);
  } else {
    _localEast.normalize();
  }
  _localNorth.crossVectors(_normal, _localEast).normalize();
  const eastComp = tangent.dot(_localEast);
  const northComp = tangent.dot(_localNorth);
  const headingDeg = Math.round(((Math.atan2(eastComp, northComp) * 180) / Math.PI + 360) % 360);

  const { lat, lng } = vector3ToLatLng(position);

  // Determine current/next stop metadata
  let stopIdx = 0;
  for (let i = 0; i < FLIGHT_STOPS.length - 1; i++) {
    if (clamped >= FLIGHT_STOPS[i].progress && clamped <= FLIGHT_STOPS[i + 1].progress) {
      stopIdx = i;
      break;
    }
  }
  if (clamped >= FLIGHT_STOPS[FLIGHT_STOPS.length - 1].progress) {
    stopIdx = FLIGHT_STOPS.length - 2;
  }

  const currentStop = FLIGHT_STOPS[stopIdx];
  const nextStop = FLIGHT_STOPS[stopIdx + 1];
  const span = Math.max(0.0001, nextStop.progress - currentStop.progress);
  const legProgress = THREE.MathUtils.clamp((clamped - currentStop.progress) / span, 0, 1);

  const giftsDelivered = Math.round(
    THREE.MathUtils.lerp(currentStop.cumulativeGifts, nextStop.cumulativeGifts, legProgress)
  );

  const altNorm = THREE.MathUtils.lerp(s0.altitudeNorm, s1.altitudeNorm, frac);
  const altitudeKm = Math.round(380 + (altNorm - 0.1) * 2400);
  const speedKmh = Math.round(5240 + Math.sin(clamped * Math.PI * 10) * 680);
  const mach = (speedKmh / 1225).toFixed(1);

  return {
    progress: clamped,
    position,
    tangent,
    lat,
    lng,
    headingDeg,
    bankRad,
    altitudeKm,
    currentStop,
    nextStop,
    currentStopIndex: stopIdx,
    legProgress,
    giftsDelivered,
    speedKmh,
    mach,
  };
}

export interface CountdownBreakdown {
  isFlightLive: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  liveFlightProgress: number;
}

/**
 * Calculates real-time countdown to December 24, 00:00:00 UTC of the current festive season.
 * On December 24 UTC, transitions automatically to live flight progress.
 */
export function getChristmasEveCountdown(now: Date = new Date()): CountdownBreakdown {
  const year = now.getUTCMonth() === 11 && now.getUTCDate() > 25 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
  const launchUtc = Date.UTC(year, 11, 24, 0, 0, 0);
  const endUtc = Date.UTC(year, 11, 25, 0, 0, 0);
  const msNow = now.getTime();

  if (msNow >= launchUtc && msNow <= endUtc) {
    return {
      isFlightLive: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      liveFlightProgress: THREE.MathUtils.clamp((msNow - launchUtc) / (endUtc - launchUtc), 0, 1),
    };
  }

  const targetMs = msNow > endUtc ? Date.UTC(year + 1, 11, 24, 0, 0, 0) : launchUtc;
  const diff = Math.max(0, targetMs - msNow);
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;

  return {
    isFlightLive: false,
    days,
    hours,
    minutes,
    seconds,
    liveFlightProgress: 0,
  };
}
