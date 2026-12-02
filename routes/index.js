import express from 'express';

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

router.use('/', systemRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/members', memberRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/expenses', expenseRoutes);
router.use('/payments', paymentRoutes);
router.use('/menu', menuRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingsRoutes);

export default router;
