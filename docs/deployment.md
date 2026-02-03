# Deployment Guide

Complete instructions for deploying the Job Importer application to production environments.

## Table of Contents
1. [Docker Deployment](#docker-deployment)
2. [Vercel Deployment (Frontend)](#vercel-deployment-frontend)
3. [Render Deployment (Backend)](#render-deployment-backend)
4. [Production Configuration](#production-configuration)
5. [Monitoring & Maintenance](#monitoring--maintenance)

## Docker Deployment

### Prerequisites
- Docker & Docker Compose installed
- MongoDB Atlas account (or self-hosted MongoDB)
- Redis Cloud account (or self-hosted Redis)
- Git repository with code

### Step 1: Prepare Environment Files

**server/.env (production)**
```bash
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/job-importer
REDIS_HOST=your-redis-host.redis.cloud.com
REDIS_PORT=12345
REDIS_PASSWORD=your-redis-password

PORT=5000
NODE_ENV=production
QUEUE_CONCURRENCY=10
BATCH_SIZE=100
MAX_RETRIES=3
CORS_ORIGIN=https://yourdomain.com
```

**client/.env.production**
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Step 2: Build and Deploy with Docker

```bash
# Build production images
docker build -t job-importer-server:latest ./server
docker build -t job-importer-client:latest ./client

# Tag for registry (e.g., Docker Hub or AWS ECR)
docker tag job-importer-server:latest yourregistry/job-importer-server:latest
docker tag job-importer-client:latest yourregistry/job-importer-client:latest

# Push to registry
docker push yourregistry/job-importer-server:latest
docker push yourregistry/job-importer-client:latest

# Deploy using Docker Compose (on your server)
docker-compose -f docker-compose.yml pull
docker-compose -f docker-compose.yml up -d
```

### Step 3: Verify Deployment

```bash
# Check services are running
docker-compose ps

# View logs
docker-compose logs -f server
docker-compose logs -f worker
docker-compose logs -f client

# Test API health
curl http://localhost:5000/health

# Test UI
open http://localhost:3000
```

## Vercel Deployment (Frontend)

### Step 1: Push Code to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/yourusername/job-importer.git
git push -u origin main
```

### Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the root directory: `/client`
5. Click "Deploy"

### Step 3: Set Environment Variables

1. Go to Project Settings → Environment Variables
2. Add:
   ```
   NEXT_PUBLIC_API_URL=https://api.yourdomain.com
   ```
3. Redeploy

### Step 4: Configure Custom Domain

1. Go to Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

## Render Deployment (Backend)

### Deploying the API Server

#### Step 1: Create Web Service

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Select the repository and choose "Deploy"

#### Step 2: Configure Service

**Service Settings:**
- Name: `job-importer-api`
- Environment: `Docker`
- Region: Choose closest to your users
- Scaling:
  - Plan: `Standard` (or higher for production)
  - Auto-scaling: Enable

**Build Command:**
```bash
cd server && npm install && npm run build
```

**Start Command:**
```bash
npm start
```

#### Step 3: Add Environment Variables

In Render dashboard:
```
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/job-importer
REDIS_HOST=your-redis-host.redis.cloud.com
REDIS_PORT=12345
REDIS_PASSWORD=your-redis-password
PORT=5000
NODE_ENV=production
QUEUE_CONCURRENCY=5
CORS_ORIGIN=https://yourdomain.com
```

#### Step 4: Deploy

1. Click "Create Web Service"
2. Render will automatically deploy from your main branch

### Deploying the Worker Process

#### Step 1: Create Cron Job Service

1. Click "New +" → "Background Worker"
2. Connect the same GitHub repository
3. Select the repository

#### Step 2: Configure Worker

**Build Command:**
```bash
cd server && npm install && npm run build
```

**Start Command:**
```bash
npm run worker:prod
```

#### Step 3: Add Same Environment Variables

Copy the environment variables from the API service to ensure consistency.

#### Step 4: Deploy

1. Click "Create Background Worker"
2. Render will start processing queue jobs

## Production Configuration

### MongoDB Atlas Setup

1. Create cluster: https://cloud.mongodb.com
2. Create database user with strong password
3. Whitelist your Render/Docker deployment IPs
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`
5. Create indexes:

```javascript
// In MongoDB shell or Atlas UI
use job-importer;

// Create compound unique index on jobs
db.jobs.createIndex({ externalId: 1, source: 1 }, { unique: true });

// Create other indexes
db.jobs.createIndex({ title: 1 });
db.jobs.createIndex({ category: 1 });
db.jobs.createIndex({ source: 1 });
db.jobs.createIndex({ company: 1 });
db.jobs.createIndex({ createdAt: -1 });

// Import logs indexes
db.importlogs.createIndex({ timestamp: -1 });
db.importlogs.createIndex({ source: 1 });
db.importlogs.createIndex({ status: 1 });
db.importlogs.createIndex({ importId: 1 }, { unique: true });
```

### Redis Cloud Setup

1. Create cluster: https://redis.com/try-free/
2. Choose region close to your MongoDB
3. Get connection details:
   - Host: `xxx.redis.cloud.com`
   - Port: `xxxxx`
   - Password: `xxxxx`

### SSL/TLS Certificates

**For Vercel:** Automatic (provided by Vercel)

**For Render:** Automatic (provided by Render)

**For Self-hosted:** Use Let's Encrypt with Certbot
```bash
sudo certbot certonly --standalone -d yourdomain.com
```

## Monitoring & Maintenance

### Application Monitoring

#### Health Checks
```bash
# Check API health
curl https://api.yourdomain.com/health

# Check if SSE is working
curl https://api.yourdomain.com/api/import/sse
```

#### Key Metrics to Monitor

1. **API Response Time**
   - Track in: Vercel Analytics or Render Metrics
   - Target: < 500ms

2. **Queue Depth**
   - Monitor via: `GET /api/import/stats`
   - Alert if: waiting jobs > 1000

3. **Error Rate**
   - Track in: Server logs
   - Alert if: > 5% of jobs failing

4. **Worker Health**
   - Monitor: Active job count
   - Alert if: Worker not processing for 5+ min

### Database Maintenance

#### Backup Strategy

**MongoDB Atlas:**
- Automatic daily backups (included)
- Export snapshots weekly:

```bash
# Export jobs collection
mongoexport \
  --uri "mongodb+srv://user:pass@cluster.mongodb.net/job-importer" \
  --collection jobs \
  --out jobs_backup_$(date +%Y%m%d).json
```

**Manual Backup Script:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump \
  --uri="mongodb+srv://user:pass@cluster.mongodb.net/job-importer" \
  --out="backups/dump_${DATE}"

# Compress and upload to S3
tar -czf backups/dump_${DATE}.tar.gz backups/dump_${DATE}
aws s3 cp backups/dump_${DATE}.tar.gz s3://your-backup-bucket/
```

#### Index Management

Monitor index usage:
```javascript
// Check indexes
db.jobs.getIndexes()

// Monitor slow queries (MongoDB Atlas UI)
// Look for queries without index coverage
```

#### Archiving Old Data

Archive import logs older than 6 months:
```javascript
db.importlogs.deleteMany({
  timestamp: { $lt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000) }
})
```

### Scaling in Production

#### When to Scale Up

1. **API Response Time > 1000ms**
   - Solution: Increase Render plan or add load balancer

2. **Queue Depth > 5000 jobs**
   - Solution: Deploy more worker instances
   - Increase QUEUE_CONCURRENCY

3. **Database Slow Queries**
   - Solution: Add read replicas
   - Optimize indexes

#### Horizontal Scaling

**Multiple Workers:**
```bash
# On Render, create multiple "Background Worker" services
# Each will process from the same queue independently
```

**Load Balancing:**
```bash
# Use Render's built-in load balancing
# or add Nginx/HAProxy in front
```

### Logging & Alerts

#### Structured Logging

Add to server index.ts:
```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});
```

#### Alert Rules

Set up alerts in Render/Vercel for:

1. **API Errors**: Alert if error rate > 5%
2. **Worker Issues**: Alert if no jobs processed in 10 min
3. **Queue Overflow**: Alert if waiting > 10,000 jobs
4. **Database Issues**: Alert on connection errors

### Disaster Recovery

#### Recovery Procedures

**If API is Down:**
1. Check Render logs for errors
2. Verify MongoDB/Redis connectivity
3. Restart service: Render → Manual Restart
4. Check environment variables are correct

**If Worker is Down:**
1. Restart worker on Render
2. Check logs for errors
3. Verify queue jobs exist in Redis
4. Process will auto-resume from queue

**If Data is Corrupted:**
1. Stop workers immediately
2. Restore from MongoDB backup
3. Clear Redis queue if needed
4. Restart services

### Cost Optimization

**MongoDB Atlas:**
- Start with M0 free tier
- Scale to M2/M5 as data grows
- Use auto-scaling for predictable costs

**Redis:**
- Start with free tier
- Upgrade to paid for production SLA
- Monitor memory usage

**Vercel:**
- Pay-as-you-go model
- Typical cost: $0-20/month for this app
- Edge config adds minimal cost

**Render:**
- Free tier: Limited resources
- Paid: $7-25/month for stable deployment
- Background workers: Additional cost

### Scheduled Maintenance

**Weekly Tasks:**
- Review error logs
- Check queue depth
- Verify backups completed

**Monthly Tasks:**
- Analyze performance metrics
- Plan capacity for growth
- Update dependencies

**Quarterly Tasks:**
- Security audit
- Database optimization
- Archive old logs

## Troubleshooting Production Issues

### Common Issues & Solutions

**Issue: API timing out**
```
Solution: 
1. Check MongoDB connection
2. Increase Render plan
3. Add caching layer (Redis)
```

**Issue: Workers not processing**
```
Solution:
1. Verify Redis connectivity
2. Check worker logs
3. Restart worker service
4. Verify queue has jobs
```

**Issue: High memory usage**
```
Solution:
1. Reduce QUEUE_CONCURRENCY
2. Check for memory leaks
3. Enable Node.js heap snapshots
4. Analyze with clinic.js
```

**Issue: Database query slow**
```
Solution:
1. Check MongoDB Atlas metrics
2. Verify indexes exist
3. Run explain() on slow queries
4. Consider adding read replicas
```

## Security Checklist

- [ ] All environment variables set
- [ ] CORS_ORIGIN restricted to your domain
- [ ] MongoDB password strong (20+ chars)
- [ ] Redis password set and strong
- [ ] SSL/TLS enabled (HTTPS only)
- [ ] Backups automated and tested
- [ ] Logs monitored for suspicious activity
- [ ] Rate limiting configured
- [ ] Database access restricted by IP
- [ ] Regular security updates applied

## Support

For deployment issues:
1. Check Render/Vercel logs
2. Review server error logs
3. Verify environment variables
4. Check MongoDB Atlas status
5. Verify Redis Cloud connectivity
6. Contact support with logs attached
