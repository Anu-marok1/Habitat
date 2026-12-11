const { calculateTenantRent, calculateElectricityStayDays, splitElectricityBill } = require('./utils/billingCalculator');

console.log("=== TESTING BILLING CALCULATOR ===");

// Month assumption: 30 days
const year = 2026;
const month = 11; // November
const overrideDays = 30;

// Scenario A: Existing tenant goes home for 15 days
const tenantA = {
  name: "Tenant A (Vacation 15 days)",
  monthlyRent: 5000,
  joiningDate: "2026-01-01",
  vacationDaysCurrentMonth: 15,
  vacationDaysPrevMonth: 15,
  status: "Active"
};
const rentA = calculateTenantRent(tenantA, year, month, overrideDays);
const elecStayA = calculateElectricityStayDays(tenantA, year, 10, overrideDays);
console.log("\n--- Scenario A ---");
console.log("Rent:", rentA.rentPayable, "(Expected: 5000)");
console.log("Elec Stay Days:", elecStayA.stayDays, "(Expected: 15)");
console.log("Note:", rentA.calculationNote);

// Scenario B: New tenant joins on the 20th
const tenantB = {
  name: "Tenant B (Joined on 20th)",
  monthlyRent: 5000,
  joiningDate: "2026-11-20",
  status: "Active"
};
const rentB = calculateTenantRent(tenantB, year, month, overrideDays);
console.log("\n--- Scenario B ---");
console.log("Rent:", rentB.rentPayable, "(Expected: 1833.33)");
console.log("Stay Days in Nov:", rentB.rentStayDays, "(Expected: 11)");
console.log("Note:", rentB.calculationNote);

// Scenario C: Existing tenant permanently leaves on the 20th
const tenantC = {
  name: "Tenant C (Leaves on 20th)",
  monthlyRent: 5000,
  joiningDate: "2026-01-01",
  leavingDate: "2026-11-20",
  isPermanentDeparture: true,
  status: "Moved Out"
};
const rentC = calculateTenantRent(tenantC, year, month, overrideDays);
console.log("\n--- Scenario C ---");
console.log("Rent:", rentC.rentPayable, "(Expected: 3333.33)");
console.log("Stay Days up to 20th:", rentC.rentStayDays, "(Expected: 20)");
console.log("Note:", rentC.calculationNote);

// Electricity Splitting Test:
// Total bill = 3000, Roommate 1 stayed 15 days, Roommate 2 stayed 30 days
const splitResult = splitElectricityBill(3000, [
  { tenantId: "1", name: "Roommate 1", stayDays: 15 },
  { tenantId: "2", name: "Roommate 2", stayDays: 30 }
]);
console.log("\n--- Electricity Split Test (Total: ₹3000, Days: 15 & 30) ---");
splitResult.forEach(r => {
  console.log(`${r.name}: ₹${r.electricityShare} (${r.formulaNote})`);
});

const totalSplit = splitResult.reduce((sum, r) => sum + r.electricityShare, 0);
console.log("Total split matches original ₹3000?", totalSplit === 3000);
