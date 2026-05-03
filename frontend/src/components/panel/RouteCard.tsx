import type { ProposedRoute } from '../../types/analysis'
import { ROUTE_COLOURS, ROUTE_LABELS } from '../../lib/polylineColours'

interface Props {
  route: ProposedRoute
  isActive: boolean
  onSelect: (id: string) => void
}

const PRIORITY_BADGE: Record<string, string> = {
  high: 'bg-red-900/50 text-red-300',
  medium: 'bg-yellow-900/50 text-yellow-300',
  low: 'bg-gray-700 text-gray-300',
}

export default function RouteCard({ route, isActive, onSelect }: Props) {
  const colour = ROUTE_COLOURS[route.type]

  return (
    <button
      onClick={() => onSelect(route.id)}
      className={`w-full text-left rounded-lg border p-4 transition-colors ${
        isActive
          ? 'border-blue-500 bg-blue-900/20'
          : 'border-gray-700 bg-gray-800/50 hover:border-gray-600'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Colour swatch */}
        <div
          className="mt-0.5 h-4 w-4 shrink-0 rounded-sm"
          style={{ backgroundColor: colour }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-medium text-sm text-gray-100 truncate">{route.name}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded ${PRIORITY_BADGE[route.priority]}`}>
              {route.priority}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{ROUTE_LABELS[route.type]}</p>
          <p className="text-xs text-gray-300 mt-2 leading-relaxed line-clamp-3">{route.rationale}</p>
          {route.estimatedRidership && (
            <p className="text-xs text-blue-400 mt-1.5">{route.estimatedRidership}</p>
          )}
        </div>
      </div>
    </button>
  )
}
