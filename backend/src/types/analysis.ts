export type TransportType = 'bus' | 'tram' | 'cycle' | 'rail'
export type RoutePriority = 'high' | 'medium' | 'low'

export interface OsmNode {
  id: number
  lat: number
  lon: number
  tags: Record<string, string>
}

export interface OsmWay {
  id: number
  nodes: number[]
  tags: Record<string, string>
}

export interface OsmRelation {
  id: number
  members: Array<{ type: string; ref: number; role: string }>
  tags: Record<string, string>
}

export interface OsmData {
  nodes: OsmNode[]
  ways: OsmWay[]
  relations: OsmRelation[]
}

export interface TransitStop {
  id: number
  lat: number
  lon: number
  type: 'bus_stop' | 'station' | 'tram_stop' | 'halt'
  name: string
}

export interface ExistingRoute {
  id: number
  routeType: 'bus' | 'train' | 'tram' | 'light_rail'
  name: string
  wayIds: number[]
}

export interface TrafficFlow {
  countPointId: number
  roadName: string
  lat: number
  lon: number
  aadf: number
  cycleAadf: number
  year: number
}

export interface GraphEdge {
  toNodeId: number
  distanceMetres: number
  highway: string
  trafficFlow: number | null
}

export type RoadGraph = Map<number, GraphEdge[]>

export interface Corridor {
  id: string
  roadName: string
  highwayClass: string
  wayIds: number[]
  waypoints: Array<[number, number]>
  totalAadf: number
  lengthKm: number
  existingPtCoverage: boolean
  nearbyStopCount: number
  score: number
}

export interface CoverageGap {
  id: string
  centroid: [number, number]
  radiusM: number
  affectedNodes: number
  nearestStopDistanceM: number
}

export interface RouteWaypoint {
  lat: number
  lon: number
  label?: string
}

export interface ProposedRoute {
  id: string
  name: string
  type: TransportType
  priority: RoutePriority
  rationale: string
  estimatedRidership?: string
  waypoints: RouteWaypoint[]
  addressesCorridor?: string
  addressesGap?: string
}

export interface LocationInfo {
  displayName: string
  lat: number
  lon: number
  localAuthority: string
}

export interface ExistingInfrastructure {
  busRouteCount: number
  railStations: string[]
  tramStops: number
  cyclePathKm: number
  totalStops: number
}

export interface AnalysisRequest {
  location: string
}

export interface AnalysisResponse {
  location: LocationInfo
  existingInfrastructure: ExistingInfrastructure
  topCorridors: Corridor[]
  coverageGaps: CoverageGap[]
  proposedRoutes: ProposedRoute[]
  analysisSummary: string
  coverageImprovementSummary: string
  analysedAt: string
  pipelineDurationMs: number
}

export interface ClaudeAnalysisInput {
  location: LocationInfo
  topCorridors: Corridor[]
  coverageGaps: CoverageGap[]
  existingInfrastructure: ExistingInfrastructure
  transportTypes: TransportType[]
}
