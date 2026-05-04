import type { Request, Response } from 'express'
import { geocodeUK } from '../utils/geocode.js'
import { bboxFromCentre } from '../utils/bbox.js'
import { fetchOsmData, extractTransitStops, extractExistingRoutes } from '../pipeline/overpass.js'
import { fetchTrafficFlows } from '../pipeline/dft.js'
import { buildRoadGraph } from '../pipeline/graph.js'
import { findCorridors } from '../pipeline/corridors.js'
import { findCoverageGaps } from '../pipeline/gaps.js'
import { proposeRoutes } from '../pipeline/claude.js'
import { snapAllRoutes } from '../pipeline/routing.js'
import type { AnalysisRequest, AnalysisResponse, ExistingInfrastructure } from '../types/analysis.js'
import { haversineMetres } from '../utils/haversine.js'

const ANALYSIS_RADIUS_KM = 5

export async function analyseLocation(req: Request, res: Response): Promise<void> {
  const started = Date.now()
  const body = req.body as Partial<AnalysisRequest>

  if (!body.location || typeof body.location !== 'string' || body.location.trim().length === 0) {
    res.status(400).json({ error: 'location is required' })
    return
  }

  const location = body.location.trim().slice(0, 100)

  try {
    // 1. Geocode
    const geo = await geocodeUK(location)
    const bbox = bboxFromCentre(geo.lat, geo.lon, ANALYSIS_RADIUS_KM * 1000)

    // 2. Fetch OSM data
    const osmData = await fetchOsmData(bbox)
    const stops = extractTransitStops(osmData)
    const existingRoutes = extractExistingRoutes(osmData)

    // 3. Fetch DfT traffic data
    const trafficFlows = await fetchTrafficFlows(geo.lat, geo.lon, ANALYSIS_RADIUS_KM)

    // 4. Build graph and run analysis
    const graph = buildRoadGraph(osmData, trafficFlows)
    const corridors = findCorridors(osmData, graph, trafficFlows, stops, existingRoutes)
    const gaps = findCoverageGaps(osmData, stops)

    // 5. Summarise existing infrastructure
    const busRoutes = existingRoutes.filter(r => r.routeType === 'bus')
    const railStationNodes = stops.filter(s => s.type === 'station').map(s => s.name).filter(Boolean)
    const tramStops = stops.filter(s => s.type === 'tram_stop').length

    const cyclePathKm = osmData.ways
      .filter(w => w.tags['highway'] === 'cycleway' || w.tags['cycleway'])
      .reduce((total, way) => {
        let len = 0
        for (let i = 0; i < way.nodes.length - 1; i++) {
          const a = osmData.nodes.find(n => n.id === way.nodes[i])
          const b = osmData.nodes.find(n => n.id === way.nodes[i + 1])
          if (a && b) len += haversineMetres(a.lat, a.lon, b.lat, b.lon)
        }
        return total + len
      }, 0) / 1000

    const existingInfrastructure: ExistingInfrastructure = {
      busRouteCount: busRoutes.length,
      railStations: [...new Set(railStationNodes)],
      tramStops,
      cyclePathKm: Math.round(cyclePathKm * 10) / 10,
      totalStops: stops.length,
    }

    // 6. Call Claude
    const claudeResult = await proposeRoutes({
      location: geo,
      topCorridors: corridors,
      coverageGaps: gaps,
      existingInfrastructure,
      transportTypes: ['bus', 'tram', 'cycle', 'rail'],
    })

    // 7. Snap routes to real road geometry via OSRM
    const proposedRoutes = await snapAllRoutes(claudeResult.proposedRoutes)

    const response: AnalysisResponse = {
      location: geo,
      existingInfrastructure,
      topCorridors: corridors,
      coverageGaps: gaps,
      proposedRoutes,
      analysisSummary: claudeResult.summary,
      coverageImprovementSummary: claudeResult.coverageImprovementSummary,
      analysedAt: new Date().toISOString(),
      pipelineDurationMs: Date.now() - started,
    }

    res.json(response)
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    console.error('Analysis error:', message)
    res.status(500).json({ error: message })
  }
}
