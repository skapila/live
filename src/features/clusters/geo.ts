const R = 6378137; // meters

export function metersOffsetBetween(
  master: { lat: number; lon: number },
  other: { lat: number; lon: number }
) {
  const lat0 = (master.lat * Math.PI) / 180;
  const dLat = ((other.lat - master.lat) * Math.PI) / 180;
  const dLon = ((other.lon - master.lon) * Math.PI) / 180;

  const north = dLat * R;
  const east = dLon * R * Math.cos(lat0);

  return { east, north };
}

export function addMetersOffset(
  origin: { lat: number; lon: number },
  offset: { east: number; north: number }
) {
  const lat0 = (origin.lat * Math.PI) / 180;

  const dLat = offset.north / R;
  const dLon = offset.east / (R * Math.cos(lat0));

  return {
    lat: origin.lat + (dLat * 180) / Math.PI,
    lon: origin.lon + (dLon * 180) / Math.PI,
  };
}
