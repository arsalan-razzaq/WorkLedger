import { useState } from "react";
import { BriefcaseBusiness, Eye, EyeOff } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { Button, Field, inputClass } from "../components/common/UI";

export default function LoginPage() {
  const { currentUser, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "admin@example.com", password: "Admin@123" });
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  if (currentUser) return <Navigate to={`/${currentUser.role}/dashboard`} replace />;
  const submit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return toast.error("Email and password are required.");
    setSaving(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome, ${user.name}`);
      navigate(`/${user.role}/dashboard`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };
  const useDemo = (role) => setForm(role === "admin" ? { email: "admin@example.com", password: "Admin@123" } : { email: "employee@example.com", password: "Employee@123" });
  return <main className="grid min-h-screen bg-slate-50 lg:grid-cols-2">
    <section className="hidden bg-navy p-16 text-white lg:flex lg:flex-col lg:justify-between"><div className="flex items-center gap-3 text-xl font-bold"><BriefcaseBusiness className="text-blue-400" /> WorkLedger</div><div><h1 className="max-w-lg text-5xl font-bold leading-tight">Work, salary and advances in one clear ledger.</h1><p className="mt-6 max-w-lg text-lg text-slate-300">Track approved hours, salary payments, recoveries and employee balances with deterministic local calculations.</p></div><p className="text-sm text-slate-400">Frontend-only demonstration · Data remains in this browser</p></section>
    <section className="flex items-center justify-center p-5"><form onSubmit={submit} className="w-full max-w-md rounded-2xl border bg-white p-7 shadow-sm"><div className="mb-7 lg:hidden"><div className="flex items-center gap-2 text-xl font-bold text-navy"><BriefcaseBusiness /> WorkLedger</div></div><h2 className="text-3xl font-bold">Sign in</h2><p className="mt-2 text-sm text-slate-500">Use either demo account below.</p><div className="mt-7 space-y-4"><Field label="Email"><input className={inputClass} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field><Field label="Password"><div className="relative"><input className={`${inputClass} pr-11`} type={show ? "text" : "password"} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /><button type="button" className="absolute right-3 top-4 text-slate-400" onClick={() => setShow(!show)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></Field><Button className="w-full" disabled={saving}>{saving ? "Signing in..." : "Sign in"}</Button></div><div className="mt-6 grid grid-cols-2 gap-3"><Button type="button" variant="secondary" onClick={() => useDemo("admin")}>Admin demo</Button><Button type="button" variant="secondary" onClick={() => useDemo("employee")}>Employee demo</Button></div><div className="mt-5 rounded-xl bg-slate-50 p-4 text-xs text-slate-600"><p><strong>Admin:</strong> admin@example.com / Admin@123</p><p className="mt-1"><strong>Employee:</strong> employee@example.com / Employee@123</p></div></form></section>
  </main>;
}
