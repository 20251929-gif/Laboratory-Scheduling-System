import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ReservationService } from '../reservation-service';
import { Meta, ReservationInput, ReservationRecord } from '../reservation-types';

@Component({
  selector: 'app-reservation',
  imports: [FormsModule, RouterLink],
  templateUrl: './reservation.html',
  styleUrl: './reservation.css'
})
export class Reservation implements OnInit {
  rooms: string[] = [];
  slots: Meta['slots'] = [];
  reasons: string[] = [];
  message = '';
  isLoading = false;
  isEditMode = false;
  reservationId: string | null = null;

  newReservation: ReservationInput = this.emptyForm();

  constructor(
    private readonly service: ReservationService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.reservationId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.reservationId;
    this.loadOptions();
  }

  private emptyForm(): ReservationInput {
    return {
      reserveeName: '',
      room: '',
      date: '',
      slot: '',
      reason: '',
      attendees: 1
    };
  }

  loadOptions(): void {
    this.isLoading = true;
    this.service.getMeta().subscribe({
      next: (data) => {
        this.rooms = data.rooms ?? [];
        this.slots = data.slots ?? [];
        this.reasons = data.reasons ?? [];
        if (this.reservationId) this.loadReservation(this.reservationId);
        else this.isLoading = false;
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Could not load rooms and time slots. Make sure the API server is running.';
        this.isLoading = false;
      }
    });
  }

  private loadReservation(id: string): void {
    this.service.getReservation(id).subscribe({
      next: (record: ReservationRecord) => {
        this.newReservation = {
          reserveeName: record.reserveeName,
          room: record.room,
          date: this.toDateInput(record.date),
          slot: record.slot,
          reason: record.reason,
          attendees: record.attendees
        };
        this.isLoading = false;
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Could not load this reservation.';
        this.isLoading = false;
      }
    });
  }

  private toDateInput(value: string): string {
    const date = new Date(value);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  submitReservation(): void {
    this.message = '';
    this.isLoading = true;
    const request = this.isEditMode && this.reservationId
      ? this.service.updateReservation(this.reservationId, this.newReservation)
      : this.service.createReservation(this.newReservation);

    request.subscribe({
      next: () => {
        this.message = this.isEditMode ? 'Reservation updated successfully.' : 'Reservation saved successfully.';
        this.isLoading = false;
        this.router.navigate(['/']);
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Could not save the reservation.';
        this.isLoading = false;
      }
    });
  }
}
