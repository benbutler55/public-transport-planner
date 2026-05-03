export interface BoundingBox {
  south: number
  west: number
  north: number
  east: number
}

// Approximate degrees per metre at UK latitudes
const LAT_DEG_PER_METRE = 1 / 111320
const LON_DEG_PER_METRE_AT_52 = 1 / 71695 // cos(52°) ≈ 0.6157

export function bboxFromCentre(lat: number, lon: number, radiusMetres: number): BoundingBox {
  const dLat = radiusMetres * LAT_DEG_PER_METRE
  const dLon = radiusMetres * LON_DEG_PER_METRE_AT_52
  return {
    south: lat - dLat,
    north: lat + dLat,
    west: lon - dLon,
    east: lon + dLon,
  }
}

export function bboxString(bbox: BoundingBox): string {
  return `${bbox.south},${bbox.west},${bbox.north},${bbox.east}`
}
