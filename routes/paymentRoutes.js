import express from 'express';
import {
  listPayments,
  createPayment,
  deletePayment,
} from '../controllers/paymentController.js';

const router = express.Router();

router.get('/', listPayments);
router.post('/', createPayment);
router.delete('/:id', deletePayment);

export default router;
