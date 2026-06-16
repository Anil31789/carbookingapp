"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_js_1 = require("../db.js");
const auth_routes_js_1 = require("./auth.routes.js");
const router = (0, express_1.Router)();
// 1. GET /api/bookings/user/:passengerId
router.get('/user/:passengerId', auth_routes_js_1.authenticateToken, async (req, res) => {
    const { passengerId } = req.params;
    try {
        let list = [];
        if (db_js_1.isFallback) {
            list = db_js_1.memoryDb.bookings
                .filter(b => b.passenger_id === passengerId)
                .map(b => hydrateBookingInMemory(b));
        }
        else {
            const q = `
        SELECT b.*, 
               r.start_location, r.destination, r.departure_date, r.departure_time, r.arrival_time, r.price_per_seat,
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, u.phone AS driver_phone,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM bookings b
        JOIN rides r ON b.ride_id = r.id
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
        WHERE b.passenger_id = $1
        ORDER BY b.booking_date DESC
      `;
            const result = await (0, db_js_1.dbQuery)(q, [passengerId]);
            list = result.rows.map(row => formatBookingRow(row));
        }
        return res.json(list);
    }
    catch (err) {
        console.error('Fetch Bookings Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 2. POST /api/bookings (Book a Ride)
router.post('/', auth_routes_js_1.authenticateToken, async (req, res) => {
    const decoded = req.user;
    const { rideId, seatsBooked, paymentMethod } = req.body;
    if (!rideId || !seatsBooked) {
        return res.status(400).json({ error: 'Ride ID and seats booked count are required' });
    }
    const bookingId = `bk_${Date.now()}`;
    const todayStr = new Date().toISOString().split('T')[0];
    try {
        if (db_js_1.isFallback) {
            const ride = db_js_1.memoryDb.rides.find(r => r.id === rideId);
            if (!ride)
                return res.status(404).json({ error: 'Ride not found' });
            if (ride.available_seats < seatsBooked) {
                return res.status(400).json({ error: 'Not enough seats available' });
            }
            const passenger = db_js_1.memoryDb.users.find(u => u.id === decoded.userId);
            if (!passenger)
                return res.status(404).json({ error: 'Passenger profile not found' });
            // Calculate price
            const price = ride.price_per_seat * seatsBooked;
            // Update seats
            ride.available_seats = Math.max(0, ride.available_seats - seatsBooked);
            const newBooking = {
                id: bookingId,
                ride_id: rideId,
                passenger_id: decoded.userId,
                seats_booked: seatsBooked,
                total_price: price,
                status: 'upcoming',
                booking_date: todayStr,
                payment_method: paymentMethod || 'UPI',
                payment_status: 'Paid'
            };
            db_js_1.memoryDb.bookings.unshift(newBooking);
            return res.json(hydrateBookingInMemory(newBooking));
        }
        else {
            // Postgres transactional execution to prevent race conditions on seats
            const client = await db_js_1.memoryDb; // just safety, let's connect
            const pgClient = await (db_js_1.isFallback ? null : db_js_2.pool?.connect());
            if (!pgClient)
                throw new Error('Database pool not available');
            try {
                await pgClient.query('BEGIN');
                // Load ride with lock
                const rRes = await pgClient.query('SELECT * FROM rides WHERE id = $1 FOR UPDATE', [rideId]);
                if (rRes.rows.length === 0) {
                    await pgClient.query('ROLLBACK');
                    return res.status(404).json({ error: 'Ride not found' });
                }
                const ride = rRes.rows[0];
                if (ride.available_seats < seatsBooked) {
                    await pgClient.query('ROLLBACK');
                    return res.status(400).json({ error: 'Not enough seats available' });
                }
                // Calculate price
                const price = ride.price_per_seat * seatsBooked;
                // Update seats
                await pgClient.query('UPDATE rides SET available_seats = available_seats - $1 WHERE id = $2', [seatsBooked, rideId]);
                // Insert Booking
                await pgClient.query(`INSERT INTO bookings (id, ride_id, passenger_id, seats_booked, total_price, status, booking_date, payment_method, payment_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`, [bookingId, rideId, decoded.userId, seatsBooked, price, 'upcoming', todayStr, paymentMethod || 'UPI', 'Paid']);
                await pgClient.query('COMMIT');
                // Fetch fully hydrated booking object
                const fullB = await pgClient.query(`SELECT b.*, 
                 r.start_location, r.destination, r.departure_date, r.departure_time, r.arrival_time, r.price_per_seat,
                 u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, u.phone AS driver_phone,
                 v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
          FROM bookings b
          JOIN rides r ON b.ride_id = r.id
          JOIN users u ON r.driver_id = u.id
          LEFT JOIN vehicles v ON r.vehicle_id = v.id
          WHERE b.id = $1`, [bookingId]);
                return res.json(formatBookingRow(fullB.rows[0]));
            }
            catch (txnErr) {
                await pgClient.query('ROLLBACK');
                throw txnErr;
            }
            finally {
                pgClient.release();
            }
        }
    }
    catch (err) {
        console.error('Create Booking Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 3. POST /api/bookings/:id/cancel
router.post('/:id/cancel', auth_routes_js_1.authenticateToken, async (req, res) => {
    const { id } = req.params;
    try {
        if (db_js_1.isFallback) {
            const booking = db_js_1.memoryDb.bookings.find(b => b.id === id);
            if (!booking)
                return res.status(404).json({ error: 'Booking not found' });
            if (booking.status === 'cancelled') {
                return res.status(400).json({ error: 'Booking is already cancelled' });
            }
            booking.status = 'cancelled';
            booking.payment_status = 'Refunded';
            // Restore seats
            const ride = db_js_1.memoryDb.rides.find(r => r.id === booking.ride_id);
            if (ride) {
                ride.available_seats = Math.min(ride.total_seats, ride.available_seats + booking.seats_booked);
            }
            return res.json(true);
        }
        else {
            const pgClient = await db_js_2.pool?.connect();
            if (!pgClient)
                throw new Error('Database pool not available');
            try {
                await pgClient.query('BEGIN');
                const bRes = await pgClient.query('SELECT * FROM bookings WHERE id = $1 FOR UPDATE', [id]);
                if (bRes.rows.length === 0) {
                    await pgClient.query('ROLLBACK');
                    return res.status(404).json({ error: 'Booking not found' });
                }
                const booking = bRes.rows[0];
                if (booking.status === 'cancelled') {
                    await pgClient.query('ROLLBACK');
                    return res.status(400).json({ error: 'Booking is already cancelled' });
                }
                // Update booking status
                await pgClient.query("UPDATE bookings SET status = 'cancelled', payment_status = 'Refunded' WHERE id = $1", [id]);
                // Restore seats
                await pgClient.query("UPDATE rides SET available_seats = LEAST(total_seats, available_seats + $1) WHERE id = $2", [booking.seats_booked, booking.ride_id]);
                await pgClient.query('COMMIT');
                return res.json(true);
            }
            catch (txnErr) {
                await pgClient.query('ROLLBACK');
                throw txnErr;
            }
            finally {
                pgClient.release();
            }
        }
    }
    catch (err) {
        console.error('Cancel Booking Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// Helper formatting row mappings
function formatBookingRow(row) {
    return {
        id: row.id,
        rideId: row.ride_id,
        passengerId: row.passenger_id,
        seatsBooked: row.seats_booked,
        totalPrice: row.total_price,
        status: row.status,
        bookingDate: row.booking_date,
        paymentMethod: row.payment_method,
        paymentStatus: row.payment_status,
        ride: {
            id: row.ride_id,
            startLocation: row.start_location,
            destination: row.destination,
            departureDate: row.departure_date,
            departureTime: row.departure_time,
            arrivalTime: row.arrival_time,
            pricePerSeat: row.price_per_seat,
            driverName: row.driver_name,
            driverPhoto: row.driver_photo,
            driverRating: Number(row.driver_rating),
            driverPhone: row.driver_phone,
            vehicle: {
                model: row.vehicle_model,
                numberPlate: row.vehicle_plate,
                type: row.vehicle_type,
                color: row.vehicle_color
            }
        }
    };
}
function hydrateBookingInMemory(b) {
    const ride = db_js_1.memoryDb.rides.find(r => r.id === b.ride_id);
    let hydratedRide = undefined;
    if (ride) {
        const driver = db_js_1.memoryDb.users.find(u => u.id === ride.driver_id);
        const vehicle = db_js_1.memoryDb.vehicles.find(v => v.id === ride.vehicle_id);
        hydratedRide = {
            id: ride.id,
            startLocation: ride.start_location,
            destination: ride.destination,
            departureDate: ride.departure_date,
            departureTime: ride.departure_time,
            arrivalTime: ride.arrival_time,
            pricePerSeat: ride.price_per_seat,
            driverName: driver ? driver.name : '',
            driverPhoto: driver ? driver.photo_url : '',
            driverRating: driver ? Number(driver.rating) : 5.0,
            driverPhone: driver ? driver.phone : '',
            vehicle: vehicle ? {
                model: vehicle.model,
                numberPlate: vehicle.number_plate,
                type: vehicle.type,
                color: vehicle.color
            } : undefined
        };
    }
    return {
        id: b.id,
        rideId: b.ride_id,
        passengerId: b.passenger_id,
        seatsBooked: b.seats_booked,
        totalPrice: b.total_price,
        status: b.status,
        bookingDate: b.booking_date,
        paymentMethod: b.payment_method,
        paymentStatus: b.payment_status,
        ride: hydratedRide
    };
}
// Access pool for transactions
const db_js_2 = require("../db.js");
exports.default = router;
