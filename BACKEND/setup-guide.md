# 🚀 MEODA-17 Backend Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- Code editor (VS Code recommended)

## Step 1: Install Dependencies
```bash
cd "BACKEND"
npm install
```

## Step 2: Environment Setup
```bash
# Copy environment template
cp env.example .env

# Edit .env file with your values
```

### Required Environment Variables:
```env
# Database (Choose one)
MONGO_URI=mongodb://localhost:27017/meoda17
# OR for MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/meoda17

# JWT Secret (any random string)
JWT_SECRET=my_super_secret_key_12345

# Razorpay (get from razorpay.com)
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_SECRET=your_razorpay_secret

# Server
PORT=5000
NODE_ENV=development
```

## Step 3: Database Setup

### Option A: Local MongoDB
```bash
# Install MongoDB locally
# Start MongoDB service
mongod
```

### Option B: MongoDB Atlas (Cloud)
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create free cluster
3. Get connection string
4. Add to .env file

## Step 4: Start Backend Server
```bash
# Development mode (auto-restart)
npm run dev

# Production mode
npm start
```

### Success Indicators:
```
✅ MongoDB Connected: localhost
🚀 Server is running on port 5000
🎮 User connected: [socket-id]
```

## Step 5: Frontend Setup
```bash
cd "FRONTEND"

# Option 1: Python server
python -m http.server 3000

# Option 2: Node.js serve
npx serve .

# Option 3: VS Code Live Server
# Install "Live Server" extension and right-click index.html
```

## Step 6: Test Connection
1. Backend: http://localhost:5000 → "🎉 MEODA-17 Backend is Running"
2. Frontend: http://localhost:3000 → MEODA-17 app
3. Test API: Frontend-এ "Add Money" click → Backend API call

## Troubleshooting

### Error: "Cannot find module"
```bash
npm install
```

### Error: "MONGO_URI is not defined"
- Check .env file exists
- Verify environment variables

### Error: "MongoDB Connection Error"
- Start MongoDB service
- Check connection string

### Error: "CORS policy"
- Ensure both servers running
- Check same domain serving

## API Testing
```bash
# Test backend health
curl http://localhost:5000

# Test API endpoints
curl http://localhost:5000/api/auth/register
```

## Socket.io Testing
- Open browser console
- Check for socket connection messages
- Test real-time features 