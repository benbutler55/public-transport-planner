import { useEffect, useRef } from 'react'
import type { ProposedRoute } from '../../types/analysis'
import { ROUTE_COLOURS } from '../../lib/polylineColours'

interface Props {
  route: ProposedRoute
  map: google.maps.Map
  isActive: boolean
  google: typeof window.google
}

export default function RouteOverlay({ route, map, isActive, google }: Props) {
  const polylineRef = useRef<google.maps.Polyline | null>(null)

  useEffect(() => {
    const path = route.waypoints.map(wp => ({ lat: wp.lat, lng: wp.lon }))
    const polyline = new google.maps.Polyline({
      path,
      map,
      strokeColor: ROUTE_COLOURS[route.type],
      strokeOpacity: 0.7,
      strokeWeight: 4,
    })
    polylineRef.current = polyline

    return () => {
      polyline.setMap(null)
    }
  }, [route, map, google])

  useEffect(() => {
    const polyline = polylineRef.current
    if (!polyline) return
    polyline.setOptions({
      strokeOpacity: isActive ? 1 : 0.6,
      strokeWeight: isActive ? 7 : 4,
      zIndex: isActive ? 10 : 1,
    })
  }, [isActive])

  return null
}
