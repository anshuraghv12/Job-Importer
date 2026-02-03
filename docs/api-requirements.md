# API Requirements & Configuration Guide

## Overview
This document outlines all external APIs, services, and their requirements for the Job Importer application.

---

## 1. REQUIRED SERVICES (Must Have)

### 1.1 MongoDB Atlas
**Status**: ✅ CONFIGURED  
**Purpose**: Main database for storing jobs and import logs  
**Connection String**: Already configured in `.env`

```
mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0
```

**Setup**: Already done - no additional configuration needed

---

### 1.2 Redis
**Status**: ✅ REQUIRED FOR QUEUE  
**Purpose**: Queue backend for BullMQ job processing  
**Supported Options**:

#### Option A: Local Redis (Development)
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

#### Option B: Redis Cloud (Production)
1. Sign up: https://redis.com/try-free/
2. Create a free Redis instance
3. Get your connection string
4. Add to `.env`:
```
REDIS_URL=redis://:password@host:port
```

#### Option C: Docker Compose (Easiest)
```bash
docker-compose up
```
Already configured in `docker-compose.yml`

**Setup**: Run one of the above options before starting the backend

---

## 2. OPTIONAL EXTERNAL JOB FEEDS (No API Keys Needed)

### 2.1 Jobicy API (Free)
**Status**: ✅ READY TO USE  
**Purpose**: Import job listings from Jobicy  
**Feed Type**: XML/RSS  
**Authentication**: None required

**Available Feeds** (in code):
```typescript
const JOBICY_FEEDS = [
  'https://jobicy.com/feed/?search=developer',
  'https://jobicy.com/feed/?search=engineer',
  'https://jobicy.com/feed/?search=designer',
  // Add more searches as needed
];
```

**Configuration**: Edit in `/server/src/services/JobFetcherService.ts`

---

### 2.2 HigherEdJobs (Optional)
**Status**: Available  
**Purpose**: Academic and higher education job listings  
**Feed Type**: RSS  
**URL Pattern**: `https://www.higheredjobs.com/rss/feed.php?[category]`

**Categories**:
- Faculty: `fac`
- Administrative: `adm`
- Executive: `exe`
- Professional: `pro`

**Configuration**: Add to JobFetcherService

---

### 2.3 LinkedIn Jobs (Advanced)
**Status**: Not implemented (requires authorization)  
**Requirements**: LinkedIn API access (application required)  
**Recommendation**: Use web scraping alternative or use LinkedIn exports

---

## 3. OPTIONAL INTEGRATIONS (For Enhanced Features)

### 3.1 Email Notifications (Optional)
**Purpose**: Send import notifications via email  
**Options**:

#### Option A: SendGrid (Recommended)
1. Sign up: https://sendgrid.com/
2. Get API key
3. Add to `.env`:
```
SENDGRID_API_KEY=your_api_key
SENDGRID_FROM_EMAIL=noreply@yourdomain.com
```

#### Option B: Mailgun
1. Sign up: https://www.mailgun.com/
2. Get API key
3. Add to `.env`:
```
MAILGUN_API_KEY=your_api_key
MAILGUN_DOMAIN=your_domain
```

#### Option C: AWS SES
```
AWS_SES_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
```

---

### 3.2 Cloud Storage (Optional)
**Purpose**: Store import logs and backups  
**Options**:

#### AWS S3
```
AWS_S3_BUCKET=your_bucket_name
AWS_S3_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
```

#### Google Cloud Storage
```
GOOGLE_CLOUD_PROJECT=your_project
GOOGLE_CLOUD_KEY_FILE=path/to/key.json
```

#### Azure Blob Storage
```
AZURE_STORAGE_ACCOUNT=your_account
AZURE_STORAGE_KEY=your_key
```

---

### 3.3 Logging & Monitoring (Optional)
**Purpose**: Track application performance and errors

#### Sentry
1. Sign up: https://sentry.io/
2. Get DSN
3. Add to `.env`:
```
SENTRY_DSN=your_dsn
SENTRY_ENVIRONMENT=production
```

#### DataDog
```
DATADOG_API_KEY=your_key
DATADOG_APP_KEY=your_app_key
```

#### LogRocket
```
LOGROCKET_ID=your_id
```

---

## 4. CURRENT CONFIGURATION

### Environment Variables Setup
Your `.env` file should have:

```env
# REQUIRED
MONGODB_URI=mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0
REDIS_URL=redis://localhost:6379

# SERVER
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# QUEUE SETTINGS
QUEUE_CONCURRENCY=5
QUEUE_MAX_ATTEMPTS=3
QUEUE_BACKOFF_DELAY=5000

# OPTIONAL - Add as needed
# SENDGRID_API_KEY=
# AWS_S3_BUCKET=
# SENTRY_DSN=
```

---

## 5. MINIMAL SETUP (To Get Running)

### Step 1: Redis
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

### Step 2: Environment File
Copy `.env.example` to `.env` - already has MongoDB configured:
```bash
cp server/.env.example server/.env
```

### Step 3: Install Dependencies
```bash
cd server
npm install
cd ../
npm install
```

### Step 4: Start Services
```bash
# Terminal 1: Start backend
cd server
npm run dev

# Terminal 2: Start frontend
npm run dev
```

That's it! No external API keys required for basic functionality.

---

## 6. ADVANCED FEATURES (If Needed)

### Add Email Notifications
Edit `/server/src/routes/importRoutes.ts`:
```typescript
// Add email notification after import
await sendNotificationEmail({
  to: 'admin@example.com',
  subject: 'Import Complete',
  stats: importStats
});
```

### Add Webhook Integration
```typescript
// POST /api/webhooks/import-complete
router.post('/webhooks/import-complete', async (req, res) => {
  // Send to external service
  const webhookUrl = process.env.WEBHOOK_URL;
  await fetch(webhookUrl, {
    method: 'POST',
    body: JSON.stringify(req.body)
  });
  res.json({ success: true });
});
```

### Add S3 Backup
```typescript
// Backup imports to S3
import AWS from 'aws-sdk';

const s3 = new AWS.S3();
await s3.putObject({
  Bucket: process.env.AWS_S3_BUCKET,
  Key: `imports/${Date.now()}.json`,
  Body: JSON.stringify(importData)
}).promise();
```

---

## 7. TROUBLESHOOTING

### MongoDB Connection Issues
```bash
# Test connection
mongosh "mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer"
```

### Redis Connection Issues
```bash
# Check if Redis is running
redis-cli ping
# Should return: PONG

# Check on specific port
redis-cli -h localhost -p 6379 ping
```

### API Feed Issues
- Check if URLs are accessible: `curl https://jobicy.com/feed/`
- Verify XML parsing works
- Check rate limits (most feeds allow 1 req/sec)

---

## 8. API RATE LIMITS

| Feed | Limit | Reset |
|------|-------|-------|
| Jobicy | Unlimited | N/A |
| HigherEdJobs | Unlimited | N/A |
| LinkedIn | Auth required | Varies |
| Custom | As per source | As per source |

---

## 9. QUICK START CHECKLIST

- [ ] Redis running (port 6379)
- [ ] MongoDB connection verified
- [ ] `.env` file created with credentials
- [ ] Backend dependencies installed (`npm install` in server/)
- [ ] Frontend dependencies installed (`npm install` in root)
- [ ] Start backend: `npm run dev` in server/
- [ ] Start frontend: `npm run dev` in root
- [ ] Open: http://localhost:3000

---

## 10. NEXT STEPS

1. **Minimal Setup** (5 min): Just run Redis + backend + frontend
2. **Add Job Feeds** (2 min): Configure feeds in JobFetcherService
3. **Email Notifications** (10 min): Integrate SendGrid
4. **Production Deploy** (30 min): Deploy to Vercel/Render/Railway

---

## Support & Resources

- MongoDB docs: https://docs.mongodb.com/
- Redis docs: https://redis.io/documentation
- BullMQ docs: https://docs.bullmq.io/
- Express docs: https://expressjs.com/
- Next.js docs: https://nextjs.org/docs

---

**Last Updated**: 2024
**Status**: Production Ready ✅
