import type { TransportType } from '../types/analysis'

export const ROUTE_COLOURS: Record<TransportType, string> = {
  bus: '#22c55e',
  tram: '#3b82f6',
  cycle: '#f97316',
  rail: '#ef4444',
}

export const ROUTE_LABELS: Record<TransportType, string> = {
  bus: 'Bus route',
  tram: 'Tram / Light Rail',
  cycle: 'Cycle path',
  rail: 'Rail connection',
}
