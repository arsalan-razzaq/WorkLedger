import { Link } from "react-router-dom";
export default function NotFoundPage() {
  return <main className="grid min-h-screen place-items-center bg-slate-50 p-5 text-center"><div><div className="text-7xl font-bold text-primary">404</div><h1 className="mt-4 text-2xl font-bold">Page not found</h1><p className="mt-2 text-slate-500">The requested page does not exist.</p><Link className="mt-6 inline-block rounded-lg bg-primary px-5 py-3 font-semibold text-white" to="/">Return home</Link></div></main>;
}
