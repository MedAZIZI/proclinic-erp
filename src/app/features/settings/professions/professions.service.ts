import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Profession, ProfessionPayload } from './models/profession.model';
import { environment } from '../../../../environments/environment';

type ProfessionsResponse = Profession[] | {
  content?: Profession[];
  data?: Profession[];
  items?: Profession[];
  professions?: Profession[];
};

@Injectable({
  providedIn: 'root'
})
export class ProfessionsService {
  private readonly apiUrl = `${environment.apiUrl}/professions`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Profession[]> {
    return this.http.get<ProfessionsResponse>(this.apiUrl).pipe(
      map(response => this.extractProfessions(response))
    );
  }

  getById(id: number): Observable<Profession> {
    return this.http.get<Profession>(`${this.apiUrl}/${id}`);
  }

  create(payload: ProfessionPayload): Observable<Profession> {
    return this.http.post<Profession>(this.apiUrl, payload);
  }

  update(id: number, payload: ProfessionPayload): Observable<Profession> {
    return this.http.put<Profession>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractProfessions(response: ProfessionsResponse): Profession[] {
    if (Array.isArray(response)) return response;

    return response.content
      ?? response.data
      ?? response.items
      ?? response.professions
      ?? [];
  }
}
