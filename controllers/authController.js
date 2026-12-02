import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

export const login = (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'abdulrehman@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'abdulrehman@123';

  if (email.trim().toLowerCase() !== adminEmail || password !== adminPassword) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { email: adminEmail, role: 'superadmin' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  return res.json({
    success: true,
    token,
    admin: { email: adminEmail, role: 'superadmin' },
  });
};

export const verifyMe = (req, res) => {
  return res.json({
    success: true,
    admin: req.admin,
  });
};
