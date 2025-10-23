# MGNREGA Report Card - Backend API

Express.js REST API server for the MGNREGA Report Card system.

## Features

- ✅ RESTful API endpoints for districts and performance data
- ✅ PostgreSQL database integration with connection pooling
- ✅ CORS support for frontend integration
- ✅ Response compression (gzip)
- ✅ Rate limiting (100 requests/minute per IP)
- ✅ Request logging
- ✅ Error handling middleware
- ✅ Health check endpoint
- ✅ 24-hour caching for district list
- ✅ Graceful shutdown handling

## Prerequisites

- Node.js 18+ LTS
- PostgreSQL 14+
- Database initialized with schema (see `db/init.sql`)

## Installation

```bash
# Install dependencies
npm install

# Copy environment configuration
cp .env.example .env

# Edit .env with your database credentials
# DB_USER=api_user
# DB_PASSWORD=your_secure_password
```

## Running the Server

```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start

# Run tests
npm test
```

## API Endpoints

### 1. Health Check
**GET** `/api/health`

Returns system health status and database connectivity.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-10-23T10:30:00Z",
  "database": "connected",
  "lastEtlRun": "2024-10-23T02:15:00Z",
  "uptime": 3600,
  "hoursSinceLastEtl": 8.5,
  "database_pool": {
    "total": 2,
    "idle": 2,
    "waiting": 0
  }
}
```

### 2. Get Districts
**GET** `/api/districts`

Returns list of all district names. Response is cached for 24 hours.

**Response:**
```json
{
  "districts": [
    "Agra",
    "Aligarh",
    "Ambedkar Nagar",
    ...
  ]
}
```

**Cache:** 24 hours (server-side and client-side)

### 3. Get Performance Data
**GET** `/api/performance/:district_name`

Returns performance metrics for a specific district with trend calculation.

**Parameters:**
- `district_name` (URL parameter) - District name (URL-encoded)

**Example Request:**
```
GET /api/performance/Agra
GET /api/performance/Gautam%20Buddha%20Nagar
```

**Response:**
```json
{
  "district": "Agra",
  "currentMonth": {
    "month": "October",
    "year": "2024",
    "paymentPercentage": 99.9,
    "totalHouseholds": 17219,
    "averageDays": 43
  },
  "previousMonth": {
    "paymentPercentage": 95.2
  },
  "trend": "improving",
  "lastUpdated": "2024-10-23T02:15:00Z"
}
```

**Trend Values:**
- `improving` - Payment percentage increased by 5% or more
- `declining` - Payment percentage decreased by 5% or more
- `stable` - Change is less than 5%

**Error Response (404):**
```json
{
  "error": {
    "code": "DISTRICT_NOT_FOUND",
    "message": "District 'Agr' not found.",
    "suggestions": ["Agra", "Agar Malwa"]
  }
}
```

**Cache:** 1 hour

## Error Handling

All errors follow a consistent format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "suggestions": ["Optional", "suggestions"]
  }
}
```

### Common Error Codes

- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `INVALID_DISTRICT_NAME` (400) - Missing or invalid district name
- `DISTRICT_NOT_FOUND` (404) - District does not exist
- `DATABASE_UNAVAILABLE` (503) - Database connection failed
- `DATABASE_CONNECTION_ERROR` (503) - Database error during request
- `NOT_FOUND` (404) - Route not found
- `INTERNAL_SERVER_ERROR` (500) - Unexpected server error

## Rate Limiting

- **Limit:** 100 requests per minute per IP address
- **Applies to:** All `/api/*` routes
- **Headers:** `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`

## Middleware Stack

1. **CORS** - Cross-origin resource sharing
2. **Compression** - Gzip compression for responses > 1KB
3. **Body Parser** - JSON and URL-encoded body parsing
4. **Request Logger** - Logs all requests with duration
5. **Rate Limiter** - Prevents abuse
6. **Error Handler** - Catches and formats errors

## Database Connection

The server uses connection pooling for efficient database access:

- **Max Connections:** 10 (configurable via `DB_POOL_MAX`)
- **Idle Timeout:** 30 seconds
- **Connection Timeout:** 2 seconds
- **Retry Logic:** Automatic retry with exponential backoff

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `5432` |
| `DB_NAME` | Database name | `mgnrega` |
| `DB_USER` | Database user | (required) |
| `DB_PASSWORD` | Database password | (required) |
| `DB_POOL_MAX` | Max pool connections | `10` |
| `DB_IDLE_TIMEOUT` | Idle timeout (ms) | `30000` |
| `DB_CONNECTION_TIMEOUT` | Connection timeout (ms) | `2000` |
| `NODE_ENV` | Environment | `development` |
| `PORT` | Server port | `3001` |
| `CORS_ORIGIN` | Allowed CORS origin | `*` |

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run specific test file
npm test -- routes/districts.test.js
```

## Deployment

### Production Checklist

1. ✅ Set `NODE_ENV=production` in `.env`
2. ✅ Use strong database passwords
3. ✅ Configure `CORS_ORIGIN` to your frontend domain
4. ✅ Set up SSL/TLS (use Nginx as reverse proxy)
5. ✅ Use process manager (PM2 recommended)
6. ✅ Set up monitoring and logging
7. ✅ Configure firewall rules

### PM2 Deployment

```bash
# Install PM2 globally
npm install -g pm2

# Start server with PM2
pm2 start server.js --name mgnrega-api

# Save PM2 configuration
pm2 save

# Set up PM2 to start on boot
pm2 startup
```

## Architecture

```
backend/
├── server.js           # Main Express server
├── routes/             # API route handlers
│   ├── districts.js    # Districts endpoint
│   ├── performance.js  # Performance endpoint
│   └── health.js       # Health check endpoint
├── db/                 # Database utilities
│   ├── connection.js   # Connection pool & query functions
│   └── init.sql        # Database schema
├── package.json        # Dependencies
├── .env                # Environment configuration
└── README.md           # This file
```

## Performance Considerations

- **District List Caching:** 24-hour in-memory cache reduces database load
- **Response Compression:** Gzip reduces bandwidth by ~70%
- **Connection Pooling:** Reuses database connections efficiently
- **Query Optimization:** Indexed columns for fast lookups
- **Rate Limiting:** Prevents abuse and ensures fair usage

## Monitoring

Monitor these metrics in production:

- Response times (should be < 1 second)
- Error rates
- Database connection pool usage
- Rate limit hits
- Last ETL run time (via `/api/health`)

## Troubleshooting

### Server won't start

1. Check database connection: `npm run test-db`
2. Verify environment variables in `.env`
3. Ensure PostgreSQL is running
4. Check if port 3001 is available

### Database connection errors

1. Verify database credentials
2. Check if `api_user` exists and has correct permissions
3. Ensure database is initialized with `db/init.sql`
4. Check PostgreSQL logs

### Rate limiting issues

Adjust rate limit in `server.js`:
```javascript
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200, // Increase limit
});
```

## License

MIT
