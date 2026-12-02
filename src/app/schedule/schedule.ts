
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ReservationService } from '../reservation-service';
import { ScheduleRoom } from '../reservation-types';

@Component({
  selector: 'app-schedule',
  imports: [FormsModule, RouterLink],
  templateUrl: './schedule.html',
  styleUrl: './schedule.css'
})
export class Schedule implements OnInit {
  selectedDate = this.getToday();
  rooms: ScheduleRoom[] = [];
  isLoading = false;
  message = '';

  constructor(
    private readonly service: ReservationService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  private getToday(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadSchedule(): void {
    if (!this.selectedDate || this.isLoading) return;

    this.isLoading = true;
    this.message = '';
    this.rooms = [];
    this.cdr.markForCheck();

    this.service.getSchedule(this.selectedDate)
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (data) => {
          this.rooms = data;
          this.cdr.markForCheck();
        },
        error: (error) => {
          this.message =
            error.error?.error ?? 'Unable to load the room schedule.';
          this.cdr.markForCheck();
        }
      });
  }

  setToday(): void {
    this.selectedDate = this.getToday();
    this.loadSchedule();
  }
}
