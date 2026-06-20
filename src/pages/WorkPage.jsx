import { useMemo, useState } from "react";
import { Edit3, Plus, Trash2, Check, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import * as dataService from "../services/dataService";
import { CATEGORIES, WORK_STATUSES } from "../data/constants";
import { dateLabel, money, minutesLabel, today, validUrl } from "../utils/helpers";
import { Button, EmptyState, Field, inputClass, Modal, PageHeader, SearchBox, SelectField, StatusBadge } from "../components/common/UI";

const blank = { workDate: today(), hours: "", minutes: "", project: "", category: "Development", workDetails: "", workUrl: "", notes: "", isOffDay: false, offDayType: "Weekly off", attachmentName: "", attachmentType: "", status: "draft" };
export default function WorkPage({ history = false }) {
  const { currentUser, isAdmin } = useAuth();
  const { workLogs, profiles, employeeId, financial, action } = useAppData();
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(history ? "" : isAdmin ? "submitted" : "");
  const [errors, setErrors] = useState({});
  const rate = profiles.find((item) => item.userId === employeeId)?.currentHourlyRate || 0;
  const rows = useMemo(() => workLogs.filter((item) => item.employeeId === employeeId && (!status || item.status === status) && `${item.project} ${item.workDetails}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => b.workDate.localeCompare(a.workDate)), [workLogs, employeeId, search, status]);
  const open = (item) => {
    setEditing(item || null);
    setForm(item ? { ...item, hours: Math.floor(item.totalMinutes / 60), minutes: item.totalMinutes % 60 } : blank);
    setErrors({});
    setModal(true);
  };
  const submit = async (e, nextStatus) => {
    e.preventDefault();
    const totalMinutes = Number(form.hours || 0) * 60 + Number(form.minutes || 0);
    const nextErrors = {};
    if (form.workDate > today()) nextErrors.workDate = "Future work dates are not allowed.";
    if (!form.isOffDay && !form.project.trim()) nextErrors.project = "Project is required.";
    if (!form.isOffDay && !form.workDetails.trim()) nextErrors.workDetails = "Work details are required.";
    if (!form.isOffDay && totalMinutes <= 0) nextErrors.hours = "Enter a work duration.";
    if (Number(form.minutes) < 0 || Number(form.minutes) > 59) nextErrors.minutes = "Minutes must be between 0 and 59.";
    if (!validUrl(form.workUrl)) nextErrors.workUrl = "Enter a valid http(s) URL.";
    if (rate <= 0) nextErrors.rate = "Hourly rate must be greater than zero.";
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);
    const duplicate = workLogs.some((item) => item.employeeId === employeeId && item.workDate === form.workDate && item.id !== editing?.id);
    if (duplicate && !confirm("Another work entry exists for this date. Add this entry anyway?")) return;
    const payload = {
      ...form, employeeId, totalMinutes: form.isOffDay ? 0 : totalMinutes, hourlyRateSnapshot: editing?.hourlyRateSnapshot || rate,
      calculatedAmount: form.isOffDay ? 0 : Math.round((totalMinutes / 60) * (editing?.hourlyRateSnapshot || rate) * 100) / 100,
      status: form.isOffDay ? "off_day" : nextStatus, rejectionReason: nextStatus === "submitted" ? "" : form.rejectionReason || "",
    };
    await action(() => dataService.saveWorkLog(payload, currentUser, editing?.id), editing ? "Work entry updated." : "Work entry saved.");
    setModal(false);
  };
  const review = async (item, mode) => {
    const reason = mode === "reject" ? prompt("Enter the rejection reason:") : "";
    if (mode === "reject" && !reason) return;
    await action(() => dataService.reviewWork(item.id, mode, reason, currentUser.id), `Work ${mode === "approve" ? "approved" : "rejected"}.`);
  };
  const remove = async (item) => {
    if (confirm("Delete this work entry?")) await action(() => dataService.deleteRecord("workLogs", item.id), "Work entry deleted.");
  };
  return <div className="min-w-0"><PageHeader title={history ? "Work History" : "Daily Work"} description={isAdmin ? "Review and manage employee work entries." : "Record, save and submit your daily work."} action={!isAdmin && <Button className="w-full sm:w-auto" onClick={() => open()}><Plus size={17} /> Add Work</Button>} />
    <div className="mb-4 grid gap-3 rounded-xl border bg-white p-4 sm:grid-cols-2"><SearchBox value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search project or details" /><select className={`${inputClass} mt-0`} value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{WORK_STATUSES.map((item) => <option key={item}>{item}</option>)}</select></div>
    <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">{rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-4">Date</th><th>Project</th><th>Hours</th><th>Rate</th><th>Amount</th><th>Status</th><th>Advance adjusted</th><th>Actions</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id} className="border-t"><td className="p-4">{dateLabel(item.workDate)}</td><td><div className="font-medium">{item.project}</div><div className="max-w-xs truncate text-xs text-slate-500">{item.workDetails}</div></td><td>{minutesLabel(item.totalMinutes)}</td><td>{money(item.hourlyRateSnapshot)}</td><td>{money(item.calculatedAmount)}</td><td><StatusBadge status={item.status} /></td><td>{money(financial.advanceAdjustments.find((entry) => entry.workLogId === item.id)?.adjustedAmount || 0)}</td><td><div className="flex gap-1">{((!isAdmin && ["draft", "rejected"].includes(item.status)) || isAdmin) && <button className="rounded p-2 hover:bg-slate-100" onClick={() => open(item)} title="Edit"><Edit3 size={17} /></button>}{isAdmin && item.status === "submitted" && <><button className="rounded p-2 text-emerald-600 hover:bg-emerald-50" onClick={() => review(item, "approve")} title="Approve"><Check size={18} /></button><button className="rounded p-2 text-red-600 hover:bg-red-50" onClick={() => review(item, "reject")} title="Reject"><X size={18} /></button></>}{isAdmin && <button className="rounded p-2 text-red-600 hover:bg-red-50" onClick={() => remove(item)} title="Delete"><Trash2 size={17} /></button>}</div></td></tr>)}</tbody></table></div> : <EmptyState text="No work entries match these filters." />}</div>
    {modal && <Modal title={editing ? "Edit work entry" : "Add daily work"} onClose={() => setModal(false)} wide><form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => submit(e, isAdmin ? form.status : form.isOffDay ? "off_day" : "submitted")}>
      <Field label="Work date" error={errors.workDate}><input type="date" max={today()} className={inputClass} value={form.workDate} onChange={(e) => setForm({ ...form, workDate: e.target.value })} /></Field>
      <Field label={`Hourly rate (${money(editing?.hourlyRateSnapshot || rate)})`} error={errors.rate}><input disabled className={`${inputClass} bg-slate-100`} value={money(editing?.hourlyRateSnapshot || rate)} /></Field>
      <label className="flex items-center gap-2 sm:col-span-2"><input type="checkbox" checked={form.isOffDay} onChange={(e) => setForm({ ...form, isOffDay: e.target.checked })} /> Mark as off day</label>
      {!form.isOffDay && <><Field label="Hours" error={errors.hours}><input type="number" min="0" className={inputClass} value={form.hours} onChange={(e) => setForm({ ...form, hours: e.target.value })} /></Field><Field label="Minutes" error={errors.minutes}><input type="number" min="0" max="59" className={inputClass} value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} /></Field><Field label="Project or task" error={errors.project}><input className={inputClass} value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value })} /></Field><SelectField label="Category"><>{CATEGORIES.map((item) => <option key={item}>{item}</option>)}</></SelectField><Field label="Work details" error={errors.workDetails}><textarea className={inputClass} rows="4" value={form.workDetails} onChange={(e) => setForm({ ...form, workDetails: e.target.value })} /></Field><Field label="Task link" error={errors.workUrl}><input className={inputClass} placeholder="https://..." value={form.workUrl} onChange={(e) => setForm({ ...form, workUrl: e.target.value })} /></Field></>}
      {form.isOffDay && <Field label="Off day type"><input className={inputClass} value={form.offDayType} onChange={(e) => setForm({ ...form, offDayType: e.target.value })} /></Field>}
      <Field label="Notes"><textarea className={inputClass} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field><Field label="Attachment"><input type="file" className={inputClass} onChange={(e) => setForm({ ...form, attachmentName: e.target.files[0]?.name || "", attachmentType: e.target.files[0]?.type || "" })} />{form.attachmentName && <span className="mt-1 block text-xs text-slate-500">{form.attachmentName}</span>}</Field>
      <div className="flex flex-col gap-2 sm:col-span-2 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Button>{!isAdmin && !form.isOffDay && <Button type="button" variant="secondary" onClick={(e) => submit(e, "draft")}>Save draft</Button>}<Button type="submit">{isAdmin ? "Save changes" : form.isOffDay ? "Save off day" : "Submit work"}</Button></div>
    </form></Modal>}
  </div>;
}
