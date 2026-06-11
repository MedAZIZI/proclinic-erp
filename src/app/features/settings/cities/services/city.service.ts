import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { City, CityPayload } from '../models/city.model';
import { environment } from '../../../../../environments/environment';

type CitiesResponse = City[] | {
  content?: City[];
  data?: City[];
  items?: City[];
  cities?: City[];
};

@Injectable({
  providedIn: 'root'
})
export class CityService {
  private readonly apiUrl = `${environment.apiUrl}/cities`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<City[]> {
    return this.http.get<CitiesResponse>(this.apiUrl).pipe(
      map(response => this.extractCities(response))
    );
  }

  getById(id: number): Observable<City> {
    return this.http.get<City>(`${this.apiUrl}/${id}`);
  }

  create(payload: CityPayload): Observable<City> {
    return this.http.post<City>(this.apiUrl, payload);
  }

  update(id: number, payload: CityPayload): Observable<City> {
    return this.http.put<City>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractCities(response: CitiesResponse): City[] {
    if (Array.isArray(response)) return response;

    return response.content
      ?? response.data
      ?? response.items
      ?? response.cities
      ?? [];
  }
}
