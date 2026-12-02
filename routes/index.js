import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';

import authRoutes from './authRoutes.js';
import dashboardRoutes from './dashboardRoutes.js';
import memberRoutes from './memberRoutes.js';
import attendanceRoutes from './attendanceRoutes.js';
import expenseRoutes from './expenseRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import menuRoutes from './menuRoutes.js';
import reportRoutes from './reportRoutes.js';
import settingsRoutes from './settingsRoutes.js';
import systemRoutes from './systemRoutes.js';

const router = express.Router();

// Public routes
router.use('/auth', authRoutes);
router.use('/', systemRoutes);

// Protected routes (JWT required)
router.use('/dashboard', requireAuth, dashboardRoutes);
router.use('/members', requireAuth, memberRoutes);
router.use('/attendance', requireAuth, attendanceRoutes);
router.use('/expenses', requireAuth, expenseRoutes);
router.use('/payments', requireAuth, paymentRoutes);
router.use('/menu', requireAuth, menuRoutes);
router.use('/reports', requireAuth, reportRoutes);
router.use('/settings', requireAuth, settingsRoutes);

export default router;
