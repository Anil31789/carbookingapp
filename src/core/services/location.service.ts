import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LocationSearchResult } from '../models/location.models';

@Injectable({
  providedIn: 'root'
})
export class LocationService {
  private http = inject(HttpClient);

  search(query: string): Observable<LocationSearchResult[]> {
    return this.http.get<LocationSearchResult[]>('/api/locations/search', {
      params: { q: query }
    });
  }
}
