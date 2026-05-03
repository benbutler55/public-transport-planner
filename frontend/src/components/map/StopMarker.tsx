import { useEffect } from 'react'

interface Props {
  lat: number
  lng: number
  label: string
  map: google.maps.Map
  google: typeof window.google
}

export default function StopMarker({ lat, lng, label, map, google }: Props) {
  useEffect(() => {
    const marker = new google.maps.Marker({
      position: { lat, lng },
      map,
      title: label,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 5,
        fillColor: '#fff',
        fillOpacity: 1,
        strokeColor: '#555',
        strokeWeight: 1,
      },
    })

    return () => {
      marker.setMap(null)
    }
  }, [lat, lng, label, map, google])

  return null
}
