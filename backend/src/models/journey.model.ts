
import { ObjectId } from 'mongodb';

export interface Journey {
  _id?: ObjectId;
  driverName: string;
  startLocation: string;
  destination: string;
  departureDate: string;
  departureTime: string;
  availableSeats: number;
  createdAt: Date;
}
