export function formatKm(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`
}

export function formatAadf(aadf: number): string {
  return aadf >= 1000 ? `${(aadf / 1000).toFixed(1)}k` : String(aadf)
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(1)}s`
}
