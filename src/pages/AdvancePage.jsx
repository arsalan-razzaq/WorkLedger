import { useState } from "react";
import { Plus, RotateCcw } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import * as dataService from "../services/dataService";
import { PAYMENT_METHODS } from "../data/constants";
import { dateLabel, money, today } from "../utils/helpers";
import { Button, EmptyState, Field, inputClass, Modal, PageHeader, StatusBadge } from "../components/common/UI";

export default function AdvancePage() {
  const { currentUser, isAdmin } = useAuth();
  const { transactions, employeeId, financial: f, action } = useAppData();
  const [mode, setMode] = useState(null);
  const [form, setForm] = useState({ transactionDate: today(), amount: "", paymentMethod: "Bank Transfer", referenceNumber: "", description: "", notes: "" });
  const advances = transactions.filter((item) => item.employeeId === employeeId && ["salary_advance", "advance_repayment"].includes(item.type)).sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
  const recovery = f.totalAdvanceGiven ? Math.min(100, ((f.advanceRecovered + f.totalAdvanceRepayments) / f.totalAdvanceGiven) * 100) : 0;
  const submit = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (amount <= 0) return;
    if (mode === "repayment" && amount > f.advanceOutstanding) return alert(`Repayment cannot exceed ${money(f.advanceOutstanding)}.`);
    await action(() => dataService.saveTransaction({ ...form, amount, employeeId, type: mode === "repayment" ? "advance_repayment" : "salary_advance", description: form.description || (mode === "repayment" ? "Advance repayment" : "Salary advance") }, currentUser), mode === "repayment" ? "Repayment recorded." : "Advance recorded.");
    setMode(null);
  };
  return <div className="min-w-0"><PageHeader title="Salary Advance" description="Advance balances and recovery history are derived from the financial ledger." action={isAdmin && <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><Button className="w-full sm:w-auto" variant="secondary" onClick={() => setMode("repayment")}><RotateCcw size={17} /> Repayment</Button><Button className="w-full sm:w-auto" onClick={() => setMode("advance")}><Plus size={17} /> Add Advance</Button></div>} />
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Total advance", f.totalAdvanceGiven], ["Recovered", f.advanceRecovered + f.totalAdvanceRepayments], ["Outstanding", f.advanceOutstanding], ["Recovery", `${recovery.toFixed(1)}%`]].map(([label, value]) => <article key={label} className="rounded-2xl border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{typeof value === "number" ? money(value) : value}</p></article>)}</section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="p-5"><h2 className="font-bold">Advance history</h2></div>{advances.length ? <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-4">Date</th><th>Type</th><th>Amount</th><th>Method</th><th>Reference</th><th>Description</th></tr></thead><tbody>{advances.map((item) => <tr key={item.id} className="border-t"><td className="p-4">{dateLabel(item.transactionDate)}</td><td><StatusBadge status={item.type} /></td><td className="font-semibold">{money(item.amount)}</td><td>{item.paymentMethod}</td><td>{item.referenceNumber || "—"}</td><td>{item.description}</td></tr>)}</tbody></table></div> : <EmptyState />}</section>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="p-5"><h2 className="font-bold">Automatic work adjustments</h2></div>{f.advanceAdjustments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-4">Date</th><th>Work entry</th><th>Earning</th><th>Adjusted</th><th>Advance after</th></tr></thead><tbody>{f.advanceAdjustments.map((item) => <tr key={item.id} className="border-t"><td className="p-4">{dateLabel(item.adjustmentDate)}</td><td>{item.workLogId}</td><td>{money(item.earningAmount)}</td><td>{money(item.adjustedAmount)}</td><td>{money(item.advanceAfter)}</td></tr>)}</tbody></table></div> : <EmptyState text="No automatic advance adjustments." />}</section>
    {mode && <Modal title={mode === "repayment" ? "Record advance repayment" : "Add salary advance"} onClose={() => setMode(null)}><form className="space-y-4" onSubmit={submit}><Field label="Date"><input type="date" className={inputClass} value={form.transactionDate} onChange={(e) => setForm({ ...form, transactionDate: e.target.value })} required /></Field><Field label="Amount"><input type="number" min="0.01" max={mode === "repayment" ? f.advanceOutstanding : undefined} step="0.01" className={inputClass} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></Field><Field label="Payment method"><select className={inputClass} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>{PAYMENT_METHODS.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label={mode === "repayment" ? "Reason" : "Reason (required)"}><input className={inputClass} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required /></Field><Field label="Reference"><input className={inputClass} value={form.referenceNumber} onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })} /></Field><Field label="Notes"><textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field><div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setMode(null)}>Cancel</Button><Button>Save</Button></div></form></Modal>}
  </div>;
}
