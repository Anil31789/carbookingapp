"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_js_1 = require("../db.js");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.JWT_SECRET || 'highwaypool_supersecret_jwt_token_key_2026';
// Helper to sign JWT
function generateToken(userId, email) {
    return jsonwebtoken_1.default.sign({ userId, email }, JWT_SECRET, { expiresIn: '7d' });
}
// Middleware to verify JWT token
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token)
        return res.status(401).json({ error: 'Access token required' });
    jsonwebtoken_1.default.verify(token, JWT_SECRET, (err, decoded) => {
        if (err)
            return res.status(403).json({ error: 'Invalid or expired token' });
        req.user = decoded;
        next();
    });
}
// 1. POST /api/auth/login
router.post('/login', (req, res) => {
    const { phone } = req.body;
    if (!phone)
        return res.status(400).json({ error: 'Phone number is required' });
    // Simulated OTP SMS trigger
    return res.json(true);
});
// 2. POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
    const { phone, otp } = req.body;
    if (!phone)
        return res.status(400).json({ error: 'Phone number is required' });
    // Accept any 6 digit code for OTP simulation
    if (!otp || otp.length !== 6)
        return res.status(400).json({ error: 'Invalid OTP format' });
    try {
        let user = null;
        if (db_js_1.isFallback) {
            user = db_js_1.memoryDb.users.find(u => u.phone === phone);
            if (!user) {
                // Create user automatically
                const suffix = phone.substring(phone.length - 4);
                user = {
                    id: `usr_${Date.now()}`,
                    name: `User ${suffix}`,
                    email: `user.${suffix}@example.com`,
                    phone: phone,
                    photo_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=user${suffix}`,
                    is_mobile_verified: true,
                    is_email_verified: false,
                    created_at: new Date(),
                    rating: 5.0,
                    reviews_count: 0,
                    trips_count: 0
                };
                db_js_1.memoryDb.users.push(user);
            }
        }
        else {
            // Postgres
            const result = await (0, db_js_1.dbQuery)('SELECT * FROM users WHERE phone = $1', [phone]);
            if (result.rows.length > 0) {
                user = result.rows[0];
            }
            else {
                // Create user
                const suffix = phone.substring(phone.length - 4);
                const newId = `usr_${Date.now()}`;
                const insertRes = await (0, db_js_1.dbQuery)(`INSERT INTO users (id, name, email, phone, photo_url, is_mobile_verified, is_email_verified, rating, reviews_count, trips_count)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`, [newId, `User ${suffix}`, `user.${suffix}@example.com`, phone, `https://api.dicebear.com/7.x/avataaars/svg?seed=user${suffix}`, true, false, 5.0, 0, 0]);
                user = insertRes.rows[0];
            }
        }
        // Hydrate vehicles for response structure match
        let registeredVehicles = [];
        if (db_js_1.isFallback) {
            registeredVehicles = db_js_1.memoryDb.vehicles.filter(v => v.user_id === user.id);
        }
        else {
            const vehRes = await (0, db_js_1.dbQuery)('SELECT * FROM vehicles WHERE user_id = $1', [user.id]);
            registeredVehicles = vehRes.rows;
        }
        const responseUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            photoUrl: user.photo_url,
            isMobileVerified: user.is_mobile_verified,
            isEmailVerified: user.is_email_verified,
            licensePlaceholder: user.license_placeholder || user.license_number,
            createdAt: user.created_at,
            driverDetails: user.license_number ? {
                rating: Number(user.rating),
                reviewsCount: user.reviews_count,
                licenseNumber: user.license_number,
                isLicenseVerified: user.is_license_verified,
                joinedDate: user.joined_date || 'Today',
                tripsCount: user.trips_count
            } : undefined,
            registeredVehicles: registeredVehicles.map(v => ({
                id: v.id,
                model: v.model,
                numberPlate: v.number_plate,
                type: v.type,
                color: v.color
            }))
        };
        const token = generateToken(user.id, user.email);
        return res.json({ user: responseUser, token });
    }
    catch (err) {
        console.error('Verify OTP Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 3. POST /api/auth/signup
router.post('/signup', async (req, res) => {
    const { name, email, phone, license } = req.body;
    if (!name || !email || !phone) {
        return res.status(400).json({ error: 'Name, email, and phone are required' });
    }
    try {
        let user = null;
        const newId = `usr_${Date.now()}`;
        const photoUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;
        const driverDetails = license ? {
            rating: 5.0,
            reviewsCount: 0,
            licenseNumber: license,
            isLicenseVerified: true,
            joinedDate: 'Today',
            tripsCount: 0
        } : undefined;
        if (db_js_1.isFallback) {
            // Check unique constraints
            const emailExists = db_js_1.memoryDb.users.some(u => u.email === email);
            const phoneExists = db_js_1.memoryDb.users.some(u => u.phone === phone);
            if (emailExists || phoneExists) {
                return res.status(400).json({ error: 'Email or phone number already registered' });
            }
            user = {
                id: newId,
                name,
                email,
                phone,
                photo_url: photoUrl,
                is_mobile_verified: true,
                is_email_verified: false,
                license_placeholder: license || null,
                created_at: new Date(),
                rating: 5.0,
                reviews_count: 0,
                license_number: license || null,
                is_license_verified: license ? true : false,
                joined_date: 'Today',
                trips_count: 0
            };
            db_js_1.memoryDb.users.push(user);
        }
        else {
            // Check exists in PG
            const checkRes = await (0, db_js_1.dbQuery)('SELECT * FROM users WHERE email = $1 OR phone = $2', [email, phone]);
            if (checkRes.rows.length > 0) {
                return res.status(400).json({ error: 'Email or phone number already registered' });
            }
            const insertRes = await (0, db_js_1.dbQuery)(`INSERT INTO users (id, name, email, phone, photo_url, is_mobile_verified, is_email_verified, license_placeholder, rating, reviews_count, license_number, is_license_verified, joined_date, trips_count)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14) RETURNING *`, [newId, name, email, phone, photoUrl, true, false, license || null, 5.0, 0, license || null, license ? true : false, 'Today', 0]);
            user = insertRes.rows[0];
        }
        const responseUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            photoUrl: user.photo_url,
            isMobileVerified: user.is_mobile_verified,
            isEmailVerified: user.is_email_verified,
            licensePlaceholder: user.license_placeholder || user.license_number,
            createdAt: user.created_at,
            driverDetails,
            registeredVehicles: []
        };
        const token = generateToken(user.id, user.email);
        return res.json({ user: responseUser, token });
    }
    catch (err) {
        console.error('Signup Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 4. GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
    const decoded = req.user;
    try {
        let user = null;
        if (db_js_1.isFallback) {
            user = db_js_1.memoryDb.users.find(u => u.id === decoded.userId);
        }
        else {
            const result = await (0, db_js_1.dbQuery)('SELECT * FROM users WHERE id = $1', [decoded.userId]);
            if (result.rows.length > 0) {
                user = result.rows[0];
            }
        }
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        // Fetch vehicles
        let registeredVehicles = [];
        if (db_js_1.isFallback) {
            registeredVehicles = db_js_1.memoryDb.vehicles.filter(v => v.user_id === user.id);
        }
        else {
            const vehRes = await (0, db_js_1.dbQuery)('SELECT * FROM vehicles WHERE user_id = $1', [user.id]);
            registeredVehicles = vehRes.rows;
        }
        const responseUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            photoUrl: user.photo_url,
            isMobileVerified: user.is_mobile_verified,
            isEmailVerified: user.is_email_verified,
            licensePlaceholder: user.license_placeholder || user.license_number,
            createdAt: user.created_at,
            driverDetails: user.license_number ? {
                rating: Number(user.rating),
                reviewsCount: user.reviews_count,
                licenseNumber: user.license_number,
                isLicenseVerified: user.is_license_verified,
                joinedDate: user.joined_date || 'Today',
                tripsCount: user.trips_count
            } : undefined,
            registeredVehicles: registeredVehicles.map(v => ({
                id: v.id,
                model: v.model,
                numberPlate: v.number_plate,
                type: v.type,
                color: v.color
            }))
        };
        return res.json(responseUser);
    }
    catch (err) {
        console.error('Fetch Me Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 5. POST /api/auth/license
router.post('/license', authenticateToken, async (req, res) => {
    const decoded = req.user;
    const { licenseCode } = req.body;
    if (!licenseCode)
        return res.status(400).json({ error: 'License code is required' });
    try {
        let user = null;
        if (db_js_1.isFallback) {
            const idx = db_js_1.memoryDb.users.findIndex(u => u.id === decoded.userId);
            if (idx !== -1) {
                db_js_1.memoryDb.users[idx].license_placeholder = licenseCode;
                db_js_1.memoryDb.users[idx].license_number = licenseCode;
                db_js_1.memoryDb.users[idx].is_license_verified = true;
                user = db_js_1.memoryDb.users[idx];
            }
        }
        else {
            const updateRes = await (0, db_js_1.dbQuery)(`UPDATE users 
         SET license_placeholder = $1, license_number = $1, is_license_verified = TRUE 
         WHERE id = $2 RETURNING *`, [licenseCode, decoded.userId]);
            if (updateRes.rows.length > 0) {
                user = updateRes.rows[0];
            }
        }
        if (!user)
            return res.status(404).json({ error: 'User not found' });
        // Ensure they are also in the driversList simulation if needed
        // Fetch vehicles
        let registeredVehicles = [];
        if (db_js_1.isFallback) {
            registeredVehicles = db_js_1.memoryDb.vehicles.filter(v => v.user_id === user.id);
        }
        else {
            const vehRes = await (0, db_js_1.dbQuery)('SELECT * FROM vehicles WHERE user_id = $1', [user.id]);
            registeredVehicles = vehRes.rows;
        }
        const responseUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            photoUrl: user.photo_url,
            isMobileVerified: user.is_mobile_verified,
            isEmailVerified: user.is_email_verified,
            licensePlaceholder: user.license_placeholder || user.license_number,
            createdAt: user.created_at,
            driverDetails: {
                rating: Number(user.rating),
                reviewsCount: user.reviews_count,
                licenseNumber: user.license_number,
                isLicenseVerified: user.is_license_verified,
                joinedDate: user.joined_date || 'Today',
                tripsCount: user.trips_count
            },
            registeredVehicles: registeredVehicles.map(v => ({
                id: v.id,
                model: v.model,
                numberPlate: v.number_plate,
                type: v.type,
                color: v.color
            }))
        };
        return res.json(responseUser);
    }
    catch (err) {
        console.error('License Update Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 6. POST /api/auth/demo-login
router.post('/demo-login', async (req, res) => {
    const { role } = req.body;
    try {
        let user = null;
        if (db_js_1.isFallback) {
            if (role === 'passenger') {
                user = db_js_1.memoryDb.users.find(u => u.id === 'usr_me');
            }
            else {
                user = db_js_1.memoryDb.users.find(u => u.name === 'Amit Sharma');
            }
        }
        else {
            let queryText = 'SELECT * FROM users WHERE id = $1';
            let param = 'usr_me';
            if (role !== 'passenger') {
                queryText = 'SELECT * FROM users WHERE name = $1 LIMIT 1';
                param = 'Amit Sharma';
            }
            const result = await (0, db_js_1.dbQuery)(queryText, [param]);
            if (result.rows.length > 0) {
                user = result.rows[0];
            }
        }
        if (!user) {
            return res.status(404).json({ error: 'Demo user not found. Ensure seeding ran.' });
        }
        // Load vehicles
        let registeredVehicles = [];
        if (db_js_1.isFallback) {
            registeredVehicles = db_js_1.memoryDb.vehicles.filter(v => v.user_id === user.id);
        }
        else {
            const vehRes = await (0, db_js_1.dbQuery)('SELECT * FROM vehicles WHERE user_id = $1', [user.id]);
            registeredVehicles = vehRes.rows;
        }
        const responseUser = {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            photoUrl: user.photo_url,
            isMobileVerified: user.is_mobile_verified,
            isEmailVerified: user.is_email_verified,
            licensePlaceholder: user.license_placeholder || user.license_number,
            createdAt: user.created_at,
            driverDetails: user.license_number ? {
                rating: Number(user.rating),
                reviewsCount: user.reviews_count,
                licenseNumber: user.license_number,
                isLicenseVerified: user.is_license_verified,
                joinedDate: user.joined_date || 'Today',
                tripsCount: user.trips_count
            } : undefined,
            registeredVehicles: registeredVehicles.map(v => ({
                id: v.id,
                model: v.model,
                numberPlate: v.number_plate,
                type: v.type,
                color: v.color
            }))
        };
        const token = generateToken(user.id, user.email);
        return res.json({ user: responseUser, token });
    }
    catch (err) {
        console.error('Demo Login Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 7. POST /api/auth/logout
router.post('/logout', (req, res) => {
    return res.json(true);
});
exports.default = router;
