import { AUTONOMOUS_CIRCUIT_SECONDS, FLIGHT_STOPS, FlightStop } from './flightRoute';

export interface SantaWish {
  name: string;
  destination: string;
  gift: string;
  matchedStopId: string;
  matchedRegionLabel: string;
  targetProgress: number;
  createdAt: number;
  deliveredAt?: number;
}

interface DestinationAlias {
  keywords: string[];
  stopId: string;
  label: string;
}

const DESTINATION_ALIASES: DestinationAlias[] = [
  { keywords: ['finland', 'helsinki', 'lapland', 'rovaniemi', 'oslo', 'norway', 'stockholm', 'sweden'], stopId: 'rovaniemi', label: 'Nordic Region' },
  { keywords: ['fiji', 'suva', 'samoa', 'tonga', 'pacific'], stopId: 'suva', label: 'South Pacific' },
  { keywords: ['new zealand', 'auckland', 'wellington', 'christchurch'], stopId: 'auckland', label: 'New Zealand' },
  { keywords: ['australia', 'sydney', 'melbourne', 'brisbane', 'perth'], stopId: 'sydney', label: 'Australia' },
  { keywords: ['japan', 'tokyo', 'osaka', 'kyoto', 'sapporo'], stopId: 'tokyo', label: 'Japan' },
  { keywords: ['korea', 'seoul', 'busan', 'taipei', 'taiwan', 'beijing', 'shanghai', 'china', 'hong kong'], stopId: 'seoul', label: 'East Asia' },
  { keywords: ['philippines', 'manila', 'cebu'], stopId: 'manila', label: 'Philippines' },
  { keywords: ['singapore', 'malaysia', 'kuala lumpur', 'indonesia', 'jakarta', 'bali'], stopId: 'singapore', label: 'Maritime Southeast Asia' },
  { keywords: ['thailand', 'bangkok', 'vietnam', 'hanoi', 'ho chi minh'], stopId: 'bangkok', label: 'Mainland Southeast Asia' },
  { keywords: ['india', 'mumbai', 'delhi', 'bengaluru', 'bangalore', 'chennai', 'kolkata', 'nepal', 'sri lanka'], stopId: 'mumbai', label: 'South Asia' },
  { keywords: ['dubai', 'uae', 'abu dhabi', 'qatar', 'doha', 'riyadh', 'saudi', 'oman'], stopId: 'dubai', label: 'Middle East' },
  { keywords: ['kenya', 'nairobi', 'ethiopia', 'addis', 'tanzania', 'uganda', 'south africa', 'cape town', 'johannesburg'], stopId: 'nairobi', label: 'Sub-Saharan Africa' },
  { keywords: ['egypt', 'cairo', 'morocco', 'casablanca', 'tunisia', 'jordan'], stopId: 'cairo', label: 'North Africa' },
  { keywords: ['greece', 'athens', 'turkey', 'istanbul', 'romania', 'bulgaria'], stopId: 'athens', label: 'Eastern Mediterranean' },
  { keywords: ['austria', 'vienna', 'germany', 'berlin', 'munich', 'poland', 'warsaw', 'krakow', 'prague', 'czech', 'switzerland', 'zurich', 'italy', 'rome', 'milan'], stopId: 'vienna', label: 'Central Europe' },
  { keywords: ['france', 'paris', 'lyon', 'spain', 'madrid', 'barcelona', 'portugal', 'lisbon', 'belgium', 'brussels', 'netherlands', 'amsterdam'], stopId: 'paris', label: 'Western Europe' },
  { keywords: ['uk', 'united kingdom', 'england', 'london', 'manchester', 'scotland', 'edinburgh', 'ireland', 'dublin'], stopId: 'london', label: 'British Isles' },
  { keywords: ['iceland', 'reykjavik', 'greenland'], stopId: 'reykjavik', label: 'North Atlantic' },
  { keywords: ['brazil', 'rio', 'sao paulo', 'gramado', 'colombia', 'bogota', 'venezuela'], stopId: 'rio', label: 'Northern South America' },
  { keywords: ['argentina', 'buenos aires', 'chile', 'santiago', 'peru', 'lima', 'uruguay'], stopId: 'buenosaires', label: 'Southern Cone' },
  { keywords: ['new york', 'nyc', 'boston', 'philadelphia', 'washington', 'dc', 'miami', 'atlanta', 'toronto', 'montreal', 'ottawa', 'quebec', 'canada', 'usa', 'united states', 'chicago', 'dallas', 'houston', 'texas', 'florida'], stopId: 'newyork', label: 'Eastern & Central North America' },
  { keywords: ['mexico', 'guatemala', 'costa rica', 'panama', 'cuba', 'jamaica'], stopId: 'mexicocity', label: 'Central America & Mexico' },
  { keywords: ['san francisco', 'los angeles', 'california', 'seattle', 'vancouver', 'portland', 'denver', 'phoenix', 'las vegas'], stopId: 'sanfrancisco', label: 'Pacific North America' },
  { keywords: ['hawaii', 'honolulu', 'maui', 'alaska', 'anchorage'], stopId: 'honolulu', label: 'Central Pacific' },
];

export const QUICK_DESTINATIONS = [
  'New York, USA',
  'London, UK',
  'Tokyo, Japan',
  'Sydney, Australia',
  'Paris, France',
  'Mexico City, Mexico',
];

/**
 * Matches a user-typed destination string to the closest route waypoint
 * along Santa's westward midnight sweep without modifying Santa's route.
 */
export function matchDestinationToRoute(rawDestination: string): {
  stop: FlightStop;
  regionLabel: string;
} {
  const normalized = rawDestination.trim().toLowerCase();

  if (normalized) {
    for (const stop of FLIGHT_STOPS) {
      if (
        normalized.includes(stop.city.toLowerCase()) ||
        normalized.includes(stop.country.toLowerCase())
      ) {
        return { stop, regionLabel: `${stop.city}, ${stop.country}` };
      }
    }

    for (const alias of DESTINATION_ALIASES) {
      if (alias.keywords.some((kw) => normalized.includes(kw))) {
        const found = FLIGHT_STOPS.find((s) => s.id === alias.stopId);
        if (found) {
          return { stop: found, regionLabel: alias.label };
        }
      }
    }
  }

  // Deterministic fallback based on text hash so any town name maps consistently
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) % 10000;
  }
  const fallbackStop = FLIGHT_STOPS[1 + (hash % (FLIGHT_STOPS.length - 2))];
  return { stop: fallbackStop, regionLabel: `${fallbackStop.region} Corridor` };
}

export interface WishEtaStatus {
  etaLabel: string;
  etaSeconds: number;
  statusLabel: string;
  isDeliveryWindow: boolean;
  progressPercent: number;
}

export function computeWishEta(
  wish: SantaWish,
  currentProgress: number,
  isChristmasEveLive: boolean
): WishEtaStatus {
  const target = wish.targetProgress;
  // Distance ahead along the cyclic patrol loop
  let delta = target - currentProgress;
  if (delta < 0) {
    delta += 1;
  }

  // Within ±2.2% of target waypoint = Delivery Window Open
  const circularDist = Math.min(
    Math.abs(target - currentProgress),
    1 - Math.abs(target - currentProgress)
  );
  const isDeliveryWindow = circularDist <= 0.022;

  const totalCycleSeconds = isChristmasEveLive ? 86400 : AUTONOMOUS_CIRCUIT_SECONDS;
  const etaSeconds = Math.max(0, Math.round(delta * totalCycleSeconds));

  let etaLabel = 'Arriving now';
  if (!isDeliveryWindow) {
    if (etaSeconds >= 3600) {
      const hrs = Math.floor(etaSeconds / 3600);
      const mins = Math.floor((etaSeconds % 3600) / 60);
      etaLabel = `${hrs}h ${mins}m`;
    } else if (etaSeconds >= 60) {
      const mins = Math.floor(etaSeconds / 60);
      const secs = etaSeconds % 60;
      etaLabel = `${mins}m ${String(secs).padStart(2, '0')}s`;
    } else {
      etaLabel = `${etaSeconds}s`;
    }
  }

  let statusLabel = 'Scheduled Along Autonomous Route';
  if (isDeliveryWindow) {
    statusLabel = 'Passing Nearby — Delivery Window Open';
  } else if (delta < 0.14) {
    statusLabel = 'Approaching Your Region';
  }

  const progressPercent = Math.round(((1 - delta) % 1) * 100);

  return {
    etaLabel,
    etaSeconds,
    statusLabel,
    isDeliveryWindow,
    progressPercent,
  };
}
