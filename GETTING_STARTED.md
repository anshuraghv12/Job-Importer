# Getting Started with Job Importer

## 📋 Quick Reference

Your MongoDB is already configured and ready to use!

```
Connection String: mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0
Database: job-importer
Cluster: Cluster0
```

## ⚡ Quick Start (5 minutes)

### Step 1: Clone Repository
```bash
git clone <your-repo>
cd job-importer
```

### Step 2: Run Setup Script
**macOS/Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

**Windows:**
```bash
setup.bat
```

### Step 3: Start Redis
Choose one:

**Docker (Recommended):**
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

**Locally:**
```bash
redis-server
```

### Step 4: Start Backend
```bash
cd server
npm run dev
```

Backend will run on `http://localhost:5000`

### Step 5: Start Frontend (New Terminal)
```bash
npm run dev
```

Frontend will run on `http://localhost:3000`

### Step 6: Access Dashboard
Open `http://localhost:3000` in your browser

---

## 📂 Project Structure

```
job-importer/
├── server/                 # Express.js backend
│   ├── src/
│   │   ├── models/        # MongoDB schemas (Job, ImportLog)
│   │   ├── services/      # Business logic (Import, Queue, Fetch)
│   │   ├── routes/        # API endpoints
│   │   ├── config/        # Database & Redis config
│   │   ├── utils/         # Helper functions
│   │   ├── worker.ts      # Queue worker process
│   │   └── index.ts       # Express server
│   ├── package.json
│   ├── tsconfig.json
│   ├── .env.example       # Environment template
│   ├── Dockerfile         # Docker config
│   └── .gitignore
│
├── app/                    # Next.js frontend
│   ├── page.tsx           # Main dashboard
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   └── components/        # React components
│
├── components/            # Shared components
│   ├── ImportButton.tsx   # Start import button
│   ├── ImportHistory.tsx  # History table with SSE
│   └── StatsCard.tsx      # Statistics display
│
├── lib/
│   └── api-client.ts      # API utilities
│
├── docs/
│   ├── setup.md          # Detailed setup guide
│   ├── architecture.md   # System design
│   ├── api.md            # API documentation
│   └── deployment.md     # Production deployment
│
├── docker-compose.yml     # Multi-container setup
├── setup.sh              # Linux/macOS setup
├── setup.bat             # Windows setup
├── README.md             # Main documentation
└── GETTING_STARTED.md    # This file
```

---

## 🔧 Configuration

### Environment Variables (.env)

All variables are in `server/.env.example`. Key ones:

**Required:**
```env
# Already configured for you:
MONGODB_URI=mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0

# Configure based on your setup:
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

**Optional (with defaults):**
```env
QUEUE_CONCURRENCY=5           # How many jobs to process in parallel
BATCH_SIZE=100                # Jobs per import batch
MAX_RETRIES=3                 # Retry failed jobs
RETRY_BACKOFF_INITIAL=1000    # Initial retry delay (ms)
RETRY_BACKOFF_MAX=30000       # Max retry delay (ms)
CRON_SCHEDULE=0 * * * *       # Every hour (cron format)
```

---

## 🚀 API Endpoints

### Health Check
```bash
GET /health
```
Returns: `{ status: "ok", mongodb: "connected", redis: "connected" }`

### Start Import
```bash
POST /api/imports/start
Content-Type: application/json

{
  "source": "jobicy|higherEd",
  "url": "https://jobicy.com/?feed=job_feed",
  "batchSize": 50
}
```

### Get Import Status
```bash
GET /api/imports/status
```
Returns: Active jobs count, queue status, last import time

### Get Import History
```bash
GET /api/imports/history?skip=0&limit=10
```
Returns: Paginated list of past imports

### Get Jobs (with filters)
```bash
GET /api/jobs?skip=0&limit=20&source=jobicy&status=active
```

### Real-time Updates (SSE)
```bash
GET /api/imports/stream
```
Returns: Server-Sent Events stream with real-time progress

---

## 🧪 Testing

### Test MongoDB Connection
```bash
curl http://localhost:5000/health
```

### Start an Import
```bash
curl -X POST http://localhost:5000/api/imports/start \
  -H "Content-Type: application/json" \
  -d '{
    "source": "jobicy",
    "url": "https://jobicy.com/?feed=job_feed",
    "batchSize": 50
  }'
```

### Monitor Progress (in another terminal)
```bash
curl http://localhost:5000/api/imports/stream
```

---

## ❌ Troubleshooting

### "MongoDB connection failed"
- Verify internet connection
- Check MongoDB Atlas IP Whitelist: https://cloud.mongodb.com → Network Access
- Verify credentials in connection string
- Try copying the connection string fresh from MongoDB Atlas

### "Redis connection refused"
- Make sure Redis is running: `redis-cli ping` (should say PONG)
- For Docker: `docker ps` (check if redis container is running)
- Change REDIS_HOST/PORT in .env if needed

### "Port 5000/3000 already in use"
- Change PORT in `.env` (e.g., 5001)
- Or kill process: `lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill`

### "CORS error in browser"
- Add frontend URL to CORS_ORIGIN in `.env`
- Restart backend after changing

### "Jobs not importing"
- Check backend logs for errors
- Verify API URLs (JOBICY_API_BASE, HIGHER_ED_JOBS_API)
- Check MongoDB Atlas connection is active
- Verify Redis is running

---

## 📚 Documentation

| Document | Purpose |
|----------|---------|
| [`docs/setup.md`](docs/setup.md) | Detailed setup instructions |
| [`docs/architecture.md`](docs/architecture.md) | System design & data flow |
| [`docs/api.md`](docs/api.md) | Complete API reference |
| [`docs/deployment.md`](docs/deployment.md) | Production deployment guide |
| [`README.md`](README.md) | Overview & features |

---

## 🌐 Services

### Frontend (Next.js)
- **URL**: http://localhost:3000
- **Features**: Admin dashboard, real-time stats, history tracking
- **Command**: `npm run dev`

### Backend (Express.js)
- **URL**: http://localhost:5000
- **Features**: API endpoints, job processing, queue management
- **Command**: `cd server && npm run dev`

### Database (MongoDB Atlas)
- **Type**: Cloud MongoDB
- **Status**: Already configured
- **Access**: Through connection string

### Cache/Queue (Redis)
- **Purpose**: Job queue, real-time data
- **Requirement**: Must be running
- **Start**: `redis-server` or Docker

---

## 💻 Development Workflow

### 1. Make Changes
Edit files in your editor (VSCode, WebStorm, etc.)

### 2. Auto-reload
Both frontend and backend have auto-reload on save

### 3. Check Logs
- Backend: Check terminal running `npm run dev`
- Frontend: Check browser console (F12)

### 4. Test API
Use curl or Postman to test endpoints

### 5. Commit & Push
```bash
git add .
git commit -m "Feature description"
git push origin main
```

---

## 🚀 Deployment

See [`docs/deployment.md`](docs/deployment.md) for:
- **Vercel** (Frontend)
- **Render** (Backend)
- **AWS**, Heroku, DigitalOcean
- **Docker** (Self-hosted)

Quick command for Docker:
```bash
docker-compose up -d
```

---

## 📊 Monitoring

### Queue Status
```bash
curl http://localhost:5000/api/imports/status
```

### Job Statistics
```bash
curl http://localhost:5000/api/jobs?skip=0&limit=1
```

### Real-time Stream
```bash
curl http://localhost:5000/api/imports/stream
```

---

## 🆘 Support

### Check Logs
- Backend: Terminal output
- Frontend: Browser console (F12)
- MongoDB: https://cloud.mongodb.com → Activity

### Common Issues
See Troubleshooting section above

### Documentation
Read relevant docs files in `/docs/`

---

## 📝 Next Steps

1. ✅ Run setup script
2. ✅ Start Redis
3. ✅ Start backend
4. ✅ Start frontend
5. 📊 Access dashboard at http://localhost:3000
6. ➕ Start first import
7. 📖 Read architecture docs to understand the system
8. 🚀 Configure for production (see deployment.md)

---

**You're all set! 🎉 Start importing jobs!**

For questions, check the documentation files or review the error messages carefully.
