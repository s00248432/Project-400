
import { ObjectId } from 'mongodb';

export type BookingStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'cancelled';

export interface Booking {
  _id?: ObjectId;

  journeyId: ObjectId;

  passengerId: string;
  passengerName: string;

  seatsRequested: number;

  status: BookingStatus;

  createdAt: Date;
  updatedAt: Date;
}
