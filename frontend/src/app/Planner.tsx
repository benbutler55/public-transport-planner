import { useState, useCallback } from 'react'
import Shell from '../components/layout/Shell'
import SearchBar from '../components/search/SearchBar'
import AnalyseButton from '../components/search/AnalyseButton'
import MapContainer from '../components/map/MapContainer'
import SidePanel from '../components/panel/SidePanel'
import LoadingSpinner from '../components/shared/LoadingSpinner'
import ErrorBanner from '../components/shared/ErrorBanner'
import { useGoogleMaps } from '../hooks/useGoogleMaps'
import { useAnalysis } from '../hooks/useAnalysis'

export default function Planner() {
  const { google, loading: mapsLoading, error: mapsError } = useGoogleMaps()
  const { data, loading, error, analyse, clear } = useAnalysis()

  const [selectedLocation, setSelectedLocation] = useState<{ name: string; lat: number; lng: number } | null>(null)
  const [mapInstance, setMapInstance] = useState<google.maps.Map | null>(null)
  const [activeRouteId, setActiveRouteId] = useState<string | null>(null)

  const handlePlaceSelected = useCallback((name: string, lat: number, lng: number) => {
    setSelectedLocation({ name, lat, lng })
    clear()
    setActiveRouteId(null)
  }, [clear])

  const handleAnalyse = useCallback(() => {
    if (!selectedLocation) return
    setActiveRouteId(null)
    analyse(selectedLocation.name)
  }, [selectedLocation, analyse])

  const handleRouteSelect = useCallback((id: string) => {
    setActiveRouteId(prev => (prev === id ? null : id))
  }, [])

  return (
    <Shell>
      {/* Search bar */}
      <div className="px-4 py-3 border-b border-gray-800 flex gap-3 shrink-0">
        {google ? (
          <SearchBar
            google={google}
            onPlaceSelected={handlePlaceSelected}
            disabled={loading}
          />
        ) : (
          <div className="flex-1 h-9 rounded-lg bg-gray-800 animate-pulse" />
        )}
        <AnalyseButton
          onClick={handleAnalyse}
          loading={loading}
          disabled={!selectedLocation || mapsLoading}
        />
        {data && (
          <button
            onClick={() => { clear(); setActiveRouteId(null) }}
            className="shrink-0 px-3 py-2.5 rounded-lg bg-gray-700 hover:bg-gray-600 text-sm transition-colors"
          >
            Clear
          </button>
        )}
      </div>

      {mapsError && (
        <div className="px-4 py-2">
          <ErrorBanner message={`Maps failed to load: ${mapsError.message}`} />
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Map */}
        <div className="flex-1 relative">
          {google ? (
            <MapContainer
              google={google}
              onMapReady={setMapInstance}
              mapInstance={mapInstance}
              routes={data?.proposedRoutes ?? []}
              activeRouteId={activeRouteId}
              centreLocation={selectedLocation ? { lat: selectedLocation.lat, lng: selectedLocation.lng } : null}
            />
          ) : (
            <div className="w-full h-full bg-gray-900 flex items-center justify-center">
              <LoadingSpinner message="Loading maps…" />
            </div>
          )}

          {/* Loading overlay on map */}
          {loading && (
            <div className="absolute inset-0 bg-gray-950/70 flex items-center justify-center">
              <div className="bg-gray-900 rounded-xl p-6 shadow-xl border border-gray-700">
                <LoadingSpinner message="Fetching road network & running analysis…" />
                <p className="text-xs text-gray-500 text-center mt-2">This can take 20–60 seconds</p>
              </div>
            </div>
          )}
        </div>

        {/* Side panel */}
        <div className="w-80 xl:w-96 shrink-0 border-l border-gray-800 overflow-hidden flex flex-col">
          {error && (
            <div className="p-4">
              <ErrorBanner message={error} />
            </div>
          )}
          {data && (
            <SidePanel
              data={data}
              activeRouteId={activeRouteId}
              onRouteSelect={handleRouteSelect}
            />
          )}
          {!data && !loading && !error && (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-6 text-gray-500">
              <p className="text-sm">Search for a UK town or city and click <strong className="text-gray-400">Analyse</strong> to generate public transport proposals.</p>
              <div className="mt-6 space-y-2 text-xs text-left w-full">
                <Legend colour="#22c55e" label="Bus route" />
                <Legend colour="#3b82f6" label="Tram / Light Rail" />
                <Legend colour="#f97316" label="Cycle path" />
                <Legend colour="#ef4444" label="Rail connection" />
              </div>
            </div>
          )}
        </div>
      </div>
    </Shell>
  )
}

function Legend({ colour, label }: { colour: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-3 w-6 rounded-sm" style={{ backgroundColor: colour }} />
      <span>{label}</span>
    </div>
  )
}
