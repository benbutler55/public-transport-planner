import type { OsmData, OsmNode, TransitStop, CoverageGap } from '../types/analysis.js'
import { haversineMetres } from '../utils/haversine.js'

const GAP_THRESHOLD_M = 400
const GRID_CELL_M = 500
const MIN_NODES_PER_CELL = 10
const MAX_GAPS = 10

export function findCoverageGaps(osmData: OsmData, stops: TransitStop[]): CoverageGap[] {
  // Use all nodes referenced by road ways
  const roadWayNodeIds = new Set<number>()
  for (const way of osmData.ways) {
    const hw = way.tags['highway']
    if (hw) way.nodes.forEach(id => roadWayNodeIds.add(id))
  }
  const nodeMap = new Map<number, OsmNode>(osmData.nodes.map(n => [n.id, n]))
  const allRoadNodes = [...roadWayNodeIds].map(id => nodeMap.get(id)).filter(Boolean) as OsmNode[]

  // Find each road node's distance to nearest stop
  const gapNodes = allRoadNodes.filter(node => {
    if (stops.length === 0) return false
    const minDist = Math.min(...stops.map(s => haversineMetres(node.lat, node.lon, s.lat, s.lon)))
    return minDist > GAP_THRESHOLD_M
  })

  // Bucket gap nodes into a 500m grid
  const cellMap = new Map<string, { nodes: OsmNode[]; nearestStopDist: number }>()

  for (const node of gapNodes) {
    const cellLat = Math.floor((node.lat * 111320) / GRID_CELL_M)
    const cellLon = Math.floor((node.lon * 71695) / GRID_CELL_M)
    const key = `${cellLat}:${cellLon}`

    if (!cellMap.has(key)) {
      const nearestDist = stops.length > 0
        ? Math.min(...stops.map(s => haversineMetres(node.lat, node.lon, s.lat, s.lon)))
        : 9999
      cellMap.set(key, { nodes: [], nearestStopDist: nearestDist })
    }
    cellMap.get(key)!.nodes.push(node)
  }

  const gaps: CoverageGap[] = []
  let idx = 0

  for (const [, cell] of cellMap) {
    if (cell.nodes.length < MIN_NODES_PER_CELL) continue

    const centLat = cell.nodes.reduce((s, n) => s + n.lat, 0) / cell.nodes.length
    const centLon = cell.nodes.reduce((s, n) => s + n.lon, 0) / cell.nodes.length

    gaps.push({
      id: `gap-${idx++}`,
      centroid: [centLat, centLon],
      radiusM: GRID_CELL_M / 2,
      affectedNodes: cell.nodes.length,
      nearestStopDistanceM: Math.round(cell.nearestStopDist),
    })
  }

  return gaps.sort((a, b) => b.affectedNodes - a.affectedNodes).slice(0, MAX_GAPS)
}
