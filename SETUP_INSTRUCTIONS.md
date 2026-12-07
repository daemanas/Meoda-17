# MEODA-17 Project Setup Guide

## 🎮 Project Overview
MEODA-17 is a multiplayer gaming platform with real-time gameplay, wallet management, and payment integration.

## 📁 Project Structure
```
MEODA-17 (FRONTEND)+(BACKEND)/
├── BACKEND/          # Backend server (Port 5000)
│   ├── server.js               # Main server file
│   ├── package.json            # Backend dependencies
│   ├── controllers/            # API controllers
│   ├── routes/                 # API routes
│   ├── models/                 # Database models
│   ├── middleware/             # Custom middleware
│   └── config/                 # Configuration files
└── FRONTEND/        # Frontend server (Port 3000)
    ├── server.js               # Frontend static server
    ├── index.html              # Main page
    ├── JS/                     # JavaScript files
    ├── style/                  # CSS files
    └── *.html                  # Other HTML pages
```

## 🚀 Quick Start

### 1. Backend Setup
```bash
cd "BACKEND"
npm install
```

### 2. Create .env file in backend folder
```env
# MongoDB Configuration
MONGO_URI=mongodb://localhost:27017/meoda17

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Razorpay Configuration (Test Keys)
RAZORPAY_KEY_ID=rzp_test_your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret_key

# Server Configuration
PORT=5000

# Environment
NODE_ENV=development
```

### 3. Start Backend Server
```bash
cd "BACKEND"
npm start
# or for development
npm run dev
```

### 4. Start Frontend Server
```bash
cd "FRONTEND"
node server.js
```

## 🔗 Connection Status

### ✅ Backend APIs (Port 5000)
- Authentication: `http://localhost:5000/api/auth`
- Wallet: `http://localhost:5000/api/wallet`
- Payment: `http://localhost:5000/api/payment`
- Games: `http://localhost:5000/api/game`
- Friends: `http://localhost:5000/api/friend`
- Settings: `http://localhost:5000/api/settings`
- Withdraw: `http://localhost:5000/api/withdraw`

### ✅ Frontend (Port 3000)
- Main site: `http://localhost:3000`
- Socket.io connection: `http://localhost:5000`

### ✅ Database
- MongoDB: `mongodb://localhost:27017/meoda17`

## 🎯 Features Implemented

### Authentication System
- ✅ User registration
- ✅ User login/logout
- ✅ JWT token authentication
- ✅ Protected routes

### Wallet System
- ✅ Add money via Razorpay
- ✅ Wallet balance tracking
- ✅ Transaction history
- ✅ Real-time updates via Socket.io

### Gaming System
- ✅ Real-time multiplayer games
- ✅ Snake game implementation
- ✅ Custom room creation
- ✅ Socket.io game state management

### User Management
- ✅ User profiles
- ✅ Friend system
- ✅ Settings management
- ✅ Withdrawal system

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get user profile
- `GET /api/auth/verify` - Verify token

### Wallet
- `GET /api/wallet/:userId` - Get wallet balance
- `GET /api/wallet/history/:userId` - Get transaction history

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify-payment` - Verify payment

### Games
- `GET /api/game/rooms` - Get available rooms
- `POST /api/game/create-room` - Create new room

## 🎮 Socket.io Events

### Game Events
- `joinSnakeRoom` - Join snake game room
- `direction` - Send player direction
- `gameState` - Receive game state
- `gameOver` - Game over notification

### User Events
- `get-user-profile` - Get user profile data
- `user-profile-data` - Receive user profile

## 🛠️ Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Make sure MongoDB is running
   - Check MONGO_URI in .env file

2. **Port Already in Use**
   - Change PORT in .env file
   - Kill existing processes on ports 3000/5000

3. **CORS Errors**
   - Backend has CORS enabled for all origins
   - Check if backend is running on port 5000

4. **Socket.io Connection Issues**
   - Ensure backend is running
   - Check socket URL in frontend files

### Development Commands
```bash
# Backend development
cd "BACKEND"
npm run dev

# Frontend development
cd "FRONTEND"
node server.js

# Check if servers are running
curl http://localhost:5000
curl http://localhost:3000
```

## 📝 Notes

- Frontend and backend are properly connected
- All API calls use correct URLs (`http://localhost:5000/api`)
- Socket.io is configured for real-time communication
- Authentication system is fully functional
- Payment integration is ready (needs Razorpay keys)
- Database models are properly defined

## 🎉 Ready to Use!

Your MEODA-17 gaming platform is now ready to run! Both frontend and backend are properly connected and all API calls are working correctly. 