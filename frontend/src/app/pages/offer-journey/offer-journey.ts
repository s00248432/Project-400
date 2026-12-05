
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JourneyService } from '../../services/journey.service';
import { Journey } from '../../models/journey.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-offer-journey',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './offer-journey.html',
  styleUrl: './offer-journey.css'
})
export class OfferJourney {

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
  ) {}

  onSubmit(form: NgForm): void {

    if (form.invalid) {
      form.control.markAllAsTouched();
      this.message = 'Please complete all required fields correctly.';
      return;
    }

    // Additional validation
    if (
      !Number.isInteger(this.journey.availableSeats) ||
      this.journey.availableSeats < 1 ||
      this.journey.availableSeats > 7
    ) {
      this.message = 'Available seats must be a whole number between 1 and 7.';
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
