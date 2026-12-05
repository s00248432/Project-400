import { Request, Response } from 'express';
import { getDatabase } from '../config/db.js';
import { Journey } from '../models/journey.model.js';

export const createJourney = async (req: Request, res: Response) => {
  try {
    const {
      driverId,
      driverName,
      startLocation,
      destination,
      departureDate,
      departureTime,
      availableSeats
    } = req.body;

    // Validate required fields
    if (
      !driverName ||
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
      driverId: driverId || 'driver-demo-001',
      driverName: driverName.trim(),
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

export const getJourneys = async (req: Request, res: Response) => {
  try {
    const database = getDatabase();

    const { startLocation, destination, departureDate } = req.query;

    const filter: any = {};

    // Search by starting location (case-insensitive)
    if (typeof startLocation === 'string' && startLocation.trim()) {
      filter.startLocation = {
        $regex: escapeRegex(startLocation.trim()),
        $options: 'i'
      };
    }

    // Search by destination (case-insensitive)
    if (typeof destination === 'string' && destination.trim()) {
      filter.destination = {
        $regex: escapeRegex(destination.trim()),
        $options: 'i'
      };
    }

    // Search by departure date
    if (typeof departureDate === 'string' && departureDate.trim()) {
      filter.departureDate = departureDate.trim();
    }

    const journeys = await database
      .collection<Journey>('journeys')
      .find(filter)
      .sort({ departureDate: 1, departureTime: 1 })
      .toArray();

    return res.status(200).json({
      success: true,
      count: journeys.length,
      journeys
    });

  } catch (error) {
    console.error('Error fetching journeys:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch journeys'
    });
  }
};

// Escape special regex characters entered by users
function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}