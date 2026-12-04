import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Journey } from '../../models/journey.model';

@Injectable({
  providedIn: 'root'
})
export class JourneyService {

  private apiUrl = 'http://localhost:3000/api/journeys';

  constructor(private http: HttpClient) {}

  // Create and save a journey
  createJourney(journey: Journey): Observable<any> {
    return this.http.post(this.apiUrl, journey);
  }

  // Retrieve all journeys
  getJourneys(): Observable<any> {
    return this.http.get(this.apiUrl);
  }
}