import { Router } from 'express';
import {
  createBooking,
  getBookingRequests,
  acceptBooking,
  rejectBooking,
  cancelBooking,
  getAllBookings
} from '../controllers/booking.controller.js';

const router = Router();

// Passenger submits a booking request
router.post('/', createBooking);


//all bookings 
router.get('/', getAllBookings);


// Driver views booking requests
router.get('/:journeyId', getBookingRequests);

// Driver accepts a booking
router.patch('/:bookingId/accept', acceptBooking);

// Driver rejects a booking
router.patch('/:bookingId/reject', rejectBooking);

// Passenger cancels an accepted booking
router.patch('/:bookingId/cancel', cancelBooking);

export default router;