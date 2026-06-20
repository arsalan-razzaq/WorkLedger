const createdAt = "2026-05-01T09:00:00.000Z";
const work = (id, workDate, hours, project, status = "approved", extras = {}) => ({
  id, employeeId: "employee-1", workDate, totalMinutes: hours * 60, hourlyRateSnapshot: 500,
  calculatedAmount: hours * 500, project, category: "Development", workDetails: `${project} implementation and testing`,
  workUrl: "", notes: "", attachmentName: "", attachmentType: "", isOffDay: false, offDayType: "",
  status, rejectionReason: "", approvedBy: status === "approved" ? "admin-1" : null,
  approvedAt: status === "approved" ? `${workDate}T18:00:00.000Z` : null, createdAt, updatedAt: createdAt, ...extras,
});

export const seedData = {
  users: [
    { id: "admin-1", name: "System Admin", email: "admin@example.com", password: "Admin@123", role: "admin", isActive: true, createdAt, updatedAt: createdAt },
    { id: "employee-1", name: "Ali Raza", email: "employee@example.com", password: "Employee@123", role: "employee", isActive: true, createdAt, updatedAt: createdAt },
  ],
  profiles: [
    { id: "profile-1", userId: "employee-1", phone: "+92 300 1234567", profileImage: "", joiningDate: "2025-01-15", currentHourlyRate: 500, employmentStatus: "active" },
  ],
  hourlyRates: [
    { id: "rate-1", employeeId: "employee-1", rate: 500, effectiveDate: "2025-01-15", changeReason: "Initial rate", createdBy: "admin-1", createdAt },
  ],
  workLogs: [
    work("work-1", "2026-05-03", 8, "Customer portal"),
    work("work-2", "2026-05-05", 7.5, "Payment integration"),
    work("work-3", "2026-05-07", 6, "Admin dashboard"),
    work("work-4", "2026-05-09", 8, "Reporting module"),
    work("work-5", "2026-05-11", 5, "Mobile fixes", "submitted"),
    work("work-6", "2026-05-12", 4, "Legacy cleanup", "rejected", { rejectionReason: "Please add task references." }),
    work("work-7", "2026-05-13", 3, "API documentation", "draft"),
    work("work-8", "2026-05-04", 0, "Weekly off", "off_day", { totalMinutes: 0, calculatedAmount: 0, isOffDay: true, offDayType: "Weekly off", workDetails: "" }),
  ],
  transactions: [
    { id: "tx-1", employeeId: "employee-1", transactionDate: "2026-05-02", type: "salary_advance", amount: 10000, paymentMethod: "Bank Transfer", referenceNumber: "ADV-001", description: "Emergency advance", notes: "", receiptName: "", createdBy: "admin-1", createdAt },
    { id: "tx-2", employeeId: "employee-1", transactionDate: "2026-05-15", type: "salary_payment", amount: 3000, paymentMethod: "Bank Transfer", referenceNumber: "PAY-001", description: "Partial salary payment", notes: "", receiptName: "", createdBy: "admin-1", createdAt },
    { id: "tx-3", employeeId: "employee-1", transactionDate: "2026-05-06", type: "bonus", amount: 1000, paymentMethod: "", referenceNumber: "", description: "Delivery bonus", notes: "", receiptName: "", createdBy: "admin-1", createdAt },
    { id: "tx-4", employeeId: "employee-1", transactionDate: "2026-05-08", type: "deduction", amount: 500, paymentMethod: "", referenceNumber: "", description: "Equipment deduction", notes: "", receiptName: "", createdBy: "admin-1", createdAt },
    { id: "tx-5", employeeId: "employee-1", transactionDate: "2026-05-10", type: "advance_repayment", amount: 1000, paymentMethod: "Cash", referenceNumber: "REP-001", description: "Cash repayment", notes: "", receiptName: "", createdBy: "admin-1", createdAt },
  ],
  advanceAdjustments: [],
};
