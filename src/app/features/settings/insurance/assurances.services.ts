import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Assurance, AssurancePayload } from './models/assurance.model';
import { environment } from '../../../../environments/environment';

type AssurancesResponse = Assurance[] | {
  content?: Assurance[];
  data?: Assurance[];
  items?: Assurance[];
  insurances?: Assurance[];
  assurances?: Assurance[];
};

@Injectable({
  providedIn: 'root'
})
export class AssurancesService {
  private readonly apiUrl = `${environment.apiUrl}/insurances`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Assurance[]> {
    return this.http.get<AssurancesResponse>(this.apiUrl).pipe(
      map(response => this.extractAssurances(response))
    );
  }

  getById(id: number): Observable<Assurance> {
    return this.http.get<Assurance>(`${this.apiUrl}/${id}`);
  }

  create(payload: AssurancePayload): Observable<Assurance> {
    return this.http.post<Assurance>(this.apiUrl, payload);
  }

  update(id: number, payload: AssurancePayload): Observable<Assurance> {
    return this.http.put<Assurance>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractAssurances(response: AssurancesResponse): Assurance[] {
    if (Array.isArray(response)) return response;

    return response.content
      ?? response.data
      ?? response.items
      ?? response.insurances
      ?? response.assurances
      ?? [];
  }
}
