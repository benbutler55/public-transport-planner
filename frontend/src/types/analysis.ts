export type TransportType = 'bus' | 'tram' | 'cycle' | 'rail'
export type RoutePriority = 'high' | 'medium' | 'low'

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

export interface Corridor {
  id: string
  roadName: string
  waypoints: Array<[number, number]>
  totalAadf: number
  lengthKm: number
  existingPtCoverage: boolean
  score: number
}

export interface CoverageGap {
  id: string
  centroid: [number, number]
  radiusM: number
  affectedNodes: number
  nearestStopDistanceM: number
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
