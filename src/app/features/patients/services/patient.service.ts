import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { MedicalRecordResponse, PatientRequest, PatientResponse } from '../models/patient.model';
import { environment } from '../../../../environments/environment';

type PatientsResponse = unknown;

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  private readonly apiUrl = `${environment.apiUrl}/patients`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<PatientResponse[]> {
    return this.http.get<PatientsResponse>(this.apiUrl).pipe(
      map(response => {
        const patients = this.extractPatients(response);
        console.debug('PatientService.getAll response:', response);
        console.debug('PatientService.getAll extracted:', patients);
        return patients;
      })
    );
  }

  getById(id: number): Observable<PatientResponse> {
    return this.http.get<PatientResponse>(`${this.apiUrl}/${id}`);
  }

  create(payload: PatientRequest): Observable<PatientResponse> {
    return this.http.post<PatientResponse>(this.apiUrl, payload);
  }

  update(id: number, payload: PatientRequest): Observable<PatientResponse> {
    return this.http.put<PatientResponse>(`${this.apiUrl}/${id}`, payload);
  }

  getMedicalRecord(patientId: number): Observable<MedicalRecordResponse> {
    return this.http.get<MedicalRecordResponse>(`${this.apiUrl}/${patientId}/medical-record`);
  }

  updateMedicalRecord(patientId: number, payload: Partial<MedicalRecordResponse>): Observable<MedicalRecordResponse> {
    return this.http.put<MedicalRecordResponse>(`${this.apiUrl.replace('/patients', '/medical-records')}/${patientId}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractPatients(response: PatientsResponse): PatientResponse[] {
    if (Array.isArray(response)) {
      return response as PatientResponse[];
    }

    if (!response || typeof response !== 'object') {
      return [];
    }

    const raw = response as Record<string, unknown>;

    if (Array.isArray(raw['content'])) {
      return raw['content'] as PatientResponse[];
    }

    if (Array.isArray(raw['data'])) {
      return raw['data'] as PatientResponse[];
    }

    if (Array.isArray(raw['items'])) {
      return raw['items'] as PatientResponse[];
    }

    if (Array.isArray(raw['patients'])) {
      return raw['patients'] as PatientResponse[];
    }

    if (Array.isArray(raw['results'])) {
      return raw['results'] as PatientResponse[];
    }

    if (Array.isArray(raw['records'])) {
      return raw['records'] as PatientResponse[];
    }

    const arrayValues = Object.values(raw).filter(Array.isArray) as unknown[];
    if (arrayValues.length > 0) {
      for (const item of arrayValues) {
        const arr = item as unknown[];
        if (arr.length > 0 && typeof arr[0] === 'object') {
          return arr as PatientResponse[];
        }
      }
    }

    for (const value of Object.values(raw)) {
      if (value && typeof value === 'object') {
        const nested = this.extractPatients(value);
        if (nested.length > 0) {
          return nested;
        }
      }
    }

    return [];
  }
}
