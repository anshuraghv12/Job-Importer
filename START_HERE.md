# 🎯 START HERE - Your Job Importer is Ready!

## ✅ Your Setup is Pre-configured

Your MongoDB connection is already set up and ready to use:

```
MongoDB URI: mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0
```

**Location**: `server/.env` (already configured)

---

## ⚡ Get Running in 3 Steps

### Step 1: Start Redis (Required)
Choose one method:

**🐳 Docker (Easiest):**
```bash
docker run -d -p 6379:6379 redis:7-alpine
```

**💻 Local (Mac):**
```bash
brew install redis
redis-server
```

**💻 Local (Linux):**
```bash
sudo apt-get install redis-server
redis-server
```

**💻 Local (Windows):**
Use WSL or Docker, or [download from GitHub](https://github.com/microsoftarchive/redis/releases)

### Step 2: Start Backend (New Terminal)
```bash
cd server
npm install  # First time only
npm run dev
```

You should see:
```
✓ Server running on http://localhost:5000
✓ MongoDB connected: cluster0.surpbhu.mongodb.net
✓ Redis connected: localhost:6379
```

### Step 3: Start Frontend (Another New Terminal)
```bash
npm install  # First time only
npm run dev
```

Open your browser to: **http://localhost:3000**

---

## 🎨 Your Dashboard Awaits

Once frontend is running at `http://localhost:3000`, you'll see:

1. **📊 Statistics Card** - Shows job queue status
2. **▶️ Import Button** - Start importing jobs
3. **📋 History Table** - See all past imports
4. **🔄 Real-time Updates** - Watch progress live

---

## 🧪 Test It Works

### Test 1: Check Backend
```bash
curl http://localhost:5000/health
```

Should return:
```json
{
  "status": "ok",
  "mongodb": "connected",
  "redis": "connected"
}
```

### Test 2: Start an Import
Click the "Import Jobs" button in the dashboard

Or via API:
```bash
curl -X POST http://localhost:5000/api/imports/start \
  -H "Content-Type: application/json" \
  -d '{"source":"jobicy","url":"https://jobicy.com/?feed=job_feed"}'
```

### Test 3: Watch Progress
- Real-time updates in the dashboard
- Or via API:
```bash
curl http://localhost:5000/api/imports/stream
```

---

## 📚 Documentation (Read Later)

| Document | When to Read |
|----------|--------------|
| [QUICK_REFERENCE.md](QUICK_REFERENCE.md) | Quick commands & shortcuts |
| [GETTING_STARTED.md](GETTING_STARTED.md) | Detailed setup & troubleshooting |
| [docs/api.md](docs/api.md) | All API endpoints with examples |
| [docs/architecture.md](docs/architecture.md) | How the system works |
| [docs/deployment.md](docs/deployment.md) | When going to production |

---

## ❌ Something Wrong?

### Redis won't start?
```bash
# Check if it's already running
redis-cli ping

# If you get PONG, it's running
# If not, try Docker:
docker run -d -p 6379:6379 redis:7-alpine
```

### Backend won't start?
```bash
# Check MongoDB connection
curl http://localhost:5000/health

# Check logs in terminal for errors
# Make sure server/.env has MONGODB_URI configured
```

### Frontend won't start?
```bash
# Check if port 3000 is available
lsof -i :3000

# Try different port:
npm run dev -- -p 3001
```

### "Port already in use"?
```bash
# Linux/Mac - Find and kill process
lsof -i :5000 | grep LISTEN | awk '{print $2}' | xargs kill

# Windows - Use Task Manager or:
netstat -ano | findstr :5000
```

---

## 🚀 Your First Import

1. Open dashboard: **http://localhost:3000**
2. Click **"Import Jobs"** button
3. Watch the progress in real-time
4. Check history table for results
5. See jobs in database via API:
```bash
curl http://localhost:5000/api/jobs?limit=10
```

---

## 💡 Pro Tips

- **Auto-reload**: Code changes automatically reload in dev mode
- **Watch logs**: Keep terminal visible while developing
- **Browser console**: Press F12 to see frontend errors
- **API testing**: Use `curl` for testing (easier than browser)
- **Real-time stream**: Run `curl http://localhost:5000/api/imports/stream` in another terminal

---

## 🔍 Verify Everything Works

Run this script to check your setup:
```bash
node verify-setup.js
```

It will check:
- ✓ Node.js version
- ✓ npm installation
- ✓ Directory structure
- ✓ .env configuration
- ✓ MongoDB connection
- ✓ Redis running
- ✓ All necessary files

---

## 📊 What's in the Database

MongoDB will automatically create:

**Collections created:**
1. `jobs` - Stores imported jobs
2. `importlogs` - History of imports

**Indexes created automatically:**
- Job deduplication by external ID
- Fast searching by source
- Efficient timestamp queries

---

## 🔄 Typical Workflow

```
1. Click "Import Jobs" in dashboard
   ↓
2. Backend fetches jobs from Jobicy/HigherEd APIs
   ↓
3. Jobs added to Redis queue
   ↓
4. Worker processes jobs in batches
   ↓
5. Saves to MongoDB with deduplication
   ↓
6. Frontend updates in real-time via SSE
   ↓
7. History shows in import history table
```

---

## 🎯 Next Steps

### Immediately
- [x] Follow 3-step setup above
- [x] Verify it works
- [x] Test an import

### Today
- [ ] Read QUICK_REFERENCE.md for commands
- [ ] Try different import sources
- [ ] Check MongoDB Atlas for data

### This Week
- [ ] Configure job scheduling
- [ ] Read architecture docs
- [ ] Plan custom features if needed

### When Ready for Production
- [ ] Read deployment guide (docs/deployment.md)
- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Render/AWS
- [ ] Set up monitoring

---

## 📞 Help & Resources

**Quick Commands**: [QUICK_REFERENCE.md](QUICK_REFERENCE.md)

**Full Setup Guide**: [GETTING_STARTED.md](GETTING_STARTED.md)

**API Examples**: [docs/api.md](docs/api.md)

**System Design**: [docs/architecture.md](docs/architecture.md)

**Deploy to Production**: [docs/deployment.md](docs/deployment.md)

---

## ✨ What You Have

- ✅ Express.js backend with BullMQ queue
- ✅ Next.js admin dashboard with real-time updates
- ✅ MongoDB database (Atlas - cloud-based)
- ✅ Redis queue system
- ✅ API for job imports & management
- ✅ Complete documentation
- ✅ Docker setup for deployment
- ✅ Production-ready code

---

## 🎉 You're All Set!

Everything is pre-configured and ready to go. Follow the 3 steps above and you'll have a running job importer in less than 5 minutes.

**Happy importing! 🚀**

---

**Questions?** Check the relevant documentation file or the troubleshooting section above.
