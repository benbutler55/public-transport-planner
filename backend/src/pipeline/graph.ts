import type { OsmData, OsmNode, RoadGraph, GraphEdge, TrafficFlow } from '../types/analysis.js'
import { haversineMetres } from '../utils/haversine.js'

const ROAD_TYPES = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified'])

export function buildRoadGraph(osmData: OsmData, trafficFlows: TrafficFlow[]): RoadGraph {
  const nodeMap = new Map<number, OsmNode>(osmData.nodes.map(n => [n.id, n]))
  const graph: RoadGraph = new Map()

  for (const way of osmData.ways) {
    const hw = way.tags['highway']
    if (!hw || !ROAD_TYPES.has(hw)) continue

    const traffic = matchTrafficToWay(way.tags['name'] ?? '', trafficFlows)

    for (let i = 0; i < way.nodes.length - 1; i++) {
      const fromId = way.nodes[i]
      const toId = way.nodes[i + 1]
      const from = nodeMap.get(fromId)
      const to = nodeMap.get(toId)
      if (!from || !to) continue

      const dist = haversineMetres(from.lat, from.lon, to.lat, to.lon)
      const edge: GraphEdge = { toNodeId: toId, distanceMetres: dist, highway: hw, trafficFlow: traffic }
      const reverseEdge: GraphEdge = { toNodeId: fromId, distanceMetres: dist, highway: hw, trafficFlow: traffic }

      if (!graph.has(fromId)) graph.set(fromId, [])
      if (!graph.has(toId)) graph.set(toId, [])
      graph.get(fromId)!.push(edge)
      graph.get(toId)!.push(reverseEdge)
    }
  }

  return graph
}

function matchTrafficToWay(wayName: string, flows: TrafficFlow[]): number | null {
  if (!wayName) return null
  const normalised = wayName.toLowerCase().replace(/\s+/g, ' ').trim()
  const match = flows.find(f => {
    const flowName = f.roadName.toLowerCase().replace(/\s+/g, ' ').trim()
    return normalised.includes(flowName) || flowName.includes(normalised)
  })
  return match?.aadf ?? null
}
