import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { JourneyService } from './services/journey.service';
import { Journey } from '../models/journey.model';
import { finalize } from 'rxjs';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  journey: Journey = {
    driverName: '',
    startLocation: '',
    destination: '',
    departureDate: '',
    departureTime: '',
    availableSeats: 1
  };

  message = '';
  isSubmitting = false;
  today = new Date().toISOString().split('T')[0];

  constructor(
    private journeyService: JourneyService,
    private cdr: ChangeDetectorRef
  ) { }

  onSubmit(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.message = 'Please complete all required fields correctly.';
      return;
    }

    this.message = '';
    this.isSubmitting = true;

    this.journeyService.createJourney(this.journey)
      .pipe(
        finalize(() => {
          this.isSubmitting = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: () => {
          this.message = 'Journey created successfully!';

          form.resetForm({
            driverName: '',
            startLocation: '',
            destination: '',
            departureDate: '',
            departureTime: '',
            availableSeats: 1
          });

          this.cdr.markForCheck();
        },

        error: (error) => {
          this.message =
            error.error?.message || 'Failed to create journey.';

          this.cdr.markForCheck();
        }
      });
  }
}