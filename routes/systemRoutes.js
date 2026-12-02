import express from 'express';
import {
  getHealth,
  getFirebaseStatus,
  resetDemoData,
} from '../controllers/systemController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/health', getHealth);
router.get('/firebase-status', getFirebaseStatus);
router.post('/reset-demo', requireAuth, resetDemoData);

export default router;
