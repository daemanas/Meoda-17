# MEODA-17 Backend

Complete backend for the MEODA-17 gaming platform.

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Setup
Copy `env.example` to `.env` and configure:
```bash
cp env.example .env
```

Edit `.env` file with your values:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `RAZORPAY_KEY_ID`: Your Razorpay key ID
- `RAZORPAY_SECRET`: Your Razorpay secret

### 3. Start Server
```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 4. Frontend Setup
Serve frontend files from `../FRONTEND/` directory using any static file server.

## 📁 Project Structure
- `controllers/` - Business logic
- `models/` - Database schemas
- `routes/` - API endpoints
- `middleware/` - Authentication & error handling
- `config/` - Database configuration

## 🔗 API Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/wallet/:userId` - Get wallet balance
- `POST /api/payment/create-order` - Create payment order
- `POST /api/withdraw` - Request withdrawal
- `POST /api/friend/add` - Add friend

## 🎮 Socket Events
- `create-room` - Create game room
- `join-room` - Join game room
- `get-user-profile` - Get user profile
- `new-notification` - Real-time notifications
