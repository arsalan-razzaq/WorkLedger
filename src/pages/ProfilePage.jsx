import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useAppData } from "../context/AppDataContext";
import * as dataService from "../services/dataService";
import { resetDemoData } from "../services/seedService";
import { money, today } from "../utils/helpers";
import { Button, Field, inputClass, PageHeader } from "../components/common/UI";

export default function ProfilePage() {
  const { currentUser, isAdmin, logout } = useAuth();
  const { users, profiles, hourlyRates, employeeId, action } = useAppData();
  const navigate = useNavigate();
  const targetId = isAdmin ? employeeId : currentUser.id;
  const user = users.find((item) => item.id === targetId);
  const profile = profiles.find((item) => item.userId === targetId);
  const [form, setForm] = useState({});
  const [rate, setRate] = useState({ value: "", date: today(), reason: "" });
  useEffect(() => { if (user && profile) setForm({ name: user.name, email: user.email, password: user.password, phone: profile.phone, joiningDate: profile.joiningDate, employmentStatus: profile.employmentStatus, profileImage: profile.profileImage || "" }); }, [user, profile]);
  if (!user || !profile) return null;
  const save = async (e) => {
    e.preventDefault();
    await action(() => dataService.updateProfile(targetId, { name: form.name, password: form.password, ...(isAdmin ? { email: form.email, isActive: form.employmentStatus === "active" } : {}) }, { phone: form.phone, profileImage: form.profileImage, ...(isAdmin ? { joiningDate: form.joiningDate, employmentStatus: form.employmentStatus } : {}) }), "Profile updated.");
  };
  const changeRate = async (e) => {
    e.preventDefault();
    if (Number(rate.value) <= 0 || !rate.reason.trim()) return toast.error("A positive rate and reason are required.");
    await action(() => dataService.changeHourlyRate(targetId, Number(rate.value), rate.date, rate.reason, currentUser.id), "Hourly rate updated.");
    setRate({ value: "", date: today(), reason: "" });
  };
  const reset = async () => {
    if (!confirm("Reset all application demo records and log out?")) return;
    await resetDemoData();
    await logout();
    navigate("/login");
    toast.success("Demo data restored.");
  };
  const history = hourlyRates.filter((item) => item.employeeId === targetId).sort((a, b) => b.effectiveDate.localeCompare(a.effectiveDate));
  return <div><PageHeader title="Profile Settings" description={isAdmin ? "Manage the employee profile, status and hourly rate." : "Update your basic profile and demo password."} />
    <div className="grid gap-6 xl:grid-cols-3"><form onSubmit={save} className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm xl:col-span-2"><h2 className="text-lg font-bold">Employee profile</h2><div className="grid gap-4 sm:grid-cols-2"><Field label="Full name"><input className={inputClass} value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></Field><Field label="Email"><input type="email" className={`${inputClass} ${!isAdmin ? "bg-slate-100" : ""}`} disabled={!isAdmin} value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field><Field label="Phone number"><input className={inputClass} value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field><Field label="Joining date"><input type="date" disabled={!isAdmin} className={`${inputClass} ${!isAdmin ? "bg-slate-100" : ""}`} value={form.joiningDate || ""} onChange={(e) => setForm({ ...form, joiningDate: e.target.value })} /></Field><Field label="Demo password"><input type="password" className={inputClass} value={form.password || ""} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></Field><Field label="Employment status"><select disabled={!isAdmin} className={`${inputClass} ${!isAdmin ? "bg-slate-100" : ""}`} value={form.employmentStatus || "active"} onChange={(e) => setForm({ ...form, employmentStatus: e.target.value })}><option>active</option><option>inactive</option><option>on_leave</option><option>terminated</option></select></Field><Field label="Profile image preview URL"><input className={inputClass} value={form.profileImage || ""} onChange={(e) => setForm({ ...form, profileImage: e.target.value })} /></Field><Field label="Current hourly rate"><input disabled className={`${inputClass} bg-slate-100`} value={money(profile.currentHourlyRate)} /></Field></div><Button>Save profile</Button></form>
      <div className="space-y-6">{isAdmin && <form onSubmit={changeRate} className="space-y-4 rounded-2xl border bg-white p-6 shadow-sm"><h2 className="text-lg font-bold">Change hourly rate</h2><Field label="New rate"><input type="number" min="0.01" step="0.01" className={inputClass} value={rate.value} onChange={(e) => setRate({ ...rate, value: e.target.value })} required /></Field><Field label="Effective date"><input type="date" className={inputClass} value={rate.date} onChange={(e) => setRate({ ...rate, date: e.target.value })} required /></Field><Field label="Change reason"><textarea className={inputClass} value={rate.reason} onChange={(e) => setRate({ ...rate, reason: e.target.value })} required /></Field><Button className="w-full">Update rate</Button></form>}
      {isAdmin && <div className="rounded-2xl border border-red-200 bg-red-50 p-6"><h2 className="font-bold text-red-800">Demo data</h2><p className="mt-2 text-sm text-red-700">Restore all original seed records. This logs out the current session.</p><Button variant="danger" className="mt-4 w-full" onClick={reset}>Reset Demo Data</Button></div>}</div>
    </div>
    <section className="mt-6 overflow-hidden rounded-2xl border bg-white shadow-sm"><div className="p-5"><h2 className="font-bold">Hourly rate history</h2></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50"><tr><th className="p-4">Effective date</th><th>Rate</th><th>Reason</th></tr></thead><tbody>{history.map((item) => <tr key={item.id} className="border-t"><td className="p-4">{item.effectiveDate}</td><td>{money(item.rate)}</td><td>{item.changeReason}</td></tr>)}</tbody></table></div></section>
  </div>;
}
