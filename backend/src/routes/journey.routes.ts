
import { Router } from 'express';
import { createJourney } from '../controllers/journey.controller.js';

const router = Router();

// POST /api/journeys
router.post('/', createJourney);

export default router;
