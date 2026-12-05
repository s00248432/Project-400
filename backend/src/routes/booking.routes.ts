
import { Router } from 'express';
import { createBooking } from '../controllers/booking.controller.js';

const router = Router();

// Passenger submits a booking request
router.post('/', createBooking);

export default router;
