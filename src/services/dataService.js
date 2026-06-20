import { storageService } from "./storageService";
import { id, round } from "../utils/helpers";
import { rebuildFinancialState } from "./financialService";

const keys = {
  users: "employee_system_users", profiles: "employee_system_profiles", hourlyRates: "employee_system_hourly_rates",
  workLogs: "employee_system_work_logs", transactions: "employee_system_transactions", advanceAdjustments: "employee_system_advance_adjustments",
};
export async function getAllData() {
  return Object.fromEntries(Object.entries(keys).map(([name, key]) => [name, storageService.read(key, [])]));
}
const save = (name, data) => storageService.write(keys[name], data);
export async function saveWorkLog(payload, currentUser, existingId) {
  const data = await getAllData();
  const existing = data.workLogs.find((item) => item.id === existingId);
  if (existing && currentUser.role === "employee" && !["draft", "rejected"].includes(existing.status)) throw new Error("Approved or submitted work cannot be edited.");
  const now = new Date().toISOString();
  const record = { ...existing, ...payload, id: existing?.id || id(), employeeId: payload.employeeId || currentUser.id, updatedAt: now, createdAt: existing?.createdAt || now };
  const next = existing ? data.workLogs.map((item) => item.id === existingId ? record : item) : [...data.workLogs, record];
  save("workLogs", next);
  return record;
}
export async function reviewWork(idValue, action, reason, adminId) {
  const data = await getAllData();
  const item = data.workLogs.find((row) => row.id === idValue);
  if (!item) throw new Error("Work entry not found.");
  if (action === "reject" && !reason?.trim()) throw new Error("Rejection reason is required.");
  const status = action === "approve" ? "approved" : "rejected";
  const next = data.workLogs.map((row) => row.id === idValue ? { ...row, status, rejectionReason: status === "rejected" ? reason.trim() : "", approvedBy: status === "approved" ? adminId : null, approvedAt: status === "approved" ? new Date().toISOString() : null, updatedAt: new Date().toISOString() } : row);
  save("workLogs", next);
}
export async function deleteRecord(collection, idValue) {
  const data = await getAllData();
  save(collection, data[collection].filter((item) => item.id !== idValue));
}
export async function saveTransaction(payload, currentUser, existingId) {
  const data = await getAllData();
  const existing = data.transactions.find((item) => item.id === existingId);
  const record = { ...existing, ...payload, id: existing?.id || id(), employeeId: payload.employeeId, amount: round(payload.amount), createdBy: existing?.createdBy || currentUser.id, createdAt: existing?.createdAt || new Date().toISOString() };
  const next = existing ? data.transactions.map((item) => item.id === existingId ? record : item) : [...data.transactions, record];
  save("transactions", next);
  return record;
}
export async function savePaymentWithSplit(payload, currentUser) {
  const data = await getAllData();
  const state = rebuildFinancialState(payload.employeeId, data.workLogs, data.transactions);
  const salaryPart = Math.min(state.employeePayable, payload.amount);
  const advancePart = round(payload.amount - salaryPart);
  if (salaryPart > 0) await saveTransaction({ ...payload, amount: salaryPart, type: "salary_payment", description: payload.description || "Salary payment" }, currentUser);
  if (advancePart > 0) await saveTransaction({ ...payload, amount: advancePart, type: "salary_advance", description: `Excess payment converted to advance: ${payload.description || ""}` }, currentUser);
  return { salaryPart, advancePart };
}
export async function updateProfile(userId, userChanges, profileChanges) {
  const data = await getAllData();
  save("users", data.users.map((item) => item.id === userId ? { ...item, ...userChanges, updatedAt: new Date().toISOString() } : item));
  save("profiles", data.profiles.map((item) => item.userId === userId ? { ...item, ...profileChanges } : item));
}
export async function changeHourlyRate(employeeId, rate, effectiveDate, reason, adminId) {
  const data = await getAllData();
  save("profiles", data.profiles.map((item) => item.userId === employeeId ? { ...item, currentHourlyRate: round(rate) } : item));
  save("hourlyRates", [...data.hourlyRates, { id: id(), employeeId, rate: round(rate), effectiveDate, changeReason: reason, createdBy: adminId, createdAt: new Date().toISOString() }]);
}
