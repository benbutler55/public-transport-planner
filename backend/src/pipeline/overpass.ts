import type { BoundingBox } from '../utils/bbox.js'
import { bboxString } from '../utils/bbox.js'
import type { OsmData, OsmNode, OsmWay, OsmRelation, TransitStop, ExistingRoute } from '../types/analysis.js'

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

interface OverpassResponse {
  elements: Array<{
    type: 'node' | 'way' | 'relation'
    id: number
    lat?: number
    lon?: number
    nodes?: number[]
    members?: Array<{ type: string; ref: number; role: string }>
    tags?: Record<string, string>
  }>
}

export async function fetchOsmData(bbox: BoundingBox): Promise<OsmData> {
  const timeoutS = parseInt(process.env.OVERPASS_TIMEOUT_S ?? '60')
  const bboxStr = bboxString(bbox)

  const query = `
[out:json][timeout:${timeoutS}][bbox:${bboxStr}];
(
  way["highway"~"^(primary|secondary|tertiary|residential|unclassified)$"];
  node["highway"="bus_stop"];
  node["railway"~"^(station|halt|tram_stop)$"];
  way["railway"~"^(rail|light_rail|tram|subway)$"];
  relation["type"="route"]["route"~"^(bus|train|tram|light_rail)$"];
  way["highway"="cycleway"];
  way["cycleway"~"."];
);
out body;
>;
out skel qt;
`.trim()

  const res = await fetch(OVERPASS_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'User-Agent': 'public-transport-planner/1.0',
      'Accept': 'application/json',
    },
    body: `data=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(timeoutS * 1000 + 5000),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`Overpass error ${res.status}: ${body.slice(0, 300)}`)
  }

  const data = (await res.json()) as OverpassResponse
  return parseOverpassResponse(data)
}

function parseOverpassResponse(data: OverpassResponse): OsmData {
  const nodes: OsmNode[] = []
  const ways: OsmWay[] = []
  const relations: OsmRelation[] = []

  for (const el of data.elements) {
    if (el.type === 'node' && el.lat !== undefined && el.lon !== undefined) {
      nodes.push({ id: el.id, lat: el.lat, lon: el.lon, tags: el.tags ?? {} })
    } else if (el.type === 'way' && el.nodes) {
      ways.push({ id: el.id, nodes: el.nodes, tags: el.tags ?? {} })
    } else if (el.type === 'relation' && el.members) {
      relations.push({ id: el.id, members: el.members, tags: el.tags ?? {} })
    }
  }

  return { nodes, ways, relations }
}

export function extractTransitStops(osmData: OsmData): TransitStop[] {
  const stops: TransitStop[] = []
  for (const node of osmData.nodes) {
    const hw = node.tags['highway']
    const rw = node.tags['railway']
    if (hw === 'bus_stop') {
      stops.push({ id: node.id, lat: node.lat, lon: node.lon, type: 'bus_stop', name: node.tags['name'] ?? '' })
    } else if (rw === 'station') {
      stops.push({ id: node.id, lat: node.lat, lon: node.lon, type: 'station', name: node.tags['name'] ?? '' })
    } else if (rw === 'halt') {
      stops.push({ id: node.id, lat: node.lat, lon: node.lon, type: 'halt', name: node.tags['name'] ?? '' })
    } else if (rw === 'tram_stop') {
      stops.push({ id: node.id, lat: node.lat, lon: node.lon, type: 'tram_stop', name: node.tags['name'] ?? '' })
    }
  }
  return stops
}

export function extractExistingRoutes(osmData: OsmData): ExistingRoute[] {
  const routes: ExistingRoute[] = []
  for (const rel of osmData.relations) {
    const routeTag = rel.tags['route']
    if (!routeTag) continue
    const routeType = routeTag as ExistingRoute['routeType']
    const wayIds = rel.members.filter(m => m.type === 'way').map(m => m.ref)
    routes.push({
      id: rel.id,
      routeType,
      name: rel.tags['name'] ?? rel.tags['ref'] ?? '',
      wayIds,
    })
  }
  return routes
}
