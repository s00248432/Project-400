import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Journey } from '../models/journey.model';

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

  searchJourneys(
  startLocation: string,
  destination: string,
  departureDate?: string
): Observable<{
  success: boolean;
  count: number;
  journeys: Journey[];
}> {

  let params = new HttpParams()
    .set('startLocation', startLocation)
    .set('destination', destination);

  if (departureDate) {
    params = params.set('departureDate', departureDate);
  }

  return this.http.get<{
    success: boolean;
    count: number;
    journeys: Journey[];
  }>(this.apiUrl, { params });
}
}