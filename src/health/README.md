# Health Check Module

This module provides health check endpoints for monitoring the status of various services, including the Fireblocks API.

## Endpoints

### Health Check
```
GET /health
```

Returns the health status of all monitored services.

**Response Example:**
```json
{
  "status": "ok",
  "info": {
    "fireblocks": {
      "status": "up",
      "statusCode": 200,
      "url": "https://sandbox-api.fireblocks.io"
    }
  },
  "error": {},
  "details": {
    "fireblocks": {
      "status": "up",
      "statusCode": 200,
      "url": "https://sandbox-api.fireblocks.io"
    }
  }
}
```

## Fireblocks Health Check

The Fireblocks health check verifies that the Fireblocks API is reachable and responding correctly. It checks:

1. The Fireblocks API URL is configured in environment variables
2. The API endpoint is reachable within a 5-second timeout
3. The API responds with a valid status code (200, 401, or 403)

Status codes 200, 401, and 403 are considered healthy because:
- 200: API is responding correctly
- 401/403: API is reachable but requires authentication, which is expected

## Configuration

The Fireblocks health check uses the `FIREBLOCKS_API_URL` environment variable, which should be set in the `.env` file:

```env
FIREBLOCKS_API_URL=https://sandbox-api.fireblocks.io
```

## Error Handling

If the Fireblocks API is unreachable or returns an unexpected error, the health check will return a failure status:

```json
{
  "status": "error",
  "info": {},
  "error": {
    "fireblocks": {
      "status": "down",
      "message": "connect ECONNREFUSED 127.0.0.1:443"
    }
  },
  "details": {
    "fireblocks": {
      "status": "down",
      "message": "connect ECONNREFUSED 127.0.0.1:443"
    }
  }
}
```