# Setup Guide - Full Stack Job Importer

## Prerequisites

- Node.js 18+ or 20+
- npm or yarn
- Redis (can use Docker)
- MongoDB Atlas account (already configured)
- Docker & Docker Compose (optional, for containerized setup)

## Quick Start

### 1. Clone & Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies (if separate directory)
cd ../client
npm install
```

### 2. Environment Configuration

#### Server Configuration (.env)

Create a `.env` file in the `server` directory using `.env.example` as template:

```bash
cd server
cp .env.example .env
```

**Update the following variables in `.env`:**

```env
# MongoDB Atlas Connection (Already configured)
MONGODB_URI=mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0

# Redis Configuration
REDIS_HOST=localhost          # Use 'redis' if using Docker
REDIS_PORT=6379
REDIS_PASSWORD=              # Add password if needed

# Server Settings
PORT=5000
NODE_ENV=development

# Queue Configuration (Tune based on your needs)
QUEUE_CONCURRENCY=5          # Parallel job processing
BATCH_SIZE=100               # Jobs per import batch
MAX_RETRIES=3                # Failed job retry attempts
RETRY_BACKOFF_INITIAL=1000   # Initial retry delay (ms)
RETRY_BACKOFF_MAX=30000      # Max retry delay (ms)

# API URLs
JOBICY_API_BASE=https://jobicy.com/?feed=job_feed
HIGHER_ED_JOBS_API=https://www.higheredjobs.com/rss/articleFeed.cfm

# Cron Schedule
CRON_SCHEDULE=0 * * * *      # Every hour (cron format)

# CORS
CORS_ORIGIN=http://localhost:3000,http://localhost:3001
```

### 3. Start Redis

#### Option A: Docker (Recommended)
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

#### Option B: Local Installation
```bash
# macOS
brew install redis
redis-server

# Linux
sudo apt-get install redis-server
redis-server

# Windows - use WSL or Docker
```

### 4. Start the Backend

```bash
cd server
npm run dev
```

You should see:
```
Server running on http://localhost:5000
MongoDB connected: cluster0.surpbhu.mongodb.net
Redis connected: localhost:6379
```

### 5. Start the Frontend

```bash
# In a new terminal
npm run dev
```

Frontend will be available at `http://localhost:3000`

## Docker Setup

### Using Docker Compose (All-in-one)

```bash
docker-compose up -d
```

This starts:
- MongoDB Atlas (uses your cloud instance)
- Redis container
- Express backend (port 5000)
- Next.js frontend (port 3000)

### Individual Docker Containers

```bash
# Build server image
cd server
docker build -t job-importer-server .
docker run -p 5000:5000 --env-file .env job-importer-server

# Build client image
cd client
docker build -t job-importer-client .
docker run -p 3000:3000 job-importer-client
```

## MongoDB Atlas Connection Details

Your MongoDB cluster is configured at:
- **Cluster**: Cluster0
- **Connection Method**: MongoDB Atlas
- **Database**: job-importer (auto-created on first connection)
- **User**: raghavanshu1204_db_user

### Verify Connection

1. Visit [MongoDB Atlas Console](https://cloud.mongodb.com)
2. Login to your account
3. Navigate to Cluster0
4. Check the "Databases" tab to see created collections

## Redis Configuration

### Local Redis
- Host: `localhost`
- Port: `6379`
- No authentication (default)

### Docker Redis
- Host: `redis` (if using docker-compose)
- Port: `6379`

### Redis Cloud (Optional)
If using Redis Cloud instead:
```env
REDIS_HOST=your-redis-cloud-host.com
REDIS_PORT=port-number
REDIS_PASSWORD=your-password
```

## Testing the Setup

### 1. Test MongoDB Connection
```bash
curl http://localhost:5000/health
```

Response:
```json
{
  "status": "ok",
  "mongodb": "connected",
  "redis": "connected"
}
```

### 2. Test Import Endpoint
```bash
curl -X POST http://localhost:5000/api/imports/start \
  -H "Content-Type: application/json" \
  -d '{
    "source": "jobicy",
    "url": "https://jobicy.com/?feed=job_feed",
    "batchSize": 50
  }'
```

### 3. Check Import Status
```bash
curl http://localhost:5000/api/imports/status
```

## Common Issues & Solutions

### MongoDB Connection Failed
```
Error: connect ENOTFOUND cluster0.surpbhu.mongodb.net
```
**Solution:**
- Verify internet connection
- Check IP whitelist in MongoDB Atlas (Network Access → IP Whitelist)
- Ensure username/password are correct
- Check connection string format

### Redis Connection Failed
```
Error: ECONNREFUSED localhost:6379
```
**Solution:**
- Start Redis server: `redis-server` or Docker
- Check REDIS_HOST and REDIS_PORT in .env
- Verify Redis is running: `redis-cli ping` (should return PONG)

### Port Already in Use
```
Error: listen EADDRINUSE :::5000
```
**Solution:**
- Change PORT in .env (e.g., 5001)
- Or kill the process: `lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill`

### CORS Errors
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- Add your frontend URL to CORS_ORIGIN in .env
- Format: `http://localhost:3000,http://localhost:3001` (comma-separated)

## Environment Variables Checklist

- [ ] MONGODB_URI configured
- [ ] REDIS_HOST and REDIS_PORT set
- [ ] PORT matches your needs
- [ ] CORS_ORIGIN includes your frontend URL
- [ ] QUEUE_CONCURRENCY appropriate for your workload
- [ ] NODE_ENV set to 'development' or 'production'

## Next Steps

1. Start importing jobs from Jobicy or HigherEdJobs
2. Monitor import progress in the admin dashboard
3. Review API documentation in `/docs/api.md`
4. Configure cron jobs for scheduled imports
5. Set up monitoring and alerting for production

## Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [BullMQ Documentation](https://docs.bullmq.io/)
- [Express.js Guide](https://expressjs.com/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Redis Documentation](https://redis.io/documentation)

## Production Deployment

See `/docs/deployment.md` for detailed instructions on deploying to:
- Vercel (Frontend)
- Render (Backend)
- AWS, Heroku, DigitalOcean, or other providers
