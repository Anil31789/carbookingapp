"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_js_1 = require("../db.js");
const auth_routes_js_1 = require("./auth.routes.js");
const router = (0, express_1.Router)();
// 1. GET /api/users/:driverId/reviews
router.get('/:driverId/reviews', async (req, res) => {
    const { driverId } = req.params;
    try {
        let reviews = [];
        if (db_js_1.isFallback) {
            reviews = db_js_1.memoryDb.reviews
                .filter(r => r.driver_id === driverId)
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }
        else {
            const q = `
        SELECT r.*, u.photo_url AS reviewer_photo_fallback
        FROM reviews r
        LEFT JOIN users u ON r.reviewer_id = u.id
        WHERE r.driver_id = $1
        ORDER BY r.created_at DESC
      `;
            const result = await (0, db_js_1.dbQuery)(q, [driverId]);
            reviews = result.rows;
        }
        const responseReviews = reviews.map(r => ({
            id: r.id,
            reviewerName: r.reviewer_name,
            reviewerPhoto: r.reviewer_photo || r.reviewer_photo_fallback || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + encodeURIComponent(r.reviewer_name),
            rating: r.rating,
            comment: r.comment,
            createdAt: r.created_at
        }));
        return res.json(responseReviews);
    }
    catch (err) {
        console.error('Fetch Reviews Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
// 2. POST /api/users/:driverId/reviews
router.post('/:driverId/reviews', auth_routes_js_1.authenticateToken, async (req, res) => {
    const decoded = req.user;
    const { driverId } = req.params;
    const { rating, comment, reviewerName, reviewerPhoto } = req.body;
    if (!rating)
        return res.status(400).json({ error: 'Rating is required' });
    const reviewId = `rev_${driverId}_${Date.now()}`;
    const todayStr = new Date().toISOString().split('T')[0];
    try {
        let newReview = null;
        if (db_js_1.isFallback) {
            newReview = {
                id: reviewId,
                driver_id: driverId,
                reviewer_id: decoded.userId,
                reviewer_name: reviewerName || 'Anonymous',
                reviewer_photo: reviewerPhoto || '',
                rating: Number(rating),
                comment: comment || '',
                created_at: new Date()
            };
            db_js_1.memoryDb.reviews.unshift(newReview);
            // Recalculate average rating for driver
            const driverReviews = db_js_1.memoryDb.reviews.filter(r => r.driver_id === driverId);
            const totalRating = driverReviews.reduce((sum, r) => sum + r.rating, 0);
            const avgRating = Number((totalRating / driverReviews.length).toFixed(1));
            // Update driver info
            const driver = db_js_1.memoryDb.users.find(u => u.id === driverId);
            if (driver) {
                driver.rating = avgRating;
                driver.reviews_count = driverReviews.length;
            }
        }
        else {
            // Postgres transactional execution
            const pgClient = await db_js_2.pool?.connect();
            if (!pgClient)
                throw new Error('Database pool not available');
            try {
                await pgClient.query('BEGIN');
                // Insert review
                await pgClient.query(`INSERT INTO reviews (id, driver_id, reviewer_id, reviewer_name, reviewer_photo, rating, comment, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`, [reviewId, driverId, decoded.userId, reviewerName || 'Anonymous', reviewerPhoto || '', Number(rating), comment || '', new Date()]);
                // Fetch all ratings for driver to compute average
                const rCountRes = await pgClient.query('SELECT COUNT(*) as count, AVG(rating) as avg FROM reviews WHERE driver_id = $1', [driverId]);
                const count = parseInt(rCountRes.rows[0].count, 10);
                const avg = Number(Number(rCountRes.rows[0].avg).toFixed(1));
                // Update driver stats in users table
                await pgClient.query('UPDATE users SET rating = $1, reviews_count = $2 WHERE id = $3', [avg, count, driverId]);
                await pgClient.query('COMMIT');
                newReview = {
                    id: reviewId,
                    reviewer_name: reviewerName || 'Anonymous',
                    reviewer_photo: reviewerPhoto || '',
                    rating: Number(rating),
                    comment: comment || '',
                    created_at: todayStr
                };
            }
            catch (txnErr) {
                await pgClient.query('ROLLBACK');
                throw txnErr;
            }
            finally {
                pgClient.release();
            }
        }
        const responseReview = {
            id: newReview.id,
            reviewerName: newReview.reviewer_name,
            reviewerPhoto: newReview.reviewer_photo || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + encodeURIComponent(newReview.reviewer_name),
            rating: newReview.rating,
            comment: newReview.comment,
            createdAt: newReview.created_at
        };
        return res.json(responseReview);
    }
    catch (err) {
        console.error('Submit Review Error:', err);
        return res.status(500).json({ error: 'Server error' });
    }
});
const db_js_2 = require("../db.js");
exports.default = router;
