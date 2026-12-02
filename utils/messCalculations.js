export function getTodayString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentMonthString() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export function getScheduledDinnerForDate(dateStr, menu) {
  const d = new Date(`${dateStr || getTodayString()}T12:00:00`);
  const dayIdx = d.getDay();
  const schedule = menu?.dinnerSchedule || [];
  const match = schedule.find((s) => s.dayIndex === dayIdx);
  if (match) {
    return {
      name: match.dish,
      price: Number(match.price) >= 0 ? Number(match.price) : 150,
      dayName: match.dayName,
      dayIndex: match.dayIndex,
    };
  }
  return { name: 'Biryani', price: 150, dayName: 'Thursday', dayIndex: 4 };
}

export function getDayRates(dateStr, menu) {
  const bRate = Number(menu?.breakfastRate) > 0 ? Number(menu.breakfastRate) : 200;
  const lRate = Number(menu?.lunchRate) > 0 ? Number(menu.lunchRate) : 200;
  const dinner = getScheduledDinnerForDate(dateStr, menu);
  const fullDayTotal = bRate + lRate + dinner.price;

  return {
    breakfastRate: bRate,
    lunchRate: lRate,
    dinnerDish: dinner.name,
    dinnerPrice: dinner.price,
    dinnerDayName: dinner.dayName,
    fullDayTotal,
  };
}

export function calculateMemberDayBilling(status, meals, rates) {
  if (status === 'absent') {
    const dinnerDish = meals?.dinnerDish || rates.dinnerDish;
    const dinnerPrice = meals?.dinnerPrice !== undefined ? Number(meals.dinnerPrice) : rates.dinnerPrice;
    const fullDayTotal = rates.breakfastRate + rates.lunchRate + dinnerPrice;

    return {
      status: 'absent',
      meals: {
        breakfast: false,
        lunch: false,
        dinner: false,
        dinnerDish,
        dinnerPrice,
      },
      consumedAmount: 0,
      refundAmount: fullDayTotal,
      fullDayTotal,
    };
  }

  const b = meals ? !!meals.breakfast : true;
  const l = meals ? !!meals.lunch : true;
  const d = meals ? !!meals.dinner : true;
  const dinnerDish = meals?.dinnerDish || rates.dinnerDish;
  const dinnerPrice = meals?.dinnerPrice !== undefined ? Number(meals.dinnerPrice) : rates.dinnerPrice;

  let consumed = 0;
  let refund = 0;

  if (b) consumed += rates.breakfastRate; else refund += rates.breakfastRate;
  if (l) consumed += rates.lunchRate; else refund += rates.lunchRate;
  if (d) consumed += dinnerPrice; else refund += dinnerPrice;

  let finalStatus = 'present';
  if (consumed === 0) finalStatus = 'absent';
  else if (refund > 0) finalStatus = 'partial';

  return {
    status: finalStatus,
    meals: {
      breakfast: b,
      lunch: l,
      dinner: d,
      dinnerDish,
      dinnerPrice,
    },
    consumedAmount: consumed,
    refundAmount: refund,
    fullDayTotal: rates.breakfastRate + rates.lunchRate + dinnerPrice,
  };
}

export function computeAttendanceTotals(attendanceList, fallbackDailyRate = 200) {
  let presentDays = 0;
  let absentDays = 0;
  let totalRefundable = 0;
  let usedCharges = 0;

  attendanceList.forEach((a) => {
    if (a.status === 'present' || a.status === 'partial') presentDays++;
    else if (a.status === 'absent') absentDays++;

    if (a.refundAmount !== undefined) totalRefundable += Number(a.refundAmount) || 0;
    else if (a.status === 'absent') totalRefundable += fallbackDailyRate;

    if (a.consumedAmount !== undefined) usedCharges += Number(a.consumedAmount) || 0;
    else if (a.status === 'present') usedCharges += fallbackDailyRate;
  });

  return { presentDays, absentDays, totalRefundable, usedCharges };
}
