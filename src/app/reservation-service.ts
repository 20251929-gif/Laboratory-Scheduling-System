import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Meta, ReservationInput, ReservationRecord, ScheduleRoom } from './reservation-types';

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:3000/api';

  getMeta() {
    return this.http.get<Meta>(`${this.baseUrl}/meta`);
  }

  getReservations(date?: string) {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    return this.http.get<ReservationRecord[]>(`${this.baseUrl}/reservations`, { params });
  }

  getReservation(id: string) {
    return this.http.get<ReservationRecord>(`${this.baseUrl}/reservations/${id}`);
  }

  createReservation(data: ReservationInput) {
    return this.http.post<ReservationRecord>(`${this.baseUrl}/reservations`, data);
  }

  updateReservation(id: string, data: ReservationInput) {
    return this.http.put<ReservationRecord>(`${this.baseUrl}/reservations/${id}`, data);
  }

  deleteReservation(id: string) {
    return this.http.delete<void>(`${this.baseUrl}/reservations/${id}`);
  }

  getSchedule(date: string) {
    const params = new HttpParams().set('date', date);
    return this.http.get<ScheduleRoom[]>(`${this.baseUrl}/schedule`, { params });
  }
}
