import { round } from "../utils/helpers";

const order = (a, b) => `${a.date}-${a.createdAt || ""}-${a.id}`.localeCompare(`${b.date}-${b.createdAt || ""}-${b.id}`);

export function rebuildFinancialState(employeeId, workLogs, transactions) {
  const approved = workLogs.filter((item) => item.employeeId === employeeId && item.status === "approved");
  const txs = transactions.filter((item) => item.employeeId === employeeId);
  const events = [
    ...approved.map((item) => ({ id: item.id, date: item.workDate, createdAt: item.createdAt, type: "daily_earning", amount: item.calculatedAmount, description: item.project, reference: item.id, workLog: item })),
    ...txs.map((item) => ({ id: item.id, date: item.transactionDate, createdAt: item.createdAt, type: item.type, amount: item.amount, description: item.description, reference: item.referenceNumber || item.id })),
  ].sort(order);

  let position = 0;
  let totalAdvanceGiven = 0;
  let advanceRecovered = 0;
  const ledger = [];
  const advanceAdjustments = [];
  events.forEach((event) => {
    const beforeOutstanding = Math.max(0, -position);
    let delta = 0;
    if (["daily_earning", "bonus", "advance_repayment"].includes(event.type)) delta = event.amount;
    if (["salary_payment", "salary_advance", "deduction"].includes(event.type)) delta = -event.amount;
    if (event.type === "salary_advance") totalAdvanceGiven += event.amount;
    position = round(position + delta);
    const afterOutstanding = Math.max(0, -position);
    const adjusted = event.type === "daily_earning" ? round(Math.min(beforeOutstanding, event.amount)) : 0;
    if (adjusted > 0) {
      advanceRecovered = round(advanceRecovered + adjusted);
      advanceAdjustments.push({
        id: `adjustment-${event.id}`, employeeId, advanceTransactionId: null, workLogId: event.id,
        earningAmount: event.amount, adjustedAmount: adjusted, advanceBefore: beforeOutstanding,
        advanceAfter: afterOutstanding, employeePayableAfter: Math.max(0, position), adjustmentDate: event.date, createdAt: event.createdAt,
      });
    }
    ledger.push({
      ...event,
      debit: ["salary_payment", "salary_advance", "deduction"].includes(event.type) ? event.amount : 0,
      credit: ["daily_earning", "bonus", "advance_repayment"].includes(event.type) ? event.amount : 0,
      advanceAdjusted: adjusted,
      employeePayableAfter: Math.max(0, position),
      advanceOutstandingAfter: afterOutstanding,
    });
  });

  const sum = (type) => round(txs.filter((item) => item.type === type).reduce((total, item) => total + Number(item.amount), 0));
  const approvedWorkEarnings = round(approved.reduce((total, item) => total + item.calculatedAmount, 0));
  const totalBonuses = sum("bonus");
  const totalDeductions = sum("deduction");
  const grossEarnings = round(approvedWorkEarnings + totalBonuses);
  const netEarned = round(grossEarnings - totalDeductions);
  return {
    approvedWorkEarnings, totalBonuses, totalDeductions, grossEarnings, netEarned,
    totalSalaryPayments: sum("salary_payment"), totalAdvanceGiven,
    totalAdvanceRepayments: sum("advance_repayment"), advanceRecovered,
    advanceOutstanding: round(Math.max(0, -position)), employeePayable: round(Math.max(0, position)),
    totalApprovedMinutes: approved.reduce((total, item) => total + item.totalMinutes, 0),
    ledger: ledger.reverse(), advanceAdjustments: advanceAdjustments.reverse(),
  };
}
