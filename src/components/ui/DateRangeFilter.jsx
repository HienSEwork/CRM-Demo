import React from 'react';
import { todayISO } from '../../utils/helpers';

export function DateRangeFilter({ label, from, to, setFrom, setTo }) {
  const applyToday = () => { const t = todayISO(); setFrom(t); setTo(t); };
  const applyWeek = () => {
    const now = new Date();
    const day = (now.getDay() + 6) % 7;
    const monday = new Date(now); monday.setDate(now.getDate() - day);
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
    setFrom(monday.toISOString().slice(0, 10));
    setTo(sunday.toISOString().slice(0, 10));
  };
  const applyMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    setFrom(start.toISOString().slice(0, 10));
    setTo(end.toISOString().slice(0, 10));
  };
  return (
    <div className="flex items-center gap-2 mb-4 flex-wrap">
      <span className="text-xs text-gray-500">{label}</span>
      <input type="date" value={from || ""} onChange={(e) => setFrom(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" />
      <span className="text-xs text-gray-400">đến</span>
      <input type="date" value={to || ""} onChange={(e) => setTo(e.target.value)} className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" />
      <button onClick={applyToday} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Hôm nay</button>
      <button onClick={applyWeek} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Tuần này</button>
      <button onClick={applyMonth} className="text-xs border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Tháng này</button>
      {(from || to) && (
        <button onClick={() => { setFrom(""); setTo(""); }}
          className="text-xs text-gray-500 border border-gray-300 rounded-lg px-2 py-1.5 hover:bg-gray-50">Xóa lọc</button>
      )}
    </div>
  );
}
