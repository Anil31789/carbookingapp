import { Request } from 'express';

export interface LocationSearchResult {
  placeName: string;
  city: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

export interface GeocodingProvider {
  search(query: string): Promise<LocationSearchResult[]>;
}

export class NominatimProvider implements GeocodingProvider {
  async search(query: string): Promise<LocationSearchResult[]> {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&addressdetails=1&limit=8`;
    
    try {
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'HighwayPool-Carpool-App/1.0.0 (contact: rohan.deshmukh@gmail.com)'
        }
      });
      
      if (!response.ok) {
        throw new Error(`Nominatim API error: ${response.status} ${response.statusText}`);
      }
      
      const rawData = await response.json();
      
      if (!Array.isArray(rawData)) {
        return [];
      }
      
      return rawData.map((item: any) => {
        const address = item.address || {};
        const city = address.city || address.town || address.village || address.suburb || address.municipality || address.county || '';
        const state = address.state || address.region || '';
        const country = address.country || '';
        
        return {
          placeName: item.display_name,
          city,
          state,
          country,
          latitude: Number(item.lat),
          longitude: Number(item.lon)
        };
      });
    } catch (err) {
      console.error('Nominatim Geocoding Error:', err);
      throw err;
    }
  }
}
