
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
    private readonly router: Router,
    private readonly cdr: ChangeDetectorRef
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
        this.cdr.detectChanges();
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
          this.cdr.detectChanges();
        }
      });
  }

  private loadReservation(id: string): void {
    this.isLoadingRecord = true;

    this.service.getReservation(id)
      .pipe(finalize(() => {
        this.isLoadingRecord = false;
        this.cdr.detectChanges();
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

    this.service.getReservations(this.newReservation.date)
      .pipe(finalize(() => {
        this.isSaving = false;
        this.cdr.detectChanges();
      }))
      .subscribe({
        next: (reservations: ReservationRecord[]) => {
          const duplicate = reservations.some(record =>
            record.room === this.newReservation.room &&
            record.slot === this.newReservation.slot &&
            (!this.isEditMode || record._id !== this.reservationId)
          );

          if (duplicate) {
            this.message = 'This room is already reserved for the selected date and time slot. Please choose another schedule.';
            this.cdr.detectChanges();
            return;
          }

          const request = this.isEditMode && this.reservationId
            ? this.service.updateReservation(this.reservationId, this.newReservation)
            : this.service.createReservation(this.newReservation);

          request.subscribe({
            next: () => {
              this.router.navigate(['/']);
            },
            error: (error) => {
              this.message = error.error?.error ??
                'Could not save the reservation.';
              this.cdr.detectChanges();
            }
          });
        },
        error: (error) => {
          this.message = error.error?.error ??
            'Could not check reservation availability. Please try again.';
          this.cdr.detectChanges();
        }
      });
  }
}
