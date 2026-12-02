import MemberModel from '../models/memberModel.js';
import AttendanceModel from '../models/attendanceModel.js';
import ExpenseModel from '../models/expenseModel.js';
import PaymentModel from '../models/paymentModel.js';
import SettingsModel from '../models/settingsModel.js';
import { getCurrentMonthString, computeAttendanceTotals } from '../utils/messCalculations.js';

export const getMonthlyReport = async (req, res) => {
  try {
    const month = req.query.month || getCurrentMonthString();

    const [members, allAttendance, allExpenses, allPayments, settings] = await Promise.all([
      MemberModel.findAll(),
      AttendanceModel.findAll(),
      ExpenseModel.findAll({ month }),
      PaymentModel.findAll(),
      SettingsModel.get(),
    ]);

    const monthAttendance = allAttendance.filter((a) => a.date && a.date.startsWith(month));

    let totalPresentDays = 0;
    let totalAbsentDays = 0;
    let totalRefundAmount = 0;
    let totalUsedRevenue = 0;

    const memberBreakdown = members.map((m) => {
      const att = monthAttendance.filter((a) => a.memberId === m.id);
      const rate = Number(m.dailyRate) || 200;

      const {
        presentDays: present,
        absentDays: absent,
        totalRefundable: memberRefund,
        usedCharges,
      } = computeAttendanceTotals(att, rate);

      totalPresentDays += present;
      totalAbsentDays += absent;
      totalRefundAmount += memberRefund;
      totalUsedRevenue += usedCharges;

      const monthPayments = allPayments.filter(
        (p) => p.memberId === m.id && p.paymentDate && p.paymentDate.startsWith(month)
      );
      const paidThisMonth = monthPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

      const allMemberPayments = allPayments.filter((p) => p.memberId === m.id);
      const totalAllPaid = allMemberPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

      const allAtt = allAttendance.filter((a) => a.memberId === m.id);
      const { usedCharges: allUsed } = computeAttendanceTotals(allAtt, rate);
      const finalBalance = totalAllPaid - allUsed;

      return {
        memberId: m.id,
        name: m.name,
        roomNumber: m.roomNumber,
        phone: m.phone,
        status: m.status,
        dailyRate: rate,
        presentDays: present,
        absentDays: absent,
        refundableAmount: memberRefund,
        usedCharges,
        paidThisMonth,
        finalBalance,
      };
    });

    const categoryBreakdown = {};
    let totalFoodExpenses = 0;

    allExpenses.forEach((e) => {
      const cat = e.category || 'Other';
      const amt = Number(e.totalPrice) || 0;
      totalFoodExpenses += amt;
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + amt;
    });

    const categoryList = Object.keys(categoryBreakdown)
      .map((cat) => ({
        category: cat,
        amount: categoryBreakdown[cat],
        percentage: totalFoodExpenses > 0 ? Math.round((categoryBreakdown[cat] / totalFoodExpenses) * 100) : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

    res.json({
      success: true,
      data: {
        month,
        settings,
        totalActiveMembers: members.filter((m) => m.status === 'active').length,
        totalMembersCount: members.length,
        totalPresentDays,
        totalAbsentDays,
        totalFoodExpenses,
        totalRefundAmount,
        netMessProfitOrDeficit:
          (totalUsedRevenue > 0 ? totalUsedRevenue : totalPresentDays * (settings.defaultDailyRate || 200)) -
          totalFoodExpenses,
        memberBreakdown,
        categoryList,
        expenses: allExpenses,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
