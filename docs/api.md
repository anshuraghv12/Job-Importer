# API Documentation

Complete API reference for the Job Importer backend.

## Base URL

```
Development: http://localhost:5000/api
Production: https://api.yourdomain.com
```

## Authentication

Currently, the API has no authentication. In production, add JWT authentication:

```typescript
// Add to middleware
app.use('/api', verifyToken); // Add JWT verification
```

## Response Format

All responses are JSON. Standard format:

**Success:**
```json
{
  "data": {...},
  "status": "success"
}
```

**Error:**
```json
{
  "error": "Error message",
  "status": "error",
  "statusCode": 400
}
```

## Endpoints

### Import Management

#### 1. Start Import Process

**Endpoint:** `POST /api/import/start`

**Description:** Initiates a new job import from external APIs

**Request Body:**
```json
{
  "sources": ["jobicy", "higheredjobs"]  // Optional, defaults to all
}
```

**Response:**
```json
{
  "success": true,
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Import process started"
}
```

**Status Code:** 200

**Example:**
```bash
curl -X POST http://localhost:5000/api/import/start \
  -H "Content-Type: application/json" \
  -d '{"sources": ["jobicy"]}'
```

---

#### 2. Get Import History

**Endpoint:** `GET /api/import/history`

**Description:** Retrieve paginated import history with filtering

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number for pagination |
| limit | number | 20 | Items per page |
| source | string | - | Filter by source (jobicy, higheredjobs) |

**Response:**
```json
{
  "logs": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "importId": "550e8400-e29b-41d4-a716-446655440000",
      "source": "jobicy",
      "timestamp": "2024-02-03T10:30:00Z",
      "totalFetched": 150,
      "totalImported": 145,
      "newJobs": 100,
      "updatedJobs": 45,
      "failedJobs": 5,
      "status": "completed",
      "duration": 45000,
      "failureDetails": [
        {
          "externalId": "job-123",
          "reason": "Invalid data",
          "error": "Title is required"
        }
      ]
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "pages": 3
  }
}
```

**Status Code:** 200

**Example:**
```bash
curl http://localhost:5000/api/import/history?page=1&limit=20&source=jobicy
```

---

#### 3. Get Import Statistics

**Endpoint:** `GET /api/import/stats`

**Description:** Get current job statistics and queue status

**Response:**
```json
{
  "jobs": {
    "total": 12450,
    "bySource": {
      "jobicy": 8900,
      "higheredjobs": 3550
    }
  },
  "queue": {
    "waiting": 234,
    "active": 5,
    "completed": 45000,
    "failed": 120,
    "delayed": 0,
    "paused": 0
  }
}
```

**Status Code:** 200

**Example:**
```bash
curl http://localhost:5000/api/import/stats
```

---

#### 4. Server-Sent Events Stream

**Endpoint:** `GET /api/import/sse`

**Description:** Subscribe to real-time import progress updates

**Response:** Server-Sent Events stream

**Message Types:**

1. **Connection Confirmation:**
```json
{
  "type": "connected",
  "clientId": "client-uuid"
}
```

2. **Progress Update:**
```json
{
  "type": "progress",
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queuing",
  "totalFetched": 50,
  "source": "jobicy"
}
```

3. **Completion:**
```json
{
  "type": "complete",
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "totalFetched": 150,
  "totalQueued": 145,
  "duration": 45000
}
```

4. **Error:**
```json
{
  "type": "error",
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "error": "Network timeout"
}
```

**Example:**
```javascript
const eventSource = new EventSource('/api/import/sse');

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Update:', data);
};

eventSource.onerror = () => {
  console.error('SSE connection closed');
  eventSource.close();
};
```

---

#### 5. Get Specific Import Log

**Endpoint:** `GET /api/import/log/:importId`

**Description:** Get detailed information about a specific import

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| importId | string | UUID of the import |

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "source": "jobicy",
  "timestamp": "2024-02-03T10:30:00Z",
  "totalFetched": 150,
  "totalImported": 145,
  "newJobs": 100,
  "updatedJobs": 45,
  "failedJobs": 5,
  "status": "completed",
  "duration": 45000,
  "failureDetails": [
    {
      "externalId": "job-123",
      "reason": "Invalid data",
      "error": "Title is required"
    }
  ]
}
```

**Status Code:** 200 or 404

**Example:**
```bash
curl http://localhost:5000/api/import/log/550e8400-e29b-41d4-a716-446655440000
```

---

### Job Management

#### 6. List Jobs

**Endpoint:** `GET /api/jobs`

**Description:** Get paginated list of all imported jobs with filtering

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 50 | Items per page (max 100) |
| source | string | - | Filter by source |
| category | string | - | Filter by category |
| search | string | - | Search in title, company, description |

**Response:**
```json
{
  "jobs": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "externalId": "jobicy-12345",
      "title": "Senior JavaScript Developer",
      "description": "We are looking for...",
      "category": "web-development",
      "jobType": "full-time",
      "location": "Remote",
      "company": "Tech Company Inc",
      "salary": "$80,000 - $120,000",
      "postedDate": "2024-02-01T10:00:00Z",
      "url": "https://example.com/job/123",
      "source": "jobicy",
      "externalHash": "abc123def456",
      "lastUpdated": "2024-02-03T10:30:00Z",
      "createdAt": "2024-02-01T10:00:00Z",
      "updatedAt": "2024-02-03T10:30:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 50,
    "total": 12450,
    "pages": 249
  }
}
```

**Status Code:** 200

**Example:**
```bash
# Get first page
curl http://localhost:5000/api/jobs

# Search for JavaScript jobs
curl http://localhost:5000/api/jobs?search=javascript&limit=25

# Filter by source and category
curl http://localhost:5000/api/jobs?source=jobicy&category=web-development
```

---

#### 7. Get Single Job

**Endpoint:** `GET /api/jobs/:id`

**Description:** Get detailed information about a specific job

**Path Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | MongoDB ObjectId of the job |

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "externalId": "jobicy-12345",
  "title": "Senior JavaScript Developer",
  "description": "Full job description...",
  "category": "web-development",
  "jobType": "full-time",
  "location": "Remote",
  "company": "Tech Company Inc",
  "salary": "$80,000 - $120,000",
  "postedDate": "2024-02-01T10:00:00Z",
  "url": "https://example.com/job/123",
  "source": "jobicy",
  "externalHash": "abc123def456",
  "lastUpdated": "2024-02-03T10:30:00Z",
  "createdAt": "2024-02-01T10:00:00Z",
  "updatedAt": "2024-02-03T10:30:00Z"
}
```

**Status Code:** 200 or 404

**Example:**
```bash
curl http://localhost:5000/api/jobs/507f1f77bcf86cd799439011
```

---

#### 8. Category Statistics

**Endpoint:** `GET /api/jobs/stats/categories`

**Description:** Get count of jobs by category

**Response:**
```json
[
  {
    "_id": "web-development",
    "count": 2450
  },
  {
    "_id": "marketing",
    "count": 1890
  },
  {
    "_id": "data-science",
    "count": 1650
  }
]
```

**Status Code:** 200

**Example:**
```bash
curl http://localhost:5000/api/jobs/stats/categories
```

---

#### 9. Source Statistics

**Endpoint:** `GET /api/jobs/stats/sources`

**Description:** Get count of jobs by source

**Response:**
```json
[
  {
    "_id": "jobicy",
    "count": 8900
  },
  {
    "_id": "higheredjobs",
    "count": 3550
  }
]
```

**Status Code:** 200

**Example:**
```bash
curl http://localhost:5000/api/jobs/stats/sources
```

---

### System

#### 10. Health Check

**Endpoint:** `GET /health`

**Description:** Check if the API is running

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-02-03T10:30:00Z"
}
```

**Status Code:** 200

**Example:**
```bash
curl http://localhost:5000/health
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid query parameters"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "stack": "Error: ... (development only)"
}
```

---

## Rate Limiting

Currently no rate limiting is implemented. In production, add:

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});

app.use(limiter);
```

---

## CORS Configuration

Current CORS origin is configured via `CORS_ORIGIN` environment variable.

**Example:**
```
CORS_ORIGIN=http://localhost:3000
CORS_ORIGIN=https://yourdomain.com
CORS_ORIGIN=* (not recommended for production)
```

---

## Webhook Events (Future)

Future enhancement to send webhooks on import completion:

```javascript
// POST https://your-webhook-url
{
  "event": "import.completed",
  "importId": "550e8400-e29b-41d4-a716-446655440000",
  "timestamp": "2024-02-03T10:30:00Z",
  "stats": {
    "totalFetched": 150,
    "totalImported": 145,
    "newJobs": 100,
    "updatedJobs": 45,
    "failedJobs": 5
  }
}
```

---

## Client Library

JavaScript/TypeScript client for easier integration:

```typescript
import { ApiClient } from '@/lib/api-client';

// Start import
const result = await ApiClient.startImport(['jobicy']);

// Get history
const history = await ApiClient.getImportHistory(1, 20);

// Get stats
const stats = await ApiClient.getImportStats();

// Subscribe to updates
const unsubscribe = ApiClient.subscribeToUpdates((data) => {
  console.log('Update:', data);
});

// Cleanup
unsubscribe();
```

---

## Testing with cURL

See examples in each endpoint section or use the provided Postman collection (coming soon).

---

## SDK & Client Libraries

### JavaScript/TypeScript
Client is included in frontend: `/lib/api-client.ts`

### Python (Future)
```python
from job_importer import JobImporter

client = JobImporter(base_url='http://localhost:5000/api')
result = client.start_import(sources=['jobicy'])
```

---

## Changelog

### v1.0.0 (Initial Release)
- Basic import functionality
- Job CRUD operations
- Real-time updates via SSE
- Import history tracking

### Future Versions
- GraphQL API
- Authentication & Authorization
- Webhook events
- Advanced filtering & search
- Analytics dashboard
