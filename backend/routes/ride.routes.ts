import { Router, Request, Response } from 'express';
import { dbQuery, isFallback, memoryDb } from '../db.js';
import { authenticateToken } from './auth.routes.js';

const router = Router();

// Helper to calculate distance in km using Haversine formula
function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// 1. GET /api/rides
router.get('/', async (req: Request, res: Response) => {
  try {
    let ridesList: any[] = [];
    
    if (isFallback) {
      ridesList = memoryDb.rides.map(r => hydrateRideInMemory(r));
    } else {
      const q = `
        SELECT r.*, 
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, 
               u.joined_date AS driver_joined, u.trips_count AS driver_trips, u.phone AS driver_phone, 
               u.is_license_verified AS is_driver_verified,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM rides r
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
      `;
      const result = await dbQuery(q);
      ridesList = result.rows.map(r => formatRideRow(r));
    }
    
    return res.json(ridesList);
  } catch (err: any) {
    console.error('Fetch Rides Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 2. GET /api/rides/:id
router.get('/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    let ride: any = null;
    
    if (isFallback) {
      const found = memoryDb.rides.find(r => r.id === id);
      if (found) ride = hydrateRideInMemory(found);
    } else {
      const q = `
        SELECT r.*, 
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, 
               u.joined_date AS driver_joined, u.trips_count AS driver_trips, u.phone AS driver_phone, 
               u.is_license_verified AS is_driver_verified,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM rides r
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
        WHERE r.id = $1
      `;
      const result = await dbQuery(q, [id]);
      if (result.rows.length > 0) {
        ride = formatRideRow(result.rows[0]);
      }
    }
    
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    return res.json(ride);
  } catch (err: any) {
    console.error('Fetch Ride By ID Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 3. POST /api/rides/search
router.post('/search', async (req: Request, res: Response) => {
  const { query, filters } = req.body;
  if (!query) return res.status(400).json({ error: 'Search query is required' });

  const fromLoc = query.from ? query.from.toLowerCase().trim() : '';
  const toLoc = query.to ? query.to.toLowerCase().trim() : '';
  const depDate = query.date || '';
  const passengerCount = Number(query.passengers) || 1;

  // Extract coordinates if provided
  const fromLat = query.fromLat !== undefined && query.fromLat !== null ? Number(query.fromLat) : null;
  const fromLon = query.fromLon !== undefined && query.fromLon !== null ? Number(query.fromLon) : null;
  const toLat = query.toLat !== undefined && query.toLat !== null ? Number(query.toLat) : null;
  const toLon = query.toLon !== undefined && query.toLon !== null ? Number(query.toLon) : null;

  try {
    let results: any[] = [];
    
    if (isFallback) {
      let temp = memoryDb.rides.map(r => hydrateRideInMemory(r));
      
      // 1. Start location coordinate or string match
      if (fromLat !== null && fromLon !== null && !isNaN(fromLat) && !isNaN(fromLon)) {
        temp = temp.filter(r => {
          if (r.startLatitude !== null && r.startLongitude !== null) {
            const dist = getDistanceKm(fromLat, fromLon, r.startLatitude, r.startLongitude);
            if (dist <= 25) return true;
          }
          if (Array.isArray(r.stops)) {
            for (const stop of r.stops) {
              if (stop.latitude !== undefined && stop.longitude !== undefined) {
                const dist = getDistanceKm(fromLat, fromLon, Number(stop.latitude), Number(stop.longitude));
                if (dist <= 25) return true;
              }
            }
          }
          return false;
        });
      } else if (fromLoc) {
        temp = temp.filter(r => r.startLocation.toLowerCase().includes(fromLoc));
      }

      // 2. Destination coordinate or string match
      if (toLat !== null && toLon !== null && !isNaN(toLat) && !isNaN(toLon)) {
        temp = temp.filter(r => {
          if (r.destinationLatitude !== null && r.destinationLongitude !== null) {
            const dist = getDistanceKm(toLat, toLon, r.destinationLatitude, r.destinationLongitude);
            if (dist <= 25) return true;
          }
          if (Array.isArray(r.stops)) {
            for (const stop of r.stops) {
              if (stop.latitude !== undefined && stop.longitude !== undefined) {
                const dist = getDistanceKm(toLat, toLon, Number(stop.latitude), Number(stop.longitude));
                if (dist <= 25) return true;
              }
            }
          }
          return false;
        });
      } else if (toLoc) {
        temp = temp.filter(r => r.destination.toLowerCase().includes(toLoc));
      }
      
      if (depDate) temp = temp.filter(r => r.departureDate === depDate);
      temp = temp.filter(r => r.availableSeats >= passengerCount);
      
      // Filters
      if (filters.maxPrice !== undefined) temp = temp.filter(r => r.pricePerSeat <= filters.maxPrice);
      if (filters.minRating !== undefined) temp = temp.filter(r => r.driverRating >= filters.minRating);
      if (filters.verifiedOnly) temp = temp.filter(r => r.isDriverVerified);
      
      const ranges = filters.departureTimeRanges;
      if (ranges && ranges.length > 0) {
        temp = temp.filter(r => {
          const hour = parseInt(r.departureTime.split(':')[0], 10);
          return ranges.some((range: string) => {
            if (range === 'morning') return hour >= 6 && hour < 12;
            if (range === 'afternoon') return hour >= 12 && hour < 18;
            if (range === 'evening') return hour >= 18 && hour < 24;
            if (range === 'night') return hour >= 0 && hour < 6;
            return false;
          });
        });
      }
      
      // Sort
      if (filters.sortBy === 'price_asc') {
        temp.sort((a, b) => a.pricePerSeat - b.pricePerSeat);
      } else if (filters.sortBy === 'time_asc') {
        temp.sort((a, b) => {
          const aTime = a.departureDate + 'T' + a.departureTime;
          const bTime = b.departureDate + 'T' + b.departureTime;
          return aTime.localeCompare(bTime);
        });
      } else if (filters.sortBy === 'rating_desc') {
        temp.sort((a, b) => b.driverRating - a.driverRating);
      }
      
      results = temp;
    } else {
      // Build Dynamic Postgres SQL Query
      let q = `
        SELECT r.*, 
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, 
               u.joined_date AS driver_joined, u.trips_count AS driver_trips, u.phone AS driver_phone, 
               u.is_license_verified AS is_driver_verified,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM rides r
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
        WHERE r.available_seats >= $1
      `;
      const params: any[] = [passengerCount];
      let pIdx = 2;
      
      // 1. Start location / coordinate filtering in PostgreSQL
      if (fromLat !== null && fromLon !== null && !isNaN(fromLat) && !isNaN(fromLon)) {
        q += ` AND (
          (r.start_latitude IS NOT NULL AND r.start_longitude IS NOT NULL AND 
           (6371 * acos(LEAST(1.0, GREATEST(-1.0, sin(radians($${pIdx})) * sin(radians(r.start_latitude)) + cos(radians($${pIdx})) * cos(radians(r.start_latitude)) * cos(radians(r.start_longitude) - radians($${pIdx + 1})))))) <= 25
          ) OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(r.stops) AS s
            WHERE (s->>'latitude') IS NOT NULL AND (s->>'longitude') IS NOT NULL AND
            (6371 * acos(LEAST(1.0, GREATEST(-1.0, sin(radians($${pIdx})) * sin(radians((s->>'latitude')::double precision)) + cos(radians($${pIdx})) * cos(radians((s->>'latitude')::double precision)) * cos(radians((s->>'longitude')::double precision) - radians($${pIdx + 1})))))) <= 25
          )
        )`;
        params.push(fromLat, fromLon);
        pIdx += 2;
      } else if (fromLoc) {
        q += ` AND LOWER(r.start_location) LIKE $${pIdx}`;
        params.push(`%${fromLoc}%`);
        pIdx++;
      }
      
      // 2. Destination / coordinate filtering in PostgreSQL
      if (toLat !== null && toLon !== null && !isNaN(toLat) && !isNaN(toLon)) {
        q += ` AND (
          (r.destination_latitude IS NOT NULL AND r.destination_longitude IS NOT NULL AND 
           (6371 * acos(LEAST(1.0, GREATEST(-1.0, sin(radians($${pIdx})) * sin(radians(r.destination_latitude)) + cos(radians($${pIdx})) * cos(radians(r.destination_latitude)) * cos(radians(r.destination_longitude) - radians($${pIdx + 1})))))) <= 25
          ) OR EXISTS (
            SELECT 1 FROM jsonb_array_elements(r.stops) AS s
            WHERE (s->>'latitude') IS NOT NULL AND (s->>'longitude') IS NOT NULL AND
            (6371 * acos(LEAST(1.0, GREATEST(-1.0, sin(radians($${pIdx})) * sin(radians((s->>'latitude')::double precision)) + cos(radians($${pIdx})) * cos(radians((s->>'latitude')::double precision)) * cos(radians((s->>'longitude')::double precision) - radians($${pIdx + 1})))))) <= 25
          )
        )`;
        params.push(toLat, toLon);
        pIdx += 2;
      } else if (toLoc) {
        q += ` AND LOWER(r.destination) LIKE $${pIdx}`;
        params.push(`%${toLoc}%`);
        pIdx++;
      }
      
      if (depDate) {
        q += ` AND r.departure_date = $${pIdx}`;
        params.push(depDate);
        pIdx++;
      }
      
      if (filters.maxPrice !== undefined) {
        q += ` AND r.price_per_seat <= $${pIdx}`;
        params.push(filters.maxPrice);
        pIdx++;
      }
      
      if (filters.minRating !== undefined) {
        q += ` AND u.rating >= $${pIdx}`;
        params.push(filters.minRating);
        pIdx++;
      }
      
      if (filters.verifiedOnly) {
        q += ` AND u.is_license_verified = TRUE`;
      }
      
      // Departure times
      const ranges = filters.departureTimeRanges;
      if (ranges && ranges.length > 0) {
        const timeConditions: string[] = [];
        ranges.forEach((range: string) => {
          if (range === 'morning') timeConditions.push("CAST(split_part(r.departure_time, ':', 1) AS INT) BETWEEN 6 AND 11");
          if (range === 'afternoon') timeConditions.push("CAST(split_part(r.departure_time, ':', 1) AS INT) BETWEEN 12 AND 17");
          if (range === 'evening') timeConditions.push("CAST(split_part(r.departure_time, ':', 1) AS INT) BETWEEN 18 AND 23");
          if (range === 'night') timeConditions.push("CAST(split_part(r.departure_time, ':', 1) AS INT) BETWEEN 0 AND 5");
        });
        if (timeConditions.length > 0) {
          q += ` AND (${timeConditions.join(' OR ')})`;
        }
      }
      
      // Sorting
      if (filters.sortBy === 'price_asc') {
        q += ' ORDER BY r.price_per_seat ASC';
      } else if (filters.sortBy === 'time_asc') {
        q += ' ORDER BY r.departure_date ASC, r.departure_time ASC';
      } else if (filters.sortBy === 'rating_desc') {
        q += ' ORDER BY u.rating DESC';
      } else {
        q += ' ORDER BY r.departure_date ASC';
      }
      
      const dbRes = await dbQuery(q, params);
      results = dbRes.rows.map(r => formatRideRow(r));
    }
    
    return res.json(results);
  } catch (err: any) {
    console.error('Search Rides Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 4. POST /api/rides (Offer a Ride)
router.post('/', authenticateToken, async (req: Request, res: Response) => {
  const decoded = (req as any).user;
  const rideData = req.body;
  
  if (!rideData.startLocation || !rideData.destination || !rideData.departureDate || !rideData.departureTime) {
    return res.status(400).json({ error: 'Start location, destination, departure date, and time are required' });
  }

  const availableSeats = Number(rideData.availableSeats);
  const totalSeats = Number(rideData.totalSeats);
  const pricePerSeat = Number(rideData.pricePerSeat);

  if (isNaN(totalSeats) || totalSeats <= 0) {
    return res.status(400).json({ error: 'Total seats must be a positive number > 0' });
  }
  if (isNaN(availableSeats) || availableSeats <= 0 || availableSeats > totalSeats) {
    return res.status(400).json({ error: 'Available seats must be between 1 and total seats' });
  }
  if (isNaN(pricePerSeat) || pricePerSeat < 0) {
    return res.status(400).json({ error: 'Price per seat cannot be negative' });
  }

  try {
    const rideId = `ride_${Date.now()}`;
    const vehicle = rideData.vehicle;
    let driver: any = null;
    
    // Step A: Load Driver info
    if (isFallback) {
      driver = memoryDb.users.find(u => u.id === decoded.userId);
    } else {
      const dResult = await dbQuery('SELECT * FROM users WHERE id = $1', [decoded.userId]);
      if (dResult.rows.length > 0) driver = dResult.rows[0];
    }
    
    if (!driver) return res.status(404).json({ error: 'Driver profile not found' });
    
    // Step B: Save vehicle if custom/new
    if (vehicle) {
      if (isFallback) {
        const hasVeh = memoryDb.vehicles.some(v => v.number_plate === vehicle.numberPlate);
        if (!hasVeh) {
          memoryDb.vehicles.push({
            id: vehicle.id,
            user_id: decoded.userId,
            model: vehicle.model,
            number_plate: vehicle.numberPlate,
            type: vehicle.type,
            color: vehicle.color
          });
        }
      } else {
        await dbQuery(
          `INSERT INTO vehicles (id, user_id, model, number_plate, type, color)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (number_plate) DO UPDATE 
           SET model = EXCLUDED.model, color = EXCLUDED.color, type = EXCLUDED.type`,
          [vehicle.id, decoded.userId, vehicle.model, vehicle.numberPlate, vehicle.type, vehicle.color]
        );
      }
    }

    // Step C: Save Ride
    if (isFallback) {
      const newRide = {
        id: rideId,
        driver_id: decoded.userId,
        start_location: rideData.startLocation,
        start_latitude: rideData.startLatitude ? Number(rideData.startLatitude) : null,
        start_longitude: rideData.startLongitude ? Number(rideData.startLongitude) : null,
        destination: rideData.destination,
        destination_latitude: rideData.destinationLatitude ? Number(rideData.destinationLatitude) : null,
        destination_longitude: rideData.destinationLongitude ? Number(rideData.destinationLongitude) : null,
        stops: rideData.stops || [],
        departure_date: rideData.departureDate,
        departure_time: rideData.departureTime,
        arrival_time: rideData.arrivalTime || '12:00',
        available_seats: Number(rideData.availableSeats) || 4,
        total_seats: Number(rideData.totalSeats) || 4,
        price_per_seat: Number(rideData.pricePerSeat) || 300,
        vehicle_id: vehicle ? vehicle.id : null,
        about_ride: rideData.aboutRide || ''
      };
      memoryDb.rides.unshift(newRide);
      
      // Return hydrated ride
      return res.json(hydrateRideInMemory(newRide));
    } else {
      const insertRes = await dbQuery(
        `INSERT INTO rides (id, driver_id, start_location, start_latitude, start_longitude, destination, destination_latitude, destination_longitude, stops, departure_date, departure_time, arrival_time, available_seats, total_seats, price_per_seat, vehicle_id, about_ride)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17) RETURNING *`,
        [
          rideId, decoded.userId, rideData.startLocation,
          rideData.startLatitude ? Number(rideData.startLatitude) : null,
          rideData.startLongitude ? Number(rideData.startLongitude) : null,
          rideData.destination,
          rideData.destinationLatitude ? Number(rideData.destinationLatitude) : null,
          rideData.destinationLongitude ? Number(rideData.destinationLongitude) : null,
          JSON.stringify(rideData.stops || []),
          rideData.departureDate, rideData.departureTime, rideData.arrivalTime || '12:00',
          Number(rideData.availableSeats) || 4, Number(rideData.totalSeats) || 4, Number(rideData.pricePerSeat) || 300,
          vehicle ? vehicle.id : null, rideData.aboutRide || ''
        ]
      );
      
      // Query fully populated
      const fullRes = await dbQuery(
        `SELECT r.*, 
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, 
               u.joined_date AS driver_joined, u.trips_count AS driver_trips, u.phone AS driver_phone, 
               u.is_license_verified AS is_driver_verified,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM rides r
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
        WHERE r.id = $1`,
        [rideId]
      );
      
      return res.json(formatRideRow(fullRes.rows[0]));
    }
  } catch (err: any) {
    console.error('Create Ride Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 5. GET /api/rides/driver/:driverId
router.get('/driver/:driverId', async (req: Request, res: Response) => {
  const { driverId } = req.params;
  
  try {
    let list: any[] = [];
    
    if (isFallback) {
      list = memoryDb.rides.filter(r => r.driver_id === driverId).map(r => hydrateRideInMemory(r));
    } else {
      const q = `
        SELECT r.*, 
               u.name AS driver_name, u.photo_url AS driver_photo, u.rating AS driver_rating, 
               u.joined_date AS driver_joined, u.trips_count AS driver_trips, u.phone AS driver_phone, 
               u.is_license_verified AS is_driver_verified,
               v.model AS vehicle_model, v.number_plate AS vehicle_plate, v.type AS vehicle_type, v.color AS vehicle_color
        FROM rides r
        JOIN users u ON r.driver_id = u.id
        LEFT JOIN vehicles v ON r.vehicle_id = v.id
        WHERE r.driver_id = $1
        ORDER BY r.departure_date DESC
      `;
      const result = await dbQuery(q, [driverId]);
      list = result.rows.map(r => formatRideRow(r));
    }
    
    return res.json(list);
  } catch (err: any) {
    console.error('Fetch Driver Rides Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 6. POST /api/rides/:id/cancel
router.post('/:id/cancel', authenticateToken, async (req: Request, res: Response) => {
  const { id } = req.params;
  
  try {
    if (isFallback) {
      const rIdx = memoryDb.rides.findIndex(r => r.id === id);
      if (rIdx !== -1) {
        memoryDb.rides.splice(rIdx, 1);
        // Cancel all bookings associated with this ride
        memoryDb.bookings.forEach(b => {
          if (b.ride_id === id) {
            b.status = 'cancelled';
            b.payment_status = 'Refunded';
          }
        });
        return res.json(true);
      }
      return res.status(404).json({ error: 'Ride not found' });
    } else {
      // Postgres: delete ride (cascades or triggers cancellations)
      // First, mark all bookings as cancelled
      await dbQuery(
        "UPDATE bookings SET status = 'cancelled', payment_status = 'Refunded' WHERE ride_id = $1",
        [id]
      );
      // Delete ride
      const delRes = await dbQuery('DELETE FROM rides WHERE id = $1', [id]);
      return res.json(true);
    }
  } catch (err: any) {
    console.error('Cancel Ride Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// 7. POST /api/rides/:id/seats (Update seats count)
router.post('/:id/seats', authenticateToken, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { availableSeats } = req.body;

  try {
    if (isFallback) {
      const ride = memoryDb.rides.find(r => r.id === id);
      if (ride) {
        ride.available_seats = availableSeats;
        return res.json(true);
      }
      return res.status(404).json({ error: 'Ride not found' });
    } else {
      const updateRes = await dbQuery('UPDATE rides SET available_seats = $1 WHERE id = $2', [availableSeats, id]);
      return res.json(true);
    }
  } catch (err: any) {
    console.error('Update Ride Seats Error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Helper formatting row mappings
function formatRideRow(r: any) {
  return {
    id: r.id,
    driverId: r.driver_id,
    driverName: r.driver_name,
    driverPhoto: r.driver_photo,
    driverRating: Number(r.driver_rating),
    driverJoined: r.driver_joined,
    driverTrips: r.driver_trips,
    driverPhone: r.driver_phone,
    isDriverVerified: r.is_driver_verified,
    startLocation: r.start_location,
    startLatitude: r.start_latitude ? Number(r.start_latitude) : null,
    startLongitude: r.start_longitude ? Number(r.start_longitude) : null,
    destination: r.destination,
    destinationLatitude: r.destination_latitude ? Number(r.destination_latitude) : null,
    destinationLongitude: r.destination_longitude ? Number(r.destination_longitude) : null,
    stops: typeof r.stops === 'string' ? JSON.parse(r.stops) : r.stops,
    departureDate: r.departure_date,
    departureTime: r.departure_time,
    arrivalTime: r.arrival_time,
    availableSeats: r.available_seats,
    totalSeats: r.total_seats,
    pricePerSeat: r.price_per_seat,
    vehicle: {
      id: r.vehicle_id,
      model: r.vehicle_model,
      numberPlate: r.vehicle_plate,
      type: r.vehicle_type,
      color: r.vehicle_color
    },
    aboutRide: r.about_ride
  };
}

function hydrateRideInMemory(r: any) {
  const driver = memoryDb.users.find(u => u.id === r.driver_id);
  const vehicle = memoryDb.vehicles.find(v => v.id === r.vehicle_id);
  return {
    id: r.id,
    driverId: r.driver_id,
    driverName: driver ? driver.name : '',
    driverPhoto: driver ? driver.photo_url : '',
    driverRating: driver ? Number(driver.rating) : 5.0,
    driverJoined: driver ? driver.joined_date : '',
    driverTrips: driver ? driver.trips_count : 0,
    driverPhone: driver ? driver.phone : '',
    isDriverVerified: driver ? driver.is_license_verified : false,
    startLocation: r.start_location,
    startLatitude: r.start_latitude ? Number(r.start_latitude) : null,
    startLongitude: r.start_longitude ? Number(r.start_longitude) : null,
    destination: r.destination,
    destinationLatitude: r.destination_latitude ? Number(r.destination_latitude) : null,
    destinationLongitude: r.destination_longitude ? Number(r.destination_longitude) : null,
    stops: r.stops,
    departureDate: r.departure_date,
    departureTime: r.departure_time,
    arrivalTime: r.arrival_time,
    availableSeats: r.available_seats,
    totalSeats: r.total_seats,
    pricePerSeat: r.price_per_seat,
    vehicle: vehicle ? {
      id: vehicle.id,
      model: vehicle.model,
      numberPlate: vehicle.number_plate,
      type: vehicle.type,
      color: vehicle.color
    } : undefined,
    aboutRide: r.about_ride
  };
}

export default router;
