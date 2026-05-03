import type { AnalysisResponse } from '../../types/analysis'
import { formatKm, formatAadf, formatDuration } from '../../lib/formatters'

interface Props {
  data: AnalysisResponse
}

export default function AnalysisSummary({ data }: Props) {
  const { location, existingInfrastructure: infra, topCorridors, coverageGaps, pipelineDurationMs } = data

  return (
    <div className="space-y-4 p-4 border-b border-gray-800">
      <div>
        <h2 className="text-sm font-semibold text-gray-100">{location.displayName}</h2>
        <p className="text-xs text-gray-400">{location.localAuthority}</p>
      </div>

      <p className="text-xs text-gray-300 leading-relaxed">{data.analysisSummary}</p>

      <div className="grid grid-cols-2 gap-2 text-xs">
        <Stat label="Bus routes" value={String(infra.busRouteCount)} />
        <Stat label="Total stops" value={String(infra.totalStops)} />
        <Stat label="Cycle paths" value={formatKm(infra.cyclePathKm)} />
        <Stat label="Rail stations" value={String(infra.railStations.length)} />
        <Stat label="High-traffic gaps" value={String(topCorridors.length)} />
        <Stat label="Coverage gaps" value={String(coverageGaps.length)} />
      </div>

      <p className="text-xs text-gray-500">
        Analysis took {formatDuration(pipelineDurationMs)} · Top corridor AADF:{' '}
        {topCorridors[0] ? formatAadf(topCorridors[0].totalAadf) : '—'} vehicles/day
      </p>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-800/60 rounded px-2.5 py-1.5">
      <p className="text-gray-400">{label}</p>
      <p className="font-medium text-gray-100">{value}</p>
    </div>
  )
}
