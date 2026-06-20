import { X, Search, Inbox } from "lucide-react";

export function Button({ className = "", variant = "primary", ...props }) {
  const styles = variant === "danger" ? "bg-red-600 text-white hover:bg-red-700" : variant === "secondary" ? "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50" : "bg-primary text-white hover:bg-blue-700";
  return <button className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 text-center text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`} {...props} />;
}
export function Field({ label, error, children }) {
  return <label className="block text-sm font-medium text-slate-700">{label}{children}<span className="mt-1 block text-xs text-red-600">{error}</span></label>;
}
export const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-blue-100";
export function SelectField({ label, error, children, ...props }) {
  return <Field label={label} error={error}><select className={inputClass} {...props}>{children}</select></Field>;
}
export function Modal({ title, children, onClose, wide = false }) {
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <section role="dialog" aria-modal="true" aria-label={title} className={`max-h-[95dvh] w-full overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl ${wide ? "max-w-4xl" : "max-w-xl"}`}>
      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b bg-white px-4 py-4 sm:px-5"><h2 className="min-w-0 text-lg font-bold">{title}</h2><button className="shrink-0 rounded-lg p-2 hover:bg-slate-100" onClick={onClose} aria-label="Close"><X size={20} /></button></header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  </div>;
}
export function StatusBadge({ status }) {
  const colors = { approved: "bg-emerald-100 text-emerald-700", submitted: "bg-amber-100 text-amber-700", rejected: "bg-red-100 text-red-700", draft: "bg-slate-100 text-slate-700", off_day: "bg-purple-100 text-purple-700", salary_payment: "bg-blue-100 text-blue-700", salary_advance: "bg-orange-100 text-orange-700", bonus: "bg-emerald-100 text-emerald-700", deduction: "bg-red-100 text-red-700", advance_repayment: "bg-cyan-100 text-cyan-700" };
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${colors[status] || "bg-slate-100 text-slate-700"}`}>{status?.replaceAll("_", " ")}</span>;
}
export function EmptyState({ text = "No records found." }) {
  return <div className="flex flex-col items-center gap-2 py-12 text-center text-slate-500"><Inbox /><p>{text}</p></div>;
}
export function PageHeader({ title, description, action }) {
  return <div className="mb-6 flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div className="min-w-0"><h1 className="break-words text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h1><p className="mt-1 max-w-3xl text-sm leading-6 text-slate-500">{description}</p></div>{action && <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center [&>button]:w-full sm:[&>button]:w-auto">{action}</div>}</div>;
}
export function SearchBox({ value, onChange, placeholder = "Search..." }) {
  return <div className="relative"><Search className="absolute left-3 top-3 text-slate-400" size={17} /><input className={`${inputClass} mt-0 pl-9`} value={value} onChange={onChange} placeholder={placeholder} /></div>;
}
export function Spinner() {
  return <div className="flex min-h-64 items-center justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-blue-200 border-t-primary" /></div>;
}
