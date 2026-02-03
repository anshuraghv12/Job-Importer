# Quick Reference Card

## 🎯 Your MongoDB Connection

```
URI: mongodb+srv://raghavanshu1204_db_user:ps49kfwjMBqUcjO5@cluster0.surpbhu.mongodb.net/job-importer?appName=Cluster0
Database: job-importer
User: raghavanshu1204_db_user
Cluster: Cluster0
```

✅ **Already configured in**: `server/.env`

---

## ⚡ 30-Second Startup

```bash
# Terminal 1: Start Redis
docker run -d -p 6379:6379 redis:7-alpine

# Terminal 2: Start Backend
cd server && npm run dev

# Terminal 3: Start Frontend
npm run dev

# Open: http://localhost:3000
```

---

## 🔑 Key Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 3000 | http://localhost:3000 |
| Backend | 5000 | http://localhost:5000 |
| Redis | 6379 | localhost |
| MongoDB | Cloud | cluster0.surpbhu.mongodb.net |

---

## 📁 Important Files

| File | Purpose |
|------|---------|
| `server/.env` | Backend configuration |
| `server/src/index.ts` | Express server entry |
| `app/page.tsx` | Main dashboard |
| `docs/api.md` | All API endpoints |
| `GETTING_STARTED.md` | Full setup guide |

---

## 🔌 Critical Environment Variables

```env
# MongoDB (ALREADY SET)
MONGODB_URI=mongodb+srv://...

# Redis (CONFIGURE)
REDIS_HOST=localhost
REDIS_PORT=6379

# Server
PORT=5000
NODE_ENV=development

# Frontend Access
CORS_ORIGIN=http://localhost:3000
```

---

## 📡 Essential API Calls

**Health Check:**
```bash
curl http://localhost:5000/health
```

**Start Import:**
```bash
curl -X POST http://localhost:5000/api/imports/start \
  -H "Content-Type: application/json" \
  -d '{"source":"jobicy","url":"https://jobicy.com/?feed=job_feed"}'
```

**Get History:**
```bash
curl http://localhost:5000/api/imports/history
```

**Real-time Stream:**
```bash
curl http://localhost:5000/api/imports/stream
```

---

## ✅ Pre-flight Checklist

- [ ] Node.js 18+ installed
- [ ] MongoDB connection string verified
- [ ] Redis running (local or Docker)
- [ ] Port 3000 & 5000 available
- [ ] Internet connection (for APIs)
- [ ] `.env` file configured
- [ ] Dependencies installed (`npm install`)

---

## 🚨 If Something Breaks

1. **Check MongoDB**: Is Cluster0 accessible?
2. **Check Redis**: Is it running? (`redis-cli ping`)
3. **Check Ports**: Use `lsof -i :5000` / `lsof -i :3000`
4. **Check Logs**: Terminal output of `npm run dev`
5. **Check Errors**: Browser console (F12)

---

## 📚 Documentation Map

```
GETTING_STARTED.md ← You are here
├── docs/setup.md ← Detailed installation
├── docs/api.md ← API endpoints reference
├── docs/architecture.md ← System design
└── docs/deployment.md ← Production setup
```

---

## 🎯 Common Tasks

**View all imports:**
```bash
curl http://localhost:5000/api/imports/history?limit=100
```

**Filter jobs by source:**
```bash
curl "http://localhost:5000/api/jobs?source=jobicy"
```

**Check queue status:**
```bash
curl http://localhost:5000/api/imports/status
```

**Restart backend:**
```bash
cd server && npm run dev
```

---

## 🐳 Docker Quick Commands

```bash
# Start Redis
docker run -d -p 6379:6379 redis:7-alpine

# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View logs
docker-compose logs -f
```

---

## 🔄 Development Cycle

1. Make code changes
2. Files auto-reload (hot reload)
3. Check browser/terminal for errors
4. Test with API calls
5. Commit changes

---

## 💡 Pro Tips

- Keep terminal output visible for debugging
- Use `curl` for API testing (easier than browser)
- Check MongoDB Atlas for actual data
- Redis CLI: `redis-cli` → `KEYS *` → `GET <key>`
- Environment changes require server restart

---

## 🆘 Emergency Contacts

If stuck:
1. Check `GETTING_STARTED.md` troubleshooting
2. Read relevant file in `docs/`
3. Check actual error messages carefully
4. Verify MongoDB connection is active
5. Ensure Redis is running

---

**Version**: 1.0  
**Last Updated**: 2026-02-03  
**Status**: Production Ready ✅
