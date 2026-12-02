import MemberModel from '../models/memberModel.js';
import AttendanceModel from '../models/attendanceModel.js';
import ExpenseModel from '../models/expenseModel.js';
import SettingsModel from '../models/settingsModel.js';
import { isFirebaseConnected } from '../config/firebase.js';
import { getTodayString } from '../utils/messCalculations.js';

export const getDashboardSummary = async (req, res) => {
  try {
    const today = req.query.date || getTodayString();
    const currentMonth = today.slice(0, 7);

    const [members, allAttendance, allExpenses, settings] = await Promise.all([
      MemberModel.findAll(),
      AttendanceModel.findAll(),
      ExpenseModel.findAll(),
      SettingsModel.get(),
    ]);

    const activeMembers = members.filter((m) => m.status === 'active');

    const todayAttendance = allAttendance.filter((a) => a.date === today);
    let todayPresent = 0;
    let todayAbsent = 0;

    activeMembers.forEach((m) => {
      const rec = todayAttendance.find((a) => a.memberId === m.id);
      if (rec) {
        if (rec.status === 'present' || rec.status === 'partial') todayPresent++;
        else if (rec.status === 'absent') todayAbsent++;
      }
    });

    const todayUnmarked = Math.max(0, activeMembers.length - (todayPresent + todayAbsent));

    const todayExpenses = allExpenses
      .filter((e) => e.purchaseDate === today)
      .reduce((sum, e) => sum + (Number(e.totalPrice) || 0), 0);

    const monthlyTotalExpenses = allExpenses
      .filter((e) => e.purchaseDate && e.purchaseDate.startsWith(currentMonth))
      .reduce((sum, e) => sum + (Number(e.totalPrice) || 0), 0);

    const monthlyAttendance = allAttendance.filter((a) => a.date && a.date.startsWith(currentMonth));
    let monthlyRefundAmount = 0;
    let totalPresentDaysMonth = 0;
    let totalAbsentDaysMonth = 0;

    monthlyAttendance.forEach((a) => {
      const member = members.find((m) => m.id === a.memberId);
      const rate = member ? Number(member.dailyRate) || 200 : 200;
      if (a.refundAmount !== undefined) {
        monthlyRefundAmount += Number(a.refundAmount) || 0;
      } else if (a.status === 'absent') {
        monthlyRefundAmount += rate;
      }

      if (a.status === 'absent') totalAbsentDaysMonth++;
      else if (a.status === 'present' || a.status === 'partial') totalPresentDaysMonth++;
    });

    let todayRefundAmount = 0;
    todayAttendance.forEach((a) => {
      if (a.refundAmount !== undefined) {
        todayRefundAmount += Number(a.refundAmount) || 0;
      } else if (a.status === 'absent') {
        const member = members.find((m) => m.id === a.memberId);
        const rate = member ? Number(member.dailyRate) || 200 : 200;
        todayRefundAmount += rate;
      }
    });

    const totalMealsRecorded = totalPresentDaysMonth + totalAbsentDaysMonth;

    res.json({
      success: true,
      data: {
        date: today,
        month: currentMonth,
        totalMembers: members.length,
        activeMembers: activeMembers.length,
        inactiveMembers: members.length - activeMembers.length,
        todayPresent,
        todayAbsent,
        todayUnmarked,
        todayExpenses,
        todayRefundAmount,
        monthlyTotalExpenses,
        totalRefundAmount: monthlyRefundAmount,
        firebaseConnected: isFirebaseConnected(),
        monthlySummary: {
          totalPresentDays: totalPresentDaysMonth,
          totalAbsentDays: totalAbsentDaysMonth,
          totalMealsRecorded,
          attendanceRate: totalMealsRecorded > 0 ? Math.round((totalPresentDaysMonth / totalMealsRecorded) * 100) : 0,
          currencySymbol: settings.currencySymbol || 'Rs. ',
          messName: settings.messName,
        },
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};
