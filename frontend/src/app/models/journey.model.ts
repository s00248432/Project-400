export interface Journey {
  _id?: string;
  driverName: string;
  startLocation: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  availableSeats: number;
  createdAt?: Date;
}