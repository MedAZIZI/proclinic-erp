import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Hospitalization } from '../models/hospitalization.model';
import { environment } from '../../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HospitalizationService {
  private readonly api = `${environment.apiUrl}/hospitalizations`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Hospitalization[]> {
    return this.http.get<Hospitalization[]>(this.api);
  }

  getById(id: number): Observable<Hospitalization> {
    return this.http.get<Hospitalization>(`${this.api}/${id}`);
  }

  getByPatientId(patientId: number): Observable<Hospitalization[]> {
    return this.http.get<Hospitalization[]>(`${this.api}/patient/${patientId}`);
  }

  create(payload: Partial<Hospitalization>): Observable<Hospitalization> {
    return this.http.post<Hospitalization>(this.api, payload);
  }

  update(id: number, payload: Partial<Hospitalization>): Observable<Hospitalization> {
    return this.http.put<Hospitalization>(`${this.api}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
