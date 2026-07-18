import { GENERIC_LOI_TYPES } from '../data/seed';

// ---------- CSV import / export helpers ----------
export function csvEscape(v) {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}
export function toCSV(rows, columns) {
  const header = columns.map((c) => csvEscape(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => csvEscape(c.value(r))).join(","));
  return [header, ...body].join("\r\n");
}
export function downloadCSV(filename, csv) {
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
export function parseCSV(text) {
  const rows = [];
  let i = 0, field = "", row = [], inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    } else {
      if (c === '"') { inQuotes = true; i++; continue; }
      if (c === ",") { row.push(field); field = ""; i++; continue; }
      if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = ""; i++; continue;
      }
      field += c; i++; continue;
    }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || (r[0] !== undefined && r[0] !== ""));
}
export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsText(file, "utf-8");
  });
}

// ---------- Date & Status Helpers ----------
export const todayISO = () => new Date().toISOString().slice(0, 10);
export function addMonths(dateStr, months) {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(a, b) {
  return Math.round((new Date(a) - new Date(b)) / 86400000);
}
export function loiStatus(loi) {
  const due = addMonths(loi.ngayThay, loi.chuKy);
  const daysLeft = daysBetween(due, todayISO());
  let status = "safe";
  if (daysLeft < 0) status = "overdue";
  else if (daysLeft <= 7) status = "due";
  return { due, daysLeft, status };
}

export function customerWorstStatus(entries) {
  if (!entries || entries.length === 0) return { status: "safe", due: null, daysLeft: Infinity };
  const rank = { overdue: 2, due: 1, safe: 0 };
  const sorted = [...entries].sort((a, b) => {
    const rd = rank[b.status] - rank[a.status];
    if (rd !== 0) return rd;
    return (a.daysLeft ?? Infinity) - (b.daysLeft ?? Infinity);
  });
  return sorted[0];
}

export function effectiveLoiForMachine(machine) {
  return GENERIC_LOI_TYPES.map((e) => {
    const relevantHistory = (machine.history || []).filter((h) => (h.loaiLoiThay || []).includes(e.loaiLoi));
    const ngayThayGanNhat = relevantHistory.length > 0
      ? relevantHistory.reduce((max, h) => (h.ngay > max ? h.ngay : max), relevantHistory[0].ngay)
      : machine.ngayMua;
    const s = loiStatus({ ngayThay: ngayThayGanNhat, chuKy: e.chuKy });
    return {
      key: `${machine.id}__${e.loaiLoi}`, machineId: machine.id, tenMay: machine.tenMay,
      loaiLoi: e.loaiLoi, chuKy: e.chuKy, ngayThayGanNhat, ...s,
    };
  });
}
export function effectiveLoiForCustomer(customer) {
  return (customer.may || []).flatMap((m) => effectiveLoiForMachine(m));
}
