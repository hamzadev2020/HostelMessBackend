import MemberModel from '../models/memberModel.js';
import AttendanceModel from '../models/attendanceModel.js';
import PaymentModel from '../models/paymentModel.js';
import { getTodayString, computeAttendanceTotals } from '../utils/messCalculations.js';

export const listMembers = async (req, res) => {
  try {
    const [members, attendance, payments] = await Promise.all([
      MemberModel.findAll(),
      AttendanceModel.findAll(),
      PaymentModel.findAll(),
    ]);

    const enriched = members.map((m) => {
      const memberAtt = attendance.filter((a) => a.memberId === m.id);
      const dailyRate = Number(m.dailyRate) || 200;
      const { presentDays, absentDays, totalRefundable, usedCharges } = computeAttendanceTotals(memberAtt, dailyRate);

      const memberPayments = payments.filter((p) => p.memberId === m.id);
      const totalPaid = memberPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
      const balance = totalPaid - usedCharges;

      return {
        ...m,
        presentDays,
        absentDays,
        totalRefundable,
        totalPaid,
        usedCharges,
        balance,
      };
    });

    res.json({ success: true, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMemberAccount = async (req, res) => {
  try {
    const member = await MemberModel.findById(req.params.id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const [memberAttendanceRaw, memberPayments] = await Promise.all([
      AttendanceModel.findByMemberId(member.id),
      PaymentModel.findAll(member.id),
    ]);

    const memberAttendance = memberAttendanceRaw.sort((a, b) => new Date(b.date) - new Date(a.date));
    const dailyRate = Number(member.dailyRate) || 200;
    const {
      presentDays,
      absentDays,
      totalRefundable,
      usedCharges,
    } = computeAttendanceTotals(memberAttendance, dailyRate);

    const totalPaid = memberPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    const finalBalance = totalPaid - usedCharges;

    res.json({
      success: true,
      data: {
        ...member,
        totalDaysPresent: presentDays,
        totalDaysAbsent: absentDays,
        dailyMessCharges: dailyRate,
        totalRefundableAmount: totalRefundable,
        totalUsedCharges: usedCharges,
        totalAmountPaid: totalPaid,
        finalBalance,
        attendanceHistory: memberAttendance,
        paymentHistory: memberPayments,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createMember = async (req, res) => {
  try {
    const { name, phone, roomNumber, dailyRate, joiningDate, status, notes } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Member name is required' });
    }
    // if (!roomNumber || !String(roomNumber).trim()) {
    //   return res.status(400).json({ success: false, message: 'Room number is required' });
    // }

    const newMember = {
      id: `mem_${Date.now()}`,
      name: name.trim(),
      phone: phone ? String(phone).trim() : '',
      roomNumber: roomNumber ? String(roomNumber).trim() : '-',
      dailyRate: Number(dailyRate) > 0 ? Number(dailyRate) : 200,
      joiningDate: joiningDate || getTodayString(),
      status: status || 'active',
      notes: notes ? String(notes).trim() : '',
      createdAt: new Date().toISOString(),
    };

    const saved = await MemberModel.save(newMember);
    res.status(201).json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMember = async (req, res) => {
  try {
    const existing = await MemberModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const { name, phone, roomNumber, dailyRate, joiningDate, status, notes } = req.body;
    if (name !== undefined && !String(name).trim()) {
      return res.status(400).json({ success: false, message: 'Member name cannot be empty' });
    }

    const updated = {
      ...existing,
      name: name !== undefined ? String(name).trim() : existing.name,
      phone: phone !== undefined ? String(phone).trim() : existing.phone,
      roomNumber: roomNumber !== undefined ? String(roomNumber).trim() : existing.roomNumber,
      dailyRate: dailyRate !== undefined && Number(dailyRate) > 0 ? Number(dailyRate) : existing.dailyRate,
      joiningDate: joiningDate || existing.joiningDate,
      status: status || existing.status,
      notes: notes !== undefined ? String(notes).trim() : existing.notes,
    };

    const saved = await MemberModel.save(updated);
    res.json({ success: true, data: saved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const existing = await MemberModel.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    await MemberModel.deleteById(req.params.id);
    res.json({ success: true, message: 'Member deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
