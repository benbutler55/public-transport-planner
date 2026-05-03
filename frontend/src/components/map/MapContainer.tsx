import { useEffect, useRef } from 'react'
import type { ProposedRoute } from '../../types/analysis'
import RouteOverlay from './RouteOverlay'

interface Props {
  google: typeof window.google
  onMapReady: (map: google.maps.Map) => void
  mapInstance: google.maps.Map | null
  routes: ProposedRoute[]
  activeRouteId: string | null
  centreLocation: { lat: number; lng: number } | null
}

export default function MapContainer({
  google,
  onMapReady,
  mapInstance,
  routes,
  activeRouteId,
  centreLocation,
}: Props) {
  const divRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!divRef.current || mapInstance) return

    const map = new google.maps.Map(divRef.current, {
      center: { lat: 52.5, lng: -1.5 }, // UK centre
      zoom: 7,
      mapTypeId: 'roadmap',
      styles: [
        { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#8d9db6' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
        { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2d3561' }] },
        { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a1a2e' }] },
        { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0e1b2a' }] },
      ],
    })

    onMapReady(map)
  }, [google, mapInstance, onMapReady])

  // Pan/zoom to location after analysis
  useEffect(() => {
    if (!mapInstance || !centreLocation) return
    mapInstance.panTo(centreLocation)
    mapInstance.setZoom(13)
  }, [mapInstance, centreLocation])

  // Fit bounds to all proposed route waypoints
  useEffect(() => {
    if (!mapInstance || routes.length === 0) return
    const bounds = new google.maps.LatLngBounds()
    routes.forEach(r => r.waypoints.forEach(wp => bounds.extend({ lat: wp.lat, lng: wp.lon })))
    mapInstance.fitBounds(bounds, 60)
  }, [mapInstance, routes, google])

  return (
    <div className="relative w-full h-full">
      <div ref={divRef} className="w-full h-full" />
      {mapInstance &&
        routes.map(route => (
          <RouteOverlay
            key={route.id}
            route={route}
            map={mapInstance}
            isActive={activeRouteId === route.id}
            google={google}
          />
        ))}
    </div>
  )
}
