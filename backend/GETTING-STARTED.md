# 🚀 Getting Started - 30 Second Setup

## TL;DR - Start Backend Now

```bash
cd backend
npm run setup && npm run dev
```

**Done!** Your backend is running at: http://localhost:5000

## ✅ Is it working?

Open this in your browser: **http://localhost:5000/health**

You should see:
```json
{"status":"OK","message":"Figma Analytics API is running",...}
```

## 🧪 Test API

```bash
# Test endpoint (should show auth error - that's good!)
curl http://localhost:5000/api/figma/status
```

## 📱 Use with Postman

1. Import: `Figma_Analytics_API.postman_collection.json`
2. Set `baseUrl` = `http://localhost:5000/api`
3. Test "Register User" → "Login" → other endpoints

## 🎯 Main Features Ready (No Auth Required!)

- ✅ **Projects** (`/api/projects/*`)
- ✅ **Analytics** (`/api/analytics/*`)
- ✅ **Figma integration** (`/api/figma/*`)
- ✅ **Components** (`/api/components/*`)
- ✅ **Test endpoints** (`/api/test/*`)

## 🔧 If something breaks:

1. **Port busy?** → Change `PORT=5001` in `.env`
2. **Dependencies?** → Run `npm install`
3. **Prisma error?** → Run `npx prisma generate`

## 💡 No MongoDB? No Problem!

The backend runs fine without MongoDB for API testing. Database errors are normal in development mode.

---

**Need more details?** See `README-SIMPLE.md`

**Your backend is ready! 🎉**