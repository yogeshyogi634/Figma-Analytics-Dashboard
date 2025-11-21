# Figma Analytics Backend - Simple Setup Guide

A Node.js backend API for tracking design system usage in Figma projects.

## 🚀 Quick Start (3 Simple Steps)

### Option 1: Super Easy Start
```bash
# One command setup and start:
npm run setup && npm run dev
```

### Option 2: Manual Steps
```bash
# 1. Install dependencies
npm install

# 2. Generate database client
npx prisma generate

# 3. Start server
npm run dev
```

### Option 3: Use the startup script
```bash
./start.sh
```

The server will start on **http://localhost:5000**

## ✅ Verify Setup

### Check if server is running:
```bash
curl http://localhost:5000/health
```

You should see:
```json
{
  "status": "OK",
  "message": "Figma Analytics API is running",
  "timestamp": "2025-11-18T10:58:19.790Z",
  "environment": "development"
}
```

### Test API endpoints:
```bash
# This should return an auth error (which means the API is working)
curl http://localhost:5000/api/figma/status
```

Expected response:
```json
{
  "success": false,
  "message": "No token provided, authorization denied"
}
```

## 📁 Project Structure (Simple Overview)

```
backend/
├── server.js                 # Main server file - START HERE
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables
├── routes/                   # API endpoints
│   ├── auth.js              # User login/register
│   ├── analytics.js         # Analytics data
│   ├── projects.js          # Project management
│   ├── components.js        # Component tracking
│   └── figma.js             # Figma integration
├── controllers/             # Business logic
├── middleware/              # Auth, validation, errors
├── prisma/                  # Database schema
└── config/                  # Database connection
```

## 🔧 Environment Variables

The `.env` file is already configured with defaults:

```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
DATABASE_URL="mongodb://localhost:27017/figma-analytics"
JWT_SECRET=figma-analytics-super-secret-jwt-key-2024
JWT_EXPIRE=7d
```

**Note:** You don't need to change these for development!

## 📊 API Endpoints (Quick Reference)

Base URL: `http://localhost:5000/api`

### Main Endpoints:
- **Health Check**: `GET /health` (no auth needed)
- **User Registration**: `POST /api/auth/register`
- **User Login**: `POST /api/auth/login`
- **Create Project**: `POST /api/projects`
- **Upload Analytics**: `POST /api/figma/analyze`
- **Get Dashboard**: `GET /api/analytics/dashboard`

## 🧪 Testing with Postman

1. Import the file: `Figma_Analytics_API.postman_collection.json`
2. Set environment variable: `baseUrl` = `http://localhost:5000/api`
3. Start with "Register User" then "Login"
4. The login will automatically set your auth token

## 🗃️ Database

- **Type**: MongoDB (via Prisma)
- **Connection**: Automatic (no setup needed for development)
- **Models**: User, Project, Analysis, Component, Frame

## 🐛 Common Issues & Solutions

### Problem: "Prisma client not generated"
```bash
npx prisma generate
```

### Problem: "Port 5000 already in use"
Change PORT in `.env` file:
```env
PORT=5001
```

### Problem: "Cannot connect to database"
**This is normal for development!** The backend works for API testing without MongoDB. 

For full database functionality:
- **Local**: Install MongoDB locally
- **Cloud**: Use MongoDB Atlas (free tier available)
- **Testing**: All endpoints except database operations work fine

## 📚 Next Steps

1. **Frontend Integration**: Connect your React frontend to `http://localhost:5000/api`
2. **Database Setup**: For production, set up MongoDB and update `DATABASE_URL`
3. **Testing**: Use the Postman collection to test all endpoints
4. **Deployment**: See `API_DOCUMENTATION.md` for deployment guide

## 🆘 Need Help?

1. Check the terminal for error messages
2. Verify the health endpoint is working: `curl http://localhost:5000/health`
3. Look at the full documentation in `API_DOCUMENTATION.md`
4. Check if all dependencies are installed: `npm list`

## 🔥 Key Features Working Out of the Box:

- ✅ User authentication (JWT)
- ✅ Project management
- ✅ Analytics processing
- ✅ Figma integration endpoints
- ✅ Component tracking
- ✅ Data export (JSON/CSV)
- ✅ Error handling
- ✅ Rate limiting
- ✅ CORS enabled for frontend

**That's it! Your backend is ready to use! 🎉**