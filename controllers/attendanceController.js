import AttendanceModel from '../models/attendanceModel.js';
import MemberModel from '../models/memberModel.js';
import MenuModel from '../models/menuModel.js';
import {
  getTodayString,
  getDayRates,
  calculateMemberDayBilling,
} from '../utils/messCalculations.js';

export const getAttendanceByDate = async (req, res) => {
  try {
    const date = req.query.date || getTodayString();
    const [records, members, menu] = await Promise.all([
      AttendanceModel.findAll(date),
      MemberModel.findAll(),
      MenuModel.get(),
    ]);

    const rates = getDayRates(date, menu);

    const memberAttendanceList = members.map((m) => {
      const rec = records.find((r) => r.memberId === m.id);
      let meals = rec?.meals;
      const status = rec ? rec.status : 'unmarked';
      let refundAmount = rec?.refundAmount;
      let consumedAmount = rec?.consumedAmount;

      if (rec && !rec.meals) {
        if (rec.status === 'present') {
          meals = { breakfast: true, lunch: true, dinner: true, dinnerDish: rates.dinnerDish, dinnerPrice: rates.dinnerPrice };
          consumedAmount = rates.fullDayTotal;
          refundAmount = 0;
        } else if (rec.status === 'absent') {
          meals = { breakfast: false, lunch: false, dinner: false, dinnerDish: rates.dinnerDish, dinnerPrice: rates.dinnerPrice };
          consumedAmount = 0;
          refundAmount = rates.fullDayTotal;
        }
      }

      const defaultMeals = {
        breakfast: true,
        lunch: true,
        dinner: true,
        dinnerDish: rates.dinnerDish,
        dinnerPrice: rates.dinnerPrice,
      };

      return {
        memberId: m.id,
        name: m.name,
        roomNumber: m.roomNumber,
        dailyRate: rates.fullDayTotal,
        status,
        meals: meals || defaultMeals,
        refundAmount: refundAmount !== undefined ? refundAmount : (status === 'absent' ? rates.fullDayTotal : 0),
        consumedAmount: consumedAmount !== undefined ? consumedAmount : (status === 'present' ? rates.fullDayTotal : 0),
        recordId: rec ? rec.id : null,
        updatedAt: rec ? rec.updatedAt : null,
        isMemberActive: m.status === 'active',
      };
    });

    res.json({
      success: true,
      data: {
        date,
        rates,
        records: memberAttendanceList,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markSingleAttendance = async (req, res) => {
  try {
    const { memberId, date, status, meals } = req.body;
    if (!memberId || !date || !status) {
      return res.status(400).json({ success: false, message: 'memberId, date, and status are required' });
    }
    if (!['present', 'absent', 'partial'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid attendance status' });
    }

    const [member, menu] = await Promise.all([
      MemberModel.findById(memberId),
      MenuModel.get(),
    ]);

    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    const rates = getDayRates(date, menu);
    const billing = calculateMemberDayBilling(status, meals, rates);

    const record = {
      id: `att_${date}_${memberId}`,
      memberId,
      date,
      status: billing.status,
      meals: billing.meals,
      consumedAmount: billing.consumedAmount,
      refundAmount: billing.refundAmount,
      fullDayTotal: billing.fullDayTotal,
    };

    const saved = await AttendanceModel.upsert(record);

    res.json({
      success: true,
      message:
        billing.status === 'absent'
          ? `Marked Absent for ${member.name} (+Rs. ${billing.refundAmount} refund credited)`
          : `Marked Present for ${member.name}${billing.refundAmount > 0 ? ` (+Rs. ${billing.refundAmount} refund for skipped meals)` : ''}`,
      data: saved,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const markBulkAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;
    if (!date || !Array.isArray(records)) {
      return res.status(400).json({ success: false, message: 'date and records array are required' });
    }

    const menu = await MenuModel.get();
    const rates = getDayRates(date, menu);

    const processedRecords = records.map((rec) => {
      const billing = calculateMemberDayBilling(rec.status, rec.meals, rates);
      return {
        id: `att_${date}_${rec.memberId}`,
        memberId: rec.memberId,
        date,
        status: billing.status,
        meals: billing.meals,
        consumedAmount: billing.consumedAmount,
        refundAmount: billing.refundAmount,
        fullDayTotal: billing.fullDayTotal,
      };
    });

    const saved = await AttendanceModel.bulkUpsert(processedRecords);
    res.json({
      success: true,
      message: `Updated attendance for ${processedRecords.length} members on ${date}`,
      data: saved,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
