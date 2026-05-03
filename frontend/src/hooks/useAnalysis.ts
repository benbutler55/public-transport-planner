import { useState, useCallback, useRef } from 'react'
import type { AnalysisResponse } from '../types/analysis'

interface AnalysisState {
  data: AnalysisResponse | null
  loading: boolean
  error: string | null
}

export function useAnalysis() {
  const [state, setState] = useState<AnalysisState>({ data: null, loading: false, error: null })
  const abortRef = useRef<AbortController | null>(null)

  const analyse = useCallback(async (location: string) => {
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setState({ data: null, loading: true, error: null })

    try {
      const backendUrl = import.meta.env.VITE_BACKEND_URL as string
      const res = await fetch(`${backendUrl}/api/analyse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: `Server error ${res.status}` }))
        throw new Error((body as { error?: string }).error ?? `Server error ${res.status}`)
      }

      const data = (await res.json()) as AnalysisResponse
      setState({ data, loading: false, error: null })
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return
      setState({ data: null, loading: false, error: err instanceof Error ? err.message : String(err) })
    }
  }, [])

  const clear = useCallback(() => {
    abortRef.current?.abort()
    setState({ data: null, loading: false, error: null })
  }, [])

  return { ...state, analyse, clear }
}
