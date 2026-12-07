// Express server with Socket.io integration



// server.js

const express = require('express');
const dotenv = require('dotenv');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const socketIO = require('socket.io');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const transactionRoutes = require('./routes/transactionRoutes');
const gameRoutes = require('./routes/gameRoutes');
const initGameSocket = require('./controllers/gameSocket');
const errorHandler = require('./middleware/errorHandler');
const walletRoutes = require('./routes/walletRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const withdrawRoutes = require('./routes/withdrawRoutes');
const friendRoutes = require('./routes/friendRoutes');


dotenv.config();

// Set default environment variables if not provided
process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/meoda17';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_here_change_this_in_production';
process.env.RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_your_razorpay_key_id';
process.env.RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'your_razorpay_secret_key';

connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: '*',
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/withdraw', withdrawRoutes);
app.use('/api/friend', friendRoutes);
app.use(errorHandler);

// Game socket logic
initGameSocket(io);

// Default route
app.get('/', (req, res) => {
  res.send('🎉 MEODA-17 Backend is Running');
});

// app.get('/', (req, res) => {
//     res.sendFile(path.join(__dirname, 'FRONTEND/index.html'));
// });

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
});