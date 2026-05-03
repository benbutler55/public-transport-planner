import type { TrafficFlow } from '../types/analysis.js'

const DFT_BASE = 'https://roadtraffic.dft.gov.uk/api'

interface DftCountPoint {
  id: number
  road_name: string
  road_type: string
  latitude: number
  longitude: number
  local_authority_name: string
}

interface DftCountPointsResponse {
  data: DftCountPoint[]
}

interface DftTrafficRecord {
  year: number
  all_motor_vehicles: number
  pedal_cycles: number
}

interface DftTrafficResponse {
  data: DftTrafficRecord[]
}

export async function fetchTrafficFlows(lat: number, lon: number, radiusKm: number): Promise<TrafficFlow[]> {
  const timeoutMs = parseInt(process.env.DFT_TIMEOUT_MS ?? '15000')

  const cpUrl = `${DFT_BASE}/count-points?latitude=${lat}&longitude=${lon}&radius=${radiusKm}`
  const cpRes = await fetch(cpUrl, { signal: AbortSignal.timeout(timeoutMs) })

  if (!cpRes.ok) {
    console.warn(`DfT count-points request failed: ${cpRes.status} — skipping traffic data`)
    return []
  }

  const cpData = (await cpRes.json()) as DftCountPointsResponse
  if (!cpData.data?.length) return []

  // Sample up to 40 nearest count points to avoid excessive requests
  const sample = cpData.data.slice(0, 40)

  const flows: TrafficFlow[] = []
  await Promise.allSettled(
    sample.map(async (cp) => {
      const tUrl = `${DFT_BASE}/count-points/${cp.id}/traffic`
      const tRes = await fetch(tUrl, { signal: AbortSignal.timeout(timeoutMs) })
      if (!tRes.ok) return

      const tData = (await tRes.json()) as DftTrafficResponse
      if (!tData.data?.length) return

      // Use the most recent year's data
      const sorted = tData.data.sort((a, b) => b.year - a.year)
      const latest = sorted[0]

      flows.push({
        countPointId: cp.id,
        roadName: cp.road_name,
        lat: cp.latitude,
        lon: cp.longitude,
        aadf: latest.all_motor_vehicles,
        cycleAadf: latest.pedal_cycles,
        year: latest.year,
      })
    }),
  )

  return flows
}
