import PaymentModel from '../models/paymentModel.js';
import MemberModel from '../models/memberModel.js';
import { getTodayString } from '../utils/messCalculations.js';

export const listPayments = async (req, res) => {
  try {
    const { memberId } = req.query;
    const [payments, members] = await Promise.all([
      PaymentModel.findAll(memberId),
      MemberModel.findAll(),
    ]);

    const enriched = payments.map((p) => {
      const member = members.find((m) => m.id === p.memberId);
      return {
        ...p,
        memberName: member ? member.name : 'Unknown',
        roomNumber: member ? member.roomNumber : '-',
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPayment = async (req, res) => {
  try {
    const { memberId, amount, paymentDate, paymentMethod, receiptNo, notes } = req.body;
    if (!memberId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ success: false, message: 'Valid memberId and amount are required' });
    }

    const member = await MemberModel.findById(memberId);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const saved = await PaymentModel.create({
      memberId,
      amount: Number(amount),
      paymentDate: paymentDate || getTodayString(),
      paymentMethod: paymentMethod || 'Cash',
      receiptNo: receiptNo || `REC-${Math.floor(1000 + Math.random() * 9000)}`,
      notes: notes ? String(notes).trim() : '',
    });

    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePayment = async (req, res) => {
  try {
    await PaymentModel.deleteById(req.params.id);
    res.json({ success: true, message: 'Payment record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
