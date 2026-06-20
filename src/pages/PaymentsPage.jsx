import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import * as dataService from "../services/dataService";
import { PAYMENT_METHODS } from "../data/constants";
import { dateLabel, money, today } from "../utils/helpers";
import { Button, EmptyState, Field, inputClass, Modal, PageHeader } from "../components/common/UI";

const blank = { transactionDate: today(), amount: "", paymentMethod: "Bank Transfer", referenceNumber: "", description: "Salary payment", notes: "", receiptName: "" };
export default function PaymentsPage() {
  const { currentUser, isAdmin } = useAuth();
  const { transactions, employeeId, financial, action } = useAppData();
  const [open, setOpen] = useState(false);
  const [adjustment, setAdjustment] = useState(null);
  const [form, setForm] = useState(blank);
  const payments = transactions.filter((item) => item.employeeId === employeeId && item.type === "salary_payment").sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
  const adjustments = transactions.filter((item) => item.employeeId === employeeId && ["bonus", "deduction"].includes(item.type)).sort((a, b) => b.transactionDate.localeCompare(a.transactionDate));
  const amount = Number(form.amount || 0);
  const salaryPart = Math.min(financial?.employeePayable || 0, amount);
  const advancePart = Math.max(0, amount - salaryPart);
  const submit = async (e) => {
    e.preventDefault();
    if (amount <= 0) return;
    const summary = advancePart > 0 ? `This will record ${money(salaryPart)} as salary and ${money(advancePart)} as a new advance. Continue?` : `Record a salary payment of ${money(amount)}?`;
    if (!confirm(summary)) return;
    await action(() => dataService.savePaymentWithSplit({ ...form, amount, employeeId }, currentUser), "Payment recorded.");
    setOpen(false); setForm(blank);
  };
  const remove = async (id) => {
    if (confirm("Delete this payment? Balances will be recalculated.")) await action(() => dataService.deleteRecord("transactions", id), "Payment deleted.");
  };
  const saveAdjustment = async (e) => {
    e.preventDefault();
    if (Number(adjustment.amount) <= 0 || !adjustment.description.trim()) return;
    await action(() => dataService.saveTransaction({ ...adjustment, amount: Number(adjustment.amount), employeeId, paymentMethod: "", referenceNumber: "" }, currentUser), `${adjustment.type === "bonus" ? "Bonus" : "Deduction"} recorded.`);
    setAdjustment(null);
  };
  return <div className="min-w-0"><PageHeader title="Payments" description={isAdmin ? "Record salary payments, bonuses and deductions." : "View your salary payment and adjustment history."} action={isAdmin && <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"><Button className="w-full sm:w-auto" variant="secondary" onClick={() => setAdjustment({ transactionDate: today(), type: "bonus", amount: "", description: "", notes: "" })}>Bonus / Deduction</Button><Button className="w-full sm:w-auto" onClick={() => setOpen(true)}><Plus size={17} /> Add Payment</Button></div>} />
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">{payments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-4">Date</th><th>Amount</th><th>Method</th><th>Reference</th><th>Notes</th><th>Actions</th></tr></thead><tbody>{payments.map((item) => <tr key={item.id} className="border-t"><td className="p-4">{dateLabel(item.transactionDate)}</td><td className="font-semibold">{money(item.amount)}</td><td>{item.paymentMethod}</td><td>{item.referenceNumber || "—"}</td><td>{item.notes || "—"}</td><td>{isAdmin && <button className="rounded p-2 text-red-600 hover:bg-red-50" onClick={() => remove(item.id)}><Trash2 size={17} /></button>}</td></tr>)}</tbody></table></div> : <EmptyState text="No salary payments recorded." />}</div>
    {open && <Modal title="Add salary payment" onClose={() => setOpen(false)}><form className="space-y-4" onSubmit={submit}><Field label="Payment date"><input type="date" className={inputClass} value={form.transactionDate} onChange={(e) => setForm({ ...form, transactionDate: e.target.value })} required /></Field><Field label="Amount"><input type="number" min="0.01" step="0.01" className={inputClass} value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></Field><Field label="Payment method"><select className={inputClass} value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>{PAYMENT_METHODS.map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="Reference number"><input className={inputClass} value={form.referenceNumber} onChange={(e) => setForm({ ...form, referenceNumber: e.target.value })} /></Field><Field label="Notes"><textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field><Field label="Receipt file"><input type="file" className={inputClass} onChange={(e) => setForm({ ...form, receiptName: e.target.files[0]?.name || "" })} /></Field>{amount > 0 && <div className="rounded-xl bg-blue-50 p-4 text-sm"><div className="flex justify-between"><span>Salary payment</span><strong>{money(salaryPart)}</strong></div><div className="mt-2 flex justify-between"><span>New advance</span><strong>{money(advancePart)}</strong></div></div>}<div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button>Save payment</Button></div></form></Modal>}
    <section className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="p-4 sm:p-5"><h2 className="font-bold">Bonuses and deductions</h2></div>{adjustments.length ? <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-4">Date</th><th>Type</th><th>Reason</th><th>Amount</th><th>Actions</th></tr></thead><tbody>{adjustments.map((item) => <tr key={item.id} className="border-t"><td className="whitespace-nowrap p-4">{dateLabel(item.transactionDate)}</td><td className="capitalize">{item.type}</td><td className="max-w-64 truncate">{item.description}</td><td className="whitespace-nowrap">{money(item.amount)}</td><td>{isAdmin && <button className="rounded p-2 text-red-600 hover:bg-red-50" onClick={() => remove(item.id)} aria-label={`Delete ${item.type}`}><Trash2 size={17} /></button>}</td></tr>)}</tbody></table></div> : <EmptyState text="No bonuses or deductions." />}</section>
    {adjustment && <Modal title="Add bonus or deduction" onClose={() => setAdjustment(null)}><form className="space-y-4" onSubmit={saveAdjustment}><Field label="Date"><input type="date" className={inputClass} value={adjustment.transactionDate} onChange={(e) => setAdjustment({ ...adjustment, transactionDate: e.target.value })} required /></Field><Field label="Type"><select className={inputClass} value={adjustment.type} onChange={(e) => setAdjustment({ ...adjustment, type: e.target.value })}><option value="bonus">Bonus</option><option value="deduction">Deduction</option></select></Field><Field label="Amount"><input type="number" min="0.01" step="0.01" className={inputClass} value={adjustment.amount} onChange={(e) => setAdjustment({ ...adjustment, amount: e.target.value })} required /></Field><Field label="Reason"><input className={inputClass} value={adjustment.description} onChange={(e) => setAdjustment({ ...adjustment, description: e.target.value })} required /></Field><Field label="Notes"><textarea className={inputClass} value={adjustment.notes} onChange={(e) => setAdjustment({ ...adjustment, notes: e.target.value })} /></Field><div className="flex justify-end gap-2"><Button type="button" variant="secondary" onClick={() => setAdjustment(null)}>Cancel</Button><Button>Save adjustment</Button></div></form></Modal>}
  </div>;
}
