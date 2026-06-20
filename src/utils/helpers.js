export const round = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;
export const id = () => globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const money = (value) => `Rs. ${round(value || 0).toLocaleString("en-PK", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
export const dateLabel = (value) => new Date(`${value}T00:00:00`).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" });
export const minutesLabel = (minutes = 0) => `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
export const today = () => new Date().toISOString().slice(0, 10);
export const validUrl = (value) => {
  if (!value) return true;
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol);
  } catch {
    return false;
  }
};
export const escapeCsv = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
export function downloadCsv(filename, rows) {
  const blob = new Blob([rows.map((row) => row.map(escapeCsv).join(",")).join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
