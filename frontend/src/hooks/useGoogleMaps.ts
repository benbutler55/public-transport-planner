import { useState, useEffect } from 'react'
import { mapsLoader } from '../lib/mapsLoader'

interface GoogleMapsState {
  google: typeof window.google | null
  loading: boolean
  error: Error | null
}

export function useGoogleMaps(): GoogleMapsState {
  const [state, setState] = useState<GoogleMapsState>({ google: null, loading: true, error: null })

  useEffect(() => {
    mapsLoader
      .load()
      .then(() => {
        setState({ google: window.google, loading: false, error: null })
      })
      .catch((err: unknown) => {
        setState({ google: null, loading: false, error: err instanceof Error ? err : new Error(String(err)) })
      })
  }, [])

  return state
}
