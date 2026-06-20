import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { BriefcaseBusiness, CalendarDays, ChartNoAxesCombined, CircleDollarSign, FileClock, LayoutDashboard, LogOut, Menu, Settings, WalletCards, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const items = [
  ["Dashboard", "dashboard", LayoutDashboard], ["Daily Work", "daily-work", CalendarDays],
  ["Work History", "work-history", FileClock], ["Payments", "payments", CircleDollarSign],
  ["Salary Advance", "salary-advance", WalletCards], ["Reports", "reports", ChartNoAxesCombined],
  ["Profile Settings", "profile", Settings],
];
export default function DashboardLayout() {
  const { currentUser, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const base = `/${currentUser.role}`;
  const sidebar = <aside className="flex h-full w-[min(18rem,85vw)] flex-col bg-navy text-white">
    <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6"><BriefcaseBusiness className="text-blue-400" /><div><div className="font-bold">WorkLedger</div><div className="text-xs text-slate-400">Salary management</div></div></div>
    <nav className="flex-1 space-y-1 p-4">{items.map(([label, path, Icon]) => <NavLink key={path} to={`${base}/${path}`} onClick={() => setOpen(false)} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-4 py-3 text-sm ${isActive ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-white/10"}`}><Icon size={18} />{label}</NavLink>)}</nav>
    <div className="border-t border-white/10 p-4"><div className="mb-3 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-blue-600 font-bold">{currentUser.name[0]}</div><div className="min-w-0"><div className="truncate text-sm font-semibold">{currentUser.name}</div><div className="text-xs capitalize text-slate-400">{currentUser.role}</div></div></div><button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10"><LogOut size={17} /> Logout</button></div>
  </aside>;
  return <div className="min-h-screen bg-slate-50">
    <div className="fixed inset-y-0 left-0 hidden lg:block">{sidebar}</div>
    {open && <div className="fixed inset-0 z-50 flex bg-slate-950/50 lg:hidden"><div>{sidebar}</div><button className="m-2 shrink-0 self-start rounded-lg bg-white p-2 sm:m-4" onClick={() => setOpen(false)} aria-label="Close navigation"><X /></button></div>}
    <div className="min-w-0 lg:pl-72"><header className="sticky top-0 z-30 flex h-16 min-w-0 items-center gap-3 border-b bg-white px-4 sm:px-7"><button className="shrink-0 rounded-lg p-2 hover:bg-slate-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu /></button><div className="min-w-0 flex-1 truncate text-sm font-medium capitalize text-slate-500">{location.pathname.split("/").at(-1).replaceAll("-", " ")}</div><div className="hidden shrink-0 text-sm text-slate-500 sm:block">{new Date().toLocaleDateString("en-PK", { dateStyle: "medium" })}</div></header><main className="min-w-0 p-3 sm:p-5 md:p-7"><Outlet /></main></div>
  </div>;
}
