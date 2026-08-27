// Geolocation utilities & Haversine distance calculations

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp?: number;
}

export interface CityCoordinate {
  name: string;
  lat: number;
  lon: number;
}

export const KNOWN_CITIES: CityCoordinate[] = [
  { name: 'Караганда', lat: 49.8019, lon: 73.1021 },
  { name: 'Астана', lat: 51.1694, lon: 71.4491 },
  { name: 'Алматы', lat: 43.2389, lon: 76.8897 },
  { name: 'Шымкент', lat: 42.3417, lon: 69.5901 },
  { name: 'Актобе', lat: 50.2839, lon: 57.167 },
  { name: 'Павлодар', lat: 52.2873, lon: 76.9674 },
];

/**
 * Calculates distance in meters between two lat/lon points using the Haversine formula
 */
export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Computes compass direction (bearing in degrees 0-360) from point 1 to point 2
 */
export function calculateBearingDegrees(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(deltaLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(deltaLambda);

  const theta = Math.atan2(y, x);
  const bearing = ((theta * 180) / Math.PI + 360) % 360;

  return Math.round(bearing);
}

/**
 * Finds the closest known city based on coordinates
 */
export function findClosestCity(lat: number, lon: number): string {
  let closest = KNOWN_CITIES[0].name;
  let minDistance = Infinity;

  for (const city of KNOWN_CITIES) {
    const dist = calculateDistanceMeters(lat, lon, city.lat, city.lon);
    if (dist < minDistance) {
      minDistance = dist;
      closest = city.name;
    }
  }

  return closest;
}

/**
 * Generates an offset lat/lon given a distance in meters and angle in degrees
 */
export function offsetCoordinates(
  lat: number,
  lon: number,
  distanceMeters: number,
  angleDegrees: number
): { latitude: number; longitude: number } {
  const R = 6371e3;
  const rad = (angleDegrees * Math.PI) / 180;
  const deltaLat = (distanceMeters * Math.cos(rad)) / R;
  const deltaLon =
    (distanceMeters * Math.sin(rad)) / (R * Math.cos((lat * Math.PI) / 180));

  return {
    latitude: lat + (deltaLat * 180) / Math.PI,
    longitude: lon + (deltaLon * 180) / Math.PI,
  };
}
