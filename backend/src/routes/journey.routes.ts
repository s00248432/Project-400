
import { Router } from 'express';
import { createJourney, getJourneys } from '../controllers/journey.controller.js';

const router = Router();

// POST /api/journeys
router.post('/', createJourney);
// Get all journeys
router.get('/', getJourneys);

export default router;
