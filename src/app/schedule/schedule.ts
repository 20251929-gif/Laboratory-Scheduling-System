import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ReservationService } from '../reservation-service';
import { ScheduleRoom } from '../reservation-types';

@Component({
  selector: 'app-schedule',
  imports: [FormsModule, DatePipe, RouterLink],
  templateUrl: './schedule.html',
  styleUrl: './schedule.css'
})
export class Schedule implements OnInit {
  selectedDate = this.today();
  rooms: ScheduleRoom[] = [];
  isLoading = false;
  message = '';

  constructor(private readonly service: ReservationService) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  private today(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  loadSchedule(): void {
    if (!this.selectedDate) return;
    this.isLoading = true;
    this.message = '';
    this.service.getSchedule(this.selectedDate).subscribe({
      next: (data) => {
        this.rooms = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.message = error.error?.error ?? 'Could not load the schedule.';
        this.isLoading = false;
      }
    });
  }
}
