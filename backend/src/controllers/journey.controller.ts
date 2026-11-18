
import { Request, Response } from 'express';
import { getDatabase } from '../config/db.js';
import { Journey } from '../models/journey.model.js';

export const createJourney = async (req: Request, res: Response) => {
  try {
    const {
      startLocation,
      destination,
      departureDate,
      departureTime,
      availableSeats
    } = req.body;

    // Validate required fields
    if (
      !startLocation ||
      !destination ||
      !departureDate ||
      !departureTime ||
      availableSeats === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: 'All journey fields are required'
      });
    }

    // Validate available seats
    if (!Number.isInteger(availableSeats) || availableSeats < 1) {
      return res.status(400).json({
        success: false,
        message: 'Available seats must be a positive whole number'
      });
    }

    const newJourney: Journey = {
      startLocation: startLocation.trim(),
      destination: destination.trim(),
      departureDate,
      departureTime,
      availableSeats,
      createdAt: new Date()
    };

    // Save journey to MongoDB
    const database = getDatabase();

    const result = await database
      .collection<Journey>('journeys')
      .insertOne(newJourney);

    return res.status(201).json({
      success: true,
      message: 'Journey created successfully',
      journeyId: result.insertedId,
      journey: newJourney
    });

  } catch (error) {
    console.error('Error creating journey:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to create journey'
    });
  }
};
