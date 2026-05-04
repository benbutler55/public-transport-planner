import type { ProposedRoute, TransportType, RouteWaypoint } from '../types/analysis.js'

const OSRM_BASE = 'https://router.project-osrm.org/route/v1'

interface OsrmResponse {
  code: string
  routes?: Array<{
    geometry: {
      coordinates: Array<[number, number]>
    }
  }>
}

function profile(type: TransportType): 'driving' | 'cycling' {
  return type === 'cycle' ? 'cycling' : 'driving'
}

async function snapToRoads(route: ProposedRoute): Promise<ProposedRoute> {
  if (route.waypoints.length < 2) return route

  const coords = route.waypoints.map(wp => `${wp.lon},${wp.lat}`).join(';')
  const url = `${OSRM_BASE}/${profile(route.type)}/${coords}?overview=full&geometries=geojson`

  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'public-transport-planner/1.0 (benbut55@gmail.com)' },
      signal: AbortSignal.timeout(10000),
    })

    if (!res.ok) return route

    const data = (await res.json()) as OsrmResponse
    if (data.code !== 'Ok' || !data.routes?.[0]?.geometry?.coordinates) return route

    const snapped: RouteWaypoint[] = data.routes[0].geometry.coordinates.map(
      ([lon, lat]) => ({ lat, lon }),
    )
    return { ...route, waypoints: snapped }
  } catch {
    // OSRM unavailable — fall back to Claude's straight-line waypoints
    return route
  }
}

export async function snapAllRoutes(routes: ProposedRoute[]): Promise<ProposedRoute[]> {
  return Promise.all(routes.map(snapToRoads))
}
