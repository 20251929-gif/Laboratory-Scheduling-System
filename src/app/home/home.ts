import { Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservationService } from '../reservation-service';
import { ReservationRecord } from '../reservation-types';

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  reservations: ReservationRecord[] = [];
  isLoading = false;
  message = '';

  constructor(private readonly service: ReservationService) {}

  ngOnInit(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    this.isLoading = true;
    this.message = '';
    this.service.getReservations().subscribe({
      next: (records) => {
        this.reservations = records;
        this.isLoading = false;
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Unable to load reservations. Check that the backend and database are running.';
        this.isLoading = false;
      }
    });
  }

  deleteReservation(id: string): void {
    if (!confirm('Are you sure you want to delete this reservation?')) return;
    this.service.deleteReservation(id).subscribe({
      next: () => {
        this.message = 'Reservation deleted successfully.';
        this.loadReservations();
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Failed to delete reservation.';
      }
    });
  }
}
