

// middlewares/authMiddleware.js

// const jwt = require('jsonwebtoken');

// const authenticateToken = (req, res, next) => {
//   const authHeader = req.headers['authorization'];
//   const token = authHeader && authHeader.split(' ')[1]; // Format: "Bearer TOKEN"

//   if (!token) return res.status(401).json({ message: 'Access denied. Token missing.' });

//   jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
//     if (err) return res.status(403).json({ message: 'Invalid token.' });
//     req.user = user;
//     next();
//   });
// };

// module.exports = authenticateToken;



// middlewares/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware: Verify Token
const verifyToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Format: Bearer <token>
    if (!token) return res.status(401).json({ message: 'Access Denied. No token provided.' });

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.status(401).json({ message: 'Invalid Token - User not found' });

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or Expired Token', error: error.message });
  }
};

// Middleware: Admin Check (optional future use)
const isAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Access Denied. Admins only.' });
  }
  next();
};

module.exports = {
  verifyToken,
  isAdmin, // optional: use when needed
};




// const jwt = require('jsonwebtoken');
// const User = require('../models/User');

// // Token verify middleware
// const verifyToken = async (req, res, next) => {
//   try {
//     const authHeader = req.headers['authorization'];
//     const token = authHeader && authHeader.split(' ')[1];

//     if (!token) {
//       return res.status(401).json({ message: 'Access denied. Token missing.' });
//     }

//     const decoded = jwt.verify(token, process.env.JWT_SECRET);
//     const user = await User.findById(decoded.id).select('-password');

//     if (!user) {
//       return res.status(401).json({ message: 'Invalid token. User not found.' });
//     }

//     req.user = user;
//     next();
//   } catch (err) {
//     return res.status(401).json({ message: 'Invalid or expired token.' });
//   }
// };

// module.exports = { verifyToken };