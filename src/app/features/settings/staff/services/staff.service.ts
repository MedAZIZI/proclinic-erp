import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Staff, StaffPayload } from '../models/staff.model';
import { environment } from '../../../../../environments/environment';

type StaffResponse = Staff[] | {
  content?: Staff[];
  data?: Staff[];
  items?: Staff[];
  staff?: Staff[];
};

@Injectable({
  providedIn: 'root'
})
export class StaffService {
  private readonly apiUrl = `${environment.apiUrl}/staff`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Staff[]> {
    return this.http.get<StaffResponse>(this.apiUrl).pipe(
      map(response => this.extractStaff(response))
    );
  }

  getById(id: number): Observable<Staff> {
    return this.http.get<Staff>(`${this.apiUrl}/${id}`);
  }

  create(payload: StaffPayload): Observable<Staff> {
    return this.http.post<Staff>(this.apiUrl, payload);
  }

  update(id: number, payload: StaffPayload): Observable<Staff> {
    return this.http.put<Staff>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  private extractStaff(response: StaffResponse): Staff[] {
    if (Array.isArray(response)) return response;

    return response.content
      ?? response.data
      ?? response.items
      ?? response.staff
      ?? [];
  }
}
