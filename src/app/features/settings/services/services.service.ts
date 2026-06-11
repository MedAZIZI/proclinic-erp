import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { ClinicService, ClinicServicePayload } from './models/service.model';
import { environment } from '../../../../environments/environment';

type ServicesResponse = ClinicService[] | {
  content?: ClinicService[];
  data?: ClinicService[];
  items?: ClinicService[];
  services?: ClinicService[];
};

@Injectable({
  providedIn: 'root'
})
export class ServicesService {
  private readonly apiUrl = `${environment.apiUrl}/services`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ClinicService[]> {
    return this.http.get<ServicesResponse>(this.apiUrl).pipe(
      map(response => this.extractServices(response))
    );
  }

  getById(id: number): Observable<ClinicService> {
    return this.http.get<ClinicService>(`${this.apiUrl}/${id}`);
  }

  create(payload: ClinicServicePayload): Observable<ClinicService> {
    return this.http.post<ClinicService>(this.apiUrl, payload);
  }

  update(id: number, payload: ClinicServicePayload): Observable<ClinicService> {
    return this.http.put<ClinicService>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractServices(response: ServicesResponse): ClinicService[] {
    if (Array.isArray(response)) return response;

    return response.content
      ?? response.data
      ?? response.items
      ?? response.services
      ?? [];
  }
}
