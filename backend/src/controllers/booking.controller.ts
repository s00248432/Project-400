
import { Request, Response } from 'express';
import { ObjectId } from 'mongodb';
import { getDatabase, getMongoClient } from '../config/db.js';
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



export const acceptBooking = async (req: Request, res: Response) => {
    const session = getMongoClient().startSession();

    try {
        const bookingIdParam = req.params.bookingId;
        const bookingId = Array.isArray(bookingIdParam)
            ? bookingIdParam[0]
            : bookingIdParam;

        // Validate booking ID
        if (!ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        const database = getDatabase();
        const bookingsCollection = database.collection<Booking>('bookings');

        await session.startTransaction();

        // Find the booking
        const booking = await bookingsCollection.findOne(
            { _id: new ObjectId(bookingId) },
            { session }
        );

        if (!booking) {
            await session.abortTransaction();

            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Only pending bookings can be accepted
        if (booking.status !== 'pending') {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: 'Only pending bookings can be accepted'
            });
        }

        // Reserve seats
        const journeyUpdate = await database
            .collection('journeys')
            .updateOne(
                {
                    _id: booking.journeyId,
                    availableSeats: { $gte: booking.seatsRequested }
                },
                {
                    $inc: { availableSeats: -booking.seatsRequested }
                },
                { session }
            );

        if (journeyUpdate.modifiedCount === 0) {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: 'Not enough available seats'
            });
        }

        // Update booking status
        const bookingUpdate = await bookingsCollection.updateOne(
            {
                _id: booking._id,
                status: 'pending'
            },
            {
                $set: {
                    status: 'accepted',
                    updatedAt: new Date()
                }
            },
            { session }
        );

        // Check whether the booking was successfully updated
        if (bookingUpdate.modifiedCount === 0) {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: 'Booking is no longer pending'
            });
        }

        // Commit both changes together
        await session.commitTransaction();

        return res.status(200).json({
            success: true,
            message: 'Booking accepted successfully',
            bookingId,
            status: 'accepted'
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        console.error('Error accepting booking:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to accept booking'
        });

    } finally {
        await session.endSession();
    }
};



export const rejectBooking = async (req: Request, res: Response) => {
    try {
        const bookingIdParam = req.params.bookingId;
        const bookingId = Array.isArray(bookingIdParam)
            ? bookingIdParam[0]
            : bookingIdParam;

        // Validate booking ID
        if (!ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        const database = getDatabase();
        const bookingsCollection = database.collection<Booking>('bookings');

        // Find and reject a pending booking
        const result = await bookingsCollection.updateOne(
            {
                _id: new ObjectId(bookingId),
                status: 'pending'
            },
            {
                $set: {
                    status: 'rejected',
                    updatedAt: new Date()
                }
            }
        );

        if (result.matchedCount === 0) {
            const booking = await bookingsCollection.findOne({
                _id: new ObjectId(bookingId)
            });

            if (!booking) {
                return res.status(404).json({
                    success: false,
                    message: 'Booking not found'
                });
            }

            return res.status(400).json({
                success: false,
                message: 'Only pending bookings can be rejected'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Booking rejected successfully',
            bookingId,
            status: 'rejected'
        });

    } catch (error) {
        console.error('Error rejecting booking:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to reject booking'
        });
    }
};



export const cancelBooking = async (req: Request, res: Response) => {
    const session = getMongoClient().startSession();

    try {
        const bookingIdParam = req.params.bookingId;
        const bookingId = Array.isArray(bookingIdParam)
            ? bookingIdParam[0]
            : bookingIdParam;

        // Validate booking ID
        if (!ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid booking ID'
            });
        }

        const database = getDatabase();
        const bookingsCollection = database.collection<Booking>('bookings');

        await session.startTransaction();

        // Find the booking
        const booking = await bookingsCollection.findOne(
            { _id: new ObjectId(bookingId) },
            { session }
        );

        if (!booking) {
            await session.abortTransaction();

            return res.status(404).json({
                success: false,
                message: 'Booking not found'
            });
        }

        // Only accepted bookings can be cancelled
        if (booking.status !== 'accepted') {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: 'Only accepted bookings can be cancelled'
            });
        }

        // Change booking status
        const bookingUpdate = await bookingsCollection.updateOne(
            {
                _id: booking._id,
                status: 'accepted'
            },
            {
                $set: {
                    status: 'cancelled',
                    updatedAt: new Date()
                }
            },
            { session }
        );

        if (bookingUpdate.modifiedCount === 0) {
            await session.abortTransaction();

            return res.status(400).json({
                success: false,
                message: 'Booking could not be cancelled'
            });
        }

        // Restore the available seats
        const journeyUpdate = await database
            .collection('journeys')
            .updateOne(
                { _id: booking.journeyId },
                {
                    $inc: {
                        availableSeats: booking.seatsRequested
                    }
                },
                { session }
            );

        if (journeyUpdate.matchedCount === 0) {
            await session.abortTransaction();

            return res.status(404).json({
                success: false,
                message: 'Journey not found'
            });
        }

        // Save both changes together
        await session.commitTransaction();

        return res.status(200).json({
            success: true,
            message: 'Booking cancelled successfully',
            bookingId,
            status: 'cancelled'
        });

    } catch (error) {
        if (session.inTransaction()) {
            await session.abortTransaction();
        }

        console.error('Error cancelling booking:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to cancel booking'
        });

    } finally {
        await session.endSession();
    }
};


export const getAllBookings = async (req: Request, res: Response) => {
    try {
        const database = getDatabase();

        const bookings = await database
            .collection<Booking>('bookings')
            .find({})
            .sort({ createdAt: -1 })
            .toArray();

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Error fetching all bookings:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch bookings'
        });
    }
};