interface NominatimResult {
  lat: string
  lon: string
  display_name: string
  address: {
    county?: string
    city?: string
    town?: string
    state_district?: string
    state?: string
  }
}

export interface GeocodedLocation {
  lat: number
  lon: number
  displayName: string
  localAuthority: string
}

const cache = new Map<string, GeocodedLocation>()

export async function geocodeUK(location: string): Promise<GeocodedLocation> {
  const key = location.toLowerCase().trim()
  if (cache.has(key)) return cache.get(key)!

  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', `${location}, UK`)
  url.searchParams.set('format', 'json')
  url.searchParams.set('limit', '1')
  url.searchParams.set('countrycodes', 'gb')
  url.searchParams.set('addressdetails', '1')

  let res = await fetch(url.toString(), {
    headers: { 'User-Agent': 'public-transport-planner/1.0 (benbut55@gmail.com)' },
  })

  if (res.status === 429) {
    await new Promise(r => setTimeout(r, 1500))
    res = await fetch(url.toString(), {
      headers: { 'User-Agent': 'public-transport-planner/1.0 (benbut55@gmail.com)' },
    })
  }

  if (!res.ok) throw new Error(`Nominatim error: ${res.status}`)

  const results = (await res.json()) as NominatimResult[]
  if (results.length === 0) throw new Error(`Location not found: ${location}`)

  const r = results[0]
  const addr = r.address
  const localAuthority =
    addr.county ?? addr.state_district ?? addr.state ?? addr.city ?? addr.town ?? location

  const result: GeocodedLocation = {
    lat: parseFloat(r.lat),
    lon: parseFloat(r.lon),
    displayName: r.display_name.split(',').slice(0, 3).join(', '),
    localAuthority,
  }
  cache.set(key, result)
  return result
}
