import { useEffect, useRef } from 'react'

interface Props {
  onPlaceSelected: (placeName: string, lat: number, lng: number) => void
  google: typeof window.google
  disabled?: boolean
}

export default function SearchBar({ onPlaceSelected, google, disabled = false }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null)

  useEffect(() => {
    if (!inputRef.current) return

    const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
      componentRestrictions: { country: 'gb' },
      types: ['(cities)'],
      fields: ['name', 'geometry'],
    })

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace()
      if (!place.geometry?.location || !place.name) return
      onPlaceSelected(place.name, place.geometry.location.lat(), place.geometry.location.lng())
    })

    autocompleteRef.current = autocomplete

    return () => {
      google.maps.event.clearInstanceListeners(autocomplete)
    }
  }, [google, onPlaceSelected])

  return (
    <input
      ref={inputRef}
      type="text"
      placeholder="Enter a UK town or city..."
      disabled={disabled}
      className="w-full rounded-lg bg-gray-800 border border-gray-700 px-4 py-2.5 text-sm text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
    />
  )
}
