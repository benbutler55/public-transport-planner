import type { AnalysisResponse, ProposedRoute } from '../../types/analysis'
import AnalysisSummary from './AnalysisSummary'
import RouteCard from './RouteCard'

interface Props {
  data: AnalysisResponse
  activeRouteId: string | null
  onRouteSelect: (id: string) => void
}

export default function SidePanel({ data, activeRouteId, onRouteSelect }: Props) {
  const handleSelect = (id: string) => {
    onRouteSelect(activeRouteId === id ? '' : id)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AnalysisSummary data={data} />

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Proposed routes ({data.proposedRoutes.length})
        </h3>
        {data.proposedRoutes.map((route: ProposedRoute) => (
          <RouteCard
            key={route.id}
            route={route}
            isActive={activeRouteId === route.id}
            onSelect={handleSelect}
          />
        ))}
        {data.proposedRoutes.length === 0 && (
          <p className="text-sm text-gray-500">No route proposals generated.</p>
        )}
        <p className="text-xs text-gray-600 pt-2 leading-relaxed">
          {data.coverageImprovementSummary}
        </p>
      </div>
    </div>
  )
}
