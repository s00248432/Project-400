
import { Component, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { JourneyService } from '../../services/journey.service';
import { Journey } from '../../models/journey.model';

@Component({
  selector: 'app-find-journey',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './find-journey.html',
  styleUrl: './find-journey.css'
})
export class FindJourney {

  search = {
    startLocation: '',
    destination: '',
    departureDate: ''
  };

  journeys: Journey[] = [];
  message = '';
  isSearching = false;
  hasSearched = false;

  today = new Date().toISOString().split('T')[0];

  constructor(
    private journeyService: JourneyService,
    private cdr: ChangeDetectorRef
  ) {}

  onSearch(): void {
    if (
      !this.search.startLocation.trim() ||
      !this.search.destination.trim()
    ) {
      this.message = 'Please enter both your starting location and destination.';
      return;
    }

    this.message = '';
    this.isSearching = true;
    this.hasSearched = true;
    this.journeys = [];

    this.journeyService.searchJourneys(
      this.search.startLocation.trim(),
      this.search.destination.trim(),
      this.search.departureDate || undefined
    ).subscribe({
      next: (response) => {
        this.journeys = response.journeys;
        this.isSearching = false;

        if (this.journeys.length === 0) {
          this.message = 'No journeys found. Try different locations or dates.';
        }

        this.cdr.markForCheck();
      },
      error: () => {
        this.message = 'Unable to search for journeys. Please try again.';
        this.isSearching = false;
        this.cdr.markForCheck();
      }
    });
  }

  clearSearch(): void {
    this.search = {
      startLocation: '',
      destination: '',
      departureDate: ''
    };

    this.journeys = [];
    this.message = '';
    this.hasSearched = false;
  }
}
