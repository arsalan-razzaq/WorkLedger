import { APP_KEYS } from "../data/constants";
import { seedData } from "../data/seedData";
import { storageService } from "./storageService";

const keyMap = {
  users: "employee_system_users",
  profiles: "employee_system_profiles",
  hourlyRates: "employee_system_hourly_rates",
  workLogs: "employee_system_work_logs",
  transactions: "employee_system_transactions",
  advanceAdjustments: "employee_system_advance_adjustments",
};

export async function initializeSeedData(force = false) {
  if (!force && storageService.read("employee_system_initialized", false)) return;
  if (force) APP_KEYS.forEach((key) => storageService.remove(key));
  Object.entries(keyMap).forEach(([source, key]) => storageService.write(key, structuredClone(seedData[source])));
  storageService.write("employee_system_initialized", true);
}

export async function resetDemoData() {
  await initializeSeedData(true);
}
