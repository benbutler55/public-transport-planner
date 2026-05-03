import { Loader } from '@googlemaps/js-api-loader'

export const mapsLoader = new Loader({
  apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string,
  version: 'weekly',
  libraries: ['places', 'geometry'],
  region: 'GB',
  language: 'en-GB',
})
