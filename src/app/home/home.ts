
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ReservationService } from '../reservation-service';
import { ReservationRecord, ScheduleRoom } from '../reservation-types';

@Component({
  selector: 'app-home',
  imports: [DatePipe, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home implements OnInit {
  reservations: ReservationRecord[] = [];
  rooms: ScheduleRoom[] = [];

  isLoadingReservations = false;
  isLoadingSchedule = false;

  reservationMessage = '';
  scheduleMessage = '';

  today = this.getToday();

  constructor(
    private readonly service: ReservationService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.refreshHome();
  }

  private getToday(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  refreshHome(): void {
    this.loadReservations();
    this.loadSchedule();
  }

  loadReservations(): void {
    this.isLoadingReservations = true;
    this.reservationMessage = '';
    this.cdr.markForCheck();

    this.service.getReservations()
      .pipe(
        finalize(() => {
          this.isLoadingReservations = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (records) => {
          this.reservations = records;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.reservationMessage =
            error.error?.error ?? 'Unable to load reservations.';
          this.cdr.markForCheck();
        }
      });
  }

  loadSchedule(): void {
    this.isLoadingSchedule = true;
    this.scheduleMessage = '';
    this.cdr.markForCheck();

    this.service.getSchedule(this.today)
      .pipe(
        finalize(() => {
          this.isLoadingSchedule = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (data) => {
          this.rooms = data;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.scheduleMessage =
            error.error?.error ?? 'Unable to load today’s schedule.';
          this.cdr.markForCheck();
        }
      });
  }

  deleteReservation(id: string): void {
    if (!confirm('Are you sure you want to delete this reservation?')) {
      return;
    }

    this.service.deleteReservation(id).subscribe({
      next: () => {
        this.reservationMessage = 'Reservation deleted successfully.';
        this.refreshHome();
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.reservationMessage =
          error.error?.error ?? 'Failed to delete reservation.';
        this.cdr.markForCheck();
      }
    });
  }
}
