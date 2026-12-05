
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { getDatabase } from '../config/db.js';
import { Booking } from '../models/booking.model.js';

export const createBooking = async (req: Request, res: Response) => {
    try {
        const {
            journeyId,
            passengerId,
            passengerName,
            seatsRequested
        } = req.body;

        // Validate required fields
        if (
            !journeyId ||
            !passengerName ||
            seatsRequested === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Journey ID, passenger name and seats requested are required'
            });
        }

        // Validate journey ID
        if (!ObjectId.isValid(journeyId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid journey ID'
            });
        }

        // Validate requested seats
        if (
            !Number.isInteger(seatsRequested) ||
            seatsRequested < 1
        ) {
            return res.status(400).json({
                success: false,
                message: 'Seats requested must be a positive whole number'
            });
        }

        const database = getDatabase();

        // Find the journey
        const journey = await database
            .collection('journeys')
            .findOne({ _id: new ObjectId(journeyId) });

        if (!journey) {
            return res.status(404).json({
                success: false,
                message: 'Journey not found'
            });
        }

        // Check available seats
        if (seatsRequested > journey.availableSeats) {
            return res.status(400).json({
                success: false,
                message: 'Not enough available seats'
            });
        }

        // Create booking
        const newBooking: Booking = {
            journeyId: new ObjectId(journeyId),
            passengerId: passengerId || 'passenger-demo-001',
            passengerName: passengerName.trim(),
            seatsRequested,
            status: 'pending',
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await database
            .collection<Booking>('bookings')
            .insertOne(newBooking);

        return res.status(201).json({
            success: true,
            message: 'Booking request submitted successfully',
            bookingId: result.insertedId,
            booking: newBooking
        });

    } catch (error) {
        console.error('Error creating booking:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to create booking request'
        });
    }
};

export const getBookingRequests = async (req: Request, res: Response) => {
    try {
        const journeyIdParam = req.params.journeyId;
        const journeyId = Array.isArray(journeyIdParam)
            ? journeyIdParam[0]
            : journeyIdParam;

        // Validate journey ID
        if (!ObjectId.isValid(journeyId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid journey ID'
            });
        }

        const database = getDatabase();

        // Check that the journey exists
        const journey = await database
            .collection('journeys')
            .findOne({ _id: new ObjectId(journeyId) });

        if (!journey) {
            return res.status(404).json({
                success: false,
                message: 'Journey not found'
            });
        }

        // Get all booking requests for this journey
        const bookings = await database
            .collection<Booking>('bookings')
            .find({ journeyId: new ObjectId(journeyId) })
            .sort({ createdAt: -1 })
            .toArray();

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Error fetching booking requests:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch booking requests'
        });
    }
};
