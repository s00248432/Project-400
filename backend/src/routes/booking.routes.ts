import { Router } from 'express';
import {
  createBooking,
  getBookingRequests
} from '../controllers/booking.controller.js';

const router = Router();

// Passenger submits a booking request
router.post('/', createBooking);

// Driver views booking requests for a journey
router.get('/:journeyId', getBookingRequests);

export default router;