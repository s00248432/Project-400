
import { ObjectId } from 'mongodb';

export interface Journey {
  _id?: ObjectId;

  // Driver information
  driverId?: string;
  driverName: string;

  // Journey details
  startLocation: string;
  destination: string;
  departureDate: string;
  departureTime: string;

  // Available passenger seats
  availableSeats: number;

  // Creation timestamp
  createdAt: Date;
}
