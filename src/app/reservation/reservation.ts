
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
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
  isLoadingOptions = false;
  isLoadingRecord = false;
  isSaving = false;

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
    this.isLoadingOptions = true;
    this.message = '';

    this.service.getMeta()
      .pipe(finalize(() => {
        this.isLoadingOptions = false;
      }))
      .subscribe({
        next: (data) => {
          this.rooms = data.rooms ?? [];
          this.slots = data.slots ?? [];
          this.reasons = data.reasons ?? [];

          if (this.reservationId) {
            this.loadReservation(this.reservationId);
          }
        },
        error: (error) => {
          this.message = error.error?.error ??
            'Could not load rooms and time slots. Make sure the API server is running.';
        }
      });
  }

  private loadReservation(id: string): void {
    this.isLoadingRecord = true;

    this.service.getReservation(id)
      .pipe(finalize(() => {
        this.isLoadingRecord = false;
      }))
      .subscribe({
        next: (record: ReservationRecord) => {
          this.newReservation = {
            reserveeName: record.reserveeName,
            room: record.room,
            date: this.toDateInput(record.date),
            slot: record.slot,
            reason: record.reason,
            attendees: record.attendees
          };
        },
        error: (error) => {
          this.message = error.error?.error ??
            'Could not load this reservation.';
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
    if (this.isSaving || this.isLoadingOptions || this.isLoadingRecord) {
      return;
    }

    this.message = '';
    this.isSaving = true;

    const request = this.isEditMode && this.reservationId
      ? this.service.updateReservation(this.reservationId, this.newReservation)
      : this.service.createReservation(this.newReservation);

    request
      .pipe(finalize(() => {
        this.isSaving = false;
      }))
      .subscribe({
        next: () => {
          this.message = this.isEditMode
            ? 'Reservation updated successfully.'
            : 'Reservation saved successfully.';

          this.router.navigate(['/']);
        },
        error: (error) => {
          this.message = error.error?.error ??
            'Could not save the reservation.';
        }
      });
  }
}
