import type { OsmData, OsmNode, RoadGraph, TrafficFlow, TransitStop, ExistingRoute, Corridor } from '../types/analysis.js'
import { haversineMetres } from '../utils/haversine.js'

const URBAN_AADF_THRESHOLD = 5000
const RURAL_AADF_THRESHOLD = 2000
const NEARBY_STOP_RADIUS_M = 400
const MAX_CORRIDORS = 10

export function findCorridors(
  osmData: OsmData,
  graph: RoadGraph,
  trafficFlows: TrafficFlow[],
  stops: TransitStop[],
  existingRoutes: ExistingRoute[],
): Corridor[] {
  const nodeMap = new Map<number, OsmNode>(osmData.nodes.map(n => [n.id, n]))
  const coveredWayIds = new Set(existingRoutes.flatMap(r => r.wayIds))

  const corridors: Corridor[] = []
  const processedWays = new Set<number>()

  for (const way of osmData.ways) {
    if (processedWays.has(way.id)) continue
    const hw = way.tags['highway']
    if (!hw || !['primary', 'secondary', 'tertiary'].includes(hw)) continue
    if (coveredWayIds.has(way.id)) continue

    const wayName = way.tags['name'] ?? ''
    const traffic = matchTrafficToWay(wayName, trafficFlows)
    const threshold = hw === 'primary' ? URBAN_AADF_THRESHOLD : RURAL_AADF_THRESHOLD
    if (!traffic || traffic < threshold) continue

    const waypoints: Array<[number, number]> = []
    let lengthM = 0
    for (let i = 0; i < way.nodes.length; i++) {
      const node = nodeMap.get(way.nodes[i])
      if (!node) continue
      waypoints.push([node.lat, node.lon])
      if (i > 0) {
        const prev = nodeMap.get(way.nodes[i - 1])
        if (prev) lengthM += haversineMetres(prev.lat, prev.lon, node.lat, node.lon)
      }
    }
    if (waypoints.length < 2) continue

    const nearbyStops = countNearbyStops(waypoints, stops)

    corridors.push({
      id: `corridor-${way.id}`,
      roadName: wayName || `${hw} road`,
      highwayClass: hw,
      wayIds: [way.id],
      waypoints,
      totalAadf: traffic,
      lengthKm: lengthM / 1000,
      existingPtCoverage: false,
      nearbyStopCount: nearbyStops,
      score: (traffic * (lengthM / 1000)) / (nearbyStops + 1),
    })

    processedWays.add(way.id)

    // Extend via connected edges in the graph
    void graph
  }

  return corridors
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_CORRIDORS)
}

function matchTrafficToWay(wayName: string, flows: TrafficFlow[]): number | null {
  if (!wayName) return null
  const n = wayName.toLowerCase()
  const match = flows.find(f => {
    const fn = f.roadName.toLowerCase()
    return n.includes(fn) || fn.includes(n)
  })
  return match?.aadf ?? null
}

function countNearbyStops(waypoints: Array<[number, number]>, stops: TransitStop[]): number {
  let count = 0
  for (const stop of stops) {
    const close = waypoints.some(([wLat, wLon]) =>
      haversineMetres(wLat, wLon, stop.lat, stop.lon) <= NEARBY_STOP_RADIUS_M,
    )
    if (close) count++
  }
  return count
}
