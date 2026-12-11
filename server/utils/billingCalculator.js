/**
 * Billing Calculator Logic for RentRoom PG Management
 * Implements strict assessment rules:
 * Rule 1: Existing tenant (Normal Month) -> Full rent, Electricity based on stay days
 * Rule 2: Existing tenant (Temporary Vacation) -> Full rent (NO reduction), Electricity ONLY for days stayed
 * Rule 3: New tenant (Joined mid-month) -> Prorated rent from join date to end of month, Electricity only for stay days
 * Rule 4: Existing tenant (Permanently moved out) -> Prorated rent from 1st to leaving date, Electricity up to leaving date, mark as Moved Out
 * Electricity Split:
 *   Individual share = (Total Room Electricity Bill * Individual Stay Days) / (Total Stay Days of Both Roommates)
 */

function getDaysInMonth(year, month) {
  // month is 1-indexed (1 to 12)
  return new Date(year, month, 0).getDate();
}

/**
 * Calculate rent for a tenant for the billing month
 * @param {Object} tenant 
 * @param {Number} year Current billing year
 * @param {Number} month Current billing month (1-indexed)
 * @param {Number} overrideDaysInMonth Optional override for test scenarios (e.g. 30)
 */
function calculateTenantRent(tenant, year, month, overrideDaysInMonth = null) {
  const baseRent = Number(tenant.monthlyRent) || 5000;
  const daysInMonth = overrideDaysInMonth || getDaysInMonth(year, month);
  
  // Format dates: YYYY-MM
  const monthStr = String(month).padStart(2, '0');
  const currentMonthPrefix = `${year}-${monthStr}`;

  let rentPayable = baseRent;
  let rentStayDays = daysInMonth;
  let ruleApplied = "Rule 1: Normal Month (Full Rent)";
  let calculationNote = `Full month charge for ${daysInMonth} days = ₹${baseRent}`;

  const joiningDate = tenant.joiningDate ? new Date(tenant.joiningDate) : null;
  const leavingDate = tenant.leavingDate ? new Date(tenant.leavingDate) : null;
  const isMovedOut = tenant.status === 'Moved Out' || (leavingDate && tenant.isPermanentDeparture);

  // Check Rule 3: New tenant joined in current month
  if (joiningDate) {
    const joinYear = joiningDate.getFullYear();
    const joinMonth = joiningDate.getMonth() + 1;
    const joinDay = joiningDate.getDate();

    if (joinYear === year && joinMonth === month) {
      // Tenant joined mid-month
      // Count joining date as stay day: (daysInMonth - joinDay + 1)
      rentStayDays = Math.max(1, daysInMonth - joinDay + 1);
      rentPayable = Math.round(((baseRent * rentStayDays) / daysInMonth) * 100) / 100;
      ruleApplied = `Rule 3: New Tenant Joined on day ${joinDay}`;
      calculationNote = `Joined on ${tenant.joiningDate.slice(0, 10)}. Rent prorated: ₹${baseRent} × ${rentStayDays}/${daysInMonth} days = ₹${rentPayable}`;
      return {
        baseRent,
        rentPayable,
        rentStayDays,
        totalMonthDays: daysInMonth,
        ruleApplied,
        calculationNote
      };
    } else if (joinYear > year || (joinYear === year && joinMonth > month)) {
      // Tenant hasn't joined yet in this billing cycle
      return {
        baseRent,
        rentPayable: 0,
        rentStayDays: 0,
        totalMonthDays: daysInMonth,
        ruleApplied: "Tenant not yet joined",
        calculationNote: "Joining date is in future month. Rent = ₹0"
      };
    }
  }

  // Check Rule 4: Permanently leaving before month end
  if (isMovedOut && leavingDate) {
    const leaveYear = leavingDate.getFullYear();
    const leaveMonth = leavingDate.getMonth() + 1;
    const leaveDay = leavingDate.getDate();

    if (leaveYear === year && leaveMonth === month) {
      // Left mid-month
      // Count 1st to leaving date as stay days
      rentStayDays = Math.min(daysInMonth, Math.max(1, leaveDay));
      rentPayable = Math.round(((baseRent * rentStayDays) / daysInMonth) * 100) / 100;
      ruleApplied = `Rule 4: Permanently Leaving on day ${leaveDay} (Moved Out)`;
      calculationNote = `Permanently moving on ${tenant.leavingDate.slice(0, 10)}. Rent prorated: ₹${baseRent} × ${rentStayDays}/${daysInMonth} days = ₹${rentPayable}`;
      return {
        baseRent,
        rentPayable,
        rentStayDays,
        totalMonthDays: daysInMonth,
        ruleApplied,
        calculationNote
      };
    } else if (leaveYear < year || (leaveYear === year && leaveMonth < month)) {
      // Tenant already moved out in previous months
      return {
        baseRent,
        rentPayable: 0,
        rentStayDays: 0,
        totalMonthDays: daysInMonth,
        ruleApplied: "Moved Out in Previous Month",
        calculationNote: "Tenant already moved out. No rent charged."
      };
    }
  }

  // Check Rule 2: Temporary vacation in current month
  // NOTE: Rule 2 explicitly states: Temporary vacation DOES NOT reduce rent!
  if (tenant.vacationDaysCurrentMonth && tenant.vacationDaysCurrentMonth > 0) {
    ruleApplied = `Rule 2: Temporary Vacation (${tenant.vacationDaysCurrentMonth} days away)`;
    calculationNote = `Vacation of ${tenant.vacationDaysCurrentMonth} days. Per Rule 2, full monthly rent ₹${baseRent} applies without deduction.`;
  }

  return {
    baseRent,
    rentPayable,
    rentStayDays,
    totalMonthDays: daysInMonth,
    ruleApplied,
    calculationNote
  };
}

/**
 * Calculate electricity stay days for a tenant in the previous month
 * @param {Object} tenant 
 * @param {Number} prevYear 
 * @param {Number} prevMonth (1-indexed)
 * @param {Number} overrideDaysInMonth 
 */
function calculateElectricityStayDays(tenant, prevYear, prevMonth, overrideDaysInMonth = null) {
  const daysInPrevMonth = overrideDaysInMonth || getDaysInMonth(prevYear, prevMonth);
  let stayDays = daysInPrevMonth;
  let note = `Full month (${daysInPrevMonth} days)`;

  const joiningDate = tenant.joiningDate ? new Date(tenant.joiningDate) : null;
  const leavingDate = tenant.leavingDate ? new Date(tenant.leavingDate) : null;

  // If joined after or during prev month
  if (joiningDate) {
    const joinYear = joiningDate.getFullYear();
    const joinMonth = joiningDate.getMonth() + 1;
    const joinDay = joiningDate.getDate();

    if (joinYear > prevYear || (joinYear === prevYear && joinMonth > prevMonth)) {
      // Joined in current month or later -> stayed 0 days in previous month
      return {
        stayDays: 0,
        note: `Joined after electricity billing period (${tenant.joiningDate.slice(0, 10)})`
      };
    } else if (joinYear === prevYear && joinMonth === prevMonth) {
      // Joined during previous month
      stayDays = Math.max(0, daysInPrevMonth - joinDay + 1);
      note = `Joined on day ${joinDay} of previous month -> ${stayDays} stay days`;
    }
  }

  // If permanently moved out during or before prev month
  if ((tenant.status === 'Moved Out' || tenant.isPermanentDeparture) && leavingDate) {
    const leaveYear = leavingDate.getFullYear();
    const leaveMonth = leavingDate.getMonth() + 1;
    const leaveDay = leavingDate.getDate();

    if (leaveYear < prevYear || (leaveYear === prevYear && leaveMonth < prevMonth)) {
      // Left before previous month started
      return {
        stayDays: 0,
        note: `Already moved out before previous month`
      };
    } else if (leaveYear === prevYear && leaveMonth === prevMonth) {
      // Left during previous month
      stayDays = Math.min(stayDays, leaveDay);
      note = `Left on day ${leaveDay} of previous month -> ${stayDays} stay days`;
    }
  }

  // Deduct temporary vacation days in previous month
  const vacationDays = Number(tenant.vacationDaysPrevMonth) || 0;
  if (vacationDays > 0) {
    const adjustedStay = Math.max(0, stayDays - vacationDays);
    note = `Temporary vacation of ${vacationDays} days deducted -> ${adjustedStay} stay days`;
    stayDays = adjustedStay;
  }

  return {
    stayDays,
    note
  };
}

/**
 * Split room electricity bill among roommates according to actual stay days
 * Formula: Individual Electricity Bill = (Total Room Electricity Bill * Individual Stay Days) / (Total Stay Days of Both Roommates)
 */
function splitElectricityBill(totalRoomBill, roommatesData) {
  const bill = Number(totalRoomBill) || 0;
  if (!roommatesData || roommatesData.length === 0) {
    return [];
  }

  if (roommatesData.length === 1) {
    return [{
      ...roommatesData[0],
      electricityShare: bill,
      formulaNote: `Only 1 roommate registered: pays 100% of room bill (₹${bill})`
    }];
  }

  const totalStayDays = roommatesData.reduce((acc, r) => acc + (r.stayDays || 0), 0);

  if (totalStayDays === 0) {
    // Both 0 stay days (e.g. both away or newly assigned)
    return roommatesData.map(r => ({
      ...r,
      electricityShare: 0,
      formulaNote: `0 stay days for all roommates: ₹0 share`
    }));
  }

  // Calculate proportional shares
  let allocatedTotal = 0;
  const result = roommatesData.map((r, idx) => {
    let share = 0;
    if (idx === roommatesData.length - 1) {
      // Last roommate gets remainder to ensure total exactly matches totalRoomBill
      share = Math.max(0, Math.round((bill - allocatedTotal) * 100) / 100);
    } else {
      share = Math.round(((bill * r.stayDays) / totalStayDays) * 100) / 100;
      allocatedTotal += share;
    }

    const percentage = totalStayDays > 0 ? ((r.stayDays / totalStayDays) * 100).toFixed(1) : '0';
    return {
      ...r,
      electricityShare: share,
      formulaNote: `(₹${bill} × ${r.stayDays} days) / ${totalStayDays} total days = ₹${share} (${percentage}%)`
    };
  });

  return result;
}

module.exports = {
  getDaysInMonth,
  calculateTenantRent,
  calculateElectricityStayDays,
  splitElectricityBill
};
