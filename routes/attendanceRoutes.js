import express from 'express';
import {
  getAttendanceByDate,
  markSingleAttendance,
  markBulkAttendance,
} from '../controllers/attendanceController.js';

const router = express.Router();

router.get('/', getAttendanceByDate);
router.post('/mark', markSingleAttendance);
router.post('/bulk', markBulkAttendance);

export default router;
