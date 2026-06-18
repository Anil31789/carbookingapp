import { Router, Request, Response } from 'express';
import { NominatimProvider, GeocodingProvider } from './geocoding.provider.js';

const router = Router();

// Cache expiration: 24 hours
const CACHE_TTL = 24 * 60 * 60 * 1000;
const memoryCache = new Map<string, { data: any[]; expiresAt: number }>();

// Try loading Redis Client dynamically
let redisClient: any = null;
async function initRedis() {
  try {
    const redis = await import('redis');
    const client = redis.createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    client.on('error', (err) => {
      // Log silently so it doesn't clutter console
    });
    await client.connect();
    redisClient = client;
    console.log('Location Cache: Connected to Redis successfully.');
  } catch (e) {
    console.log('Location Cache: Redis client not available, using in-memory 24h fallback cache.');
  }
}
initRedis();

// Cache helpers
async function getCachedResults(query: string): Promise<any[] | null> {
  const key = `geo:${query.toLowerCase().trim()}`;
  
  if (redisClient) {
    try {
      const cached = await redisClient.get(key);
      if (cached) {
        console.log(`[Cache HIT] Redis query: "${query}"`);
        return JSON.parse(cached);
      }
    } catch (err) {
      // Fallback to memory
    }
  }
  
  const entry = memoryCache.get(key);
  if (entry) {
    if (Date.now() < entry.expiresAt) {
      console.log(`[Cache HIT] In-memory query: "${query}"`);
      return entry.data;
    } else {
      memoryCache.delete(key);
    }
  }
  
  console.log(`[Cache MISS] query: "${query}"`);
  return null;
}

async function setCachedResults(query: string, data: any[]): Promise<void> {
  const key = `geo:${query.toLowerCase().trim()}`;
  
  if (redisClient) {
    try {
      await redisClient.setEx(key, 24 * 60 * 60, JSON.stringify(data));
    } catch (err) {
      // Fallback
    }
  }
  
  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + CACHE_TTL
  });
  
  // Prevent memory leaks
  if (memoryCache.size > 1000) {
    const firstKey = memoryCache.keys().next().value;
    if (firstKey) memoryCache.delete(firstKey);
  }
}

// Rate Limiter: Max 10 requests per minute per IP
const rateLimits = new Map<string, { count: number; resetAt: number }>();
function geocodingRateLimiter(req: Request, res: Response, next: any) {
  const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const limit = rateLimits.get(ip as string);
  
  if (!limit || now > limit.resetAt) {
    rateLimits.set(ip as string, { count: 1, resetAt: now + 60 * 1000 });
    return next();
  }
  
  if (limit.count >= 10) {
    return res.status(429).json({ error: 'Rate limit exceeded. Max 10 search queries per minute.' });
  }
  
  limit.count++;
  next();
}

// Select Geocoding Provider based on environment
function getProvider(): GeocodingProvider {
  const providerType = (process.env.LOCATION_PROVIDER || 'nominatim').toLowerCase();
  
  if (providerType === 'nominatim') {
    return new NominatimProvider();
  }
  
  // Expandable to other providers later: Geoapify, Mapbox, Google Places
  // fallback to Nominatim
  return new NominatimProvider();
}

// GET /api/locations/search?q=
router.get('/search', geocodingRateLimiter, async (req: Request, res: Response) => {
  const query = req.query.q as string;
  
  if (!query || query.trim().length < 3) {
    return res.status(400).json({ error: 'Search query must be at least 3 characters long' });
  }
  
  try {
    const cached = await getCachedResults(query);
    if (cached) {
      return res.json(cached);
    }
    
    const provider = getProvider();
    const results = await provider.search(query);
    
    // Cache the results
    await setCachedResults(query, results);
    
    return res.json(results);
  } catch (err: any) {
    console.error('Location search endpoint error:', err);
    return res.status(500).json({ error: 'Failed to search locations: ' + (err.message || err) });
  }
});

export default router;
