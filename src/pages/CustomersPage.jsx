import React from 'react';
import { Users, AlertTriangle, Clock, Search, Pencil, Trash2, CheckCircle2, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImportExportBar } from '../components/ui/ImportExportBar';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';
import { TierBadge } from '../components/ui/TierBadge';

export function CustomersPage() {
  const { 
    role, canManageCustomers, exportCustomers, importCustomers, 
    setEditing, setShowForm, stats, query, setQuery, areaFilter, 
    setAreaFilter, statusFilter, setStatusFilter, hangFilter, 
    setHangFilter, customerDueFrom, customerDueTo, setCustomerDueFrom, 
    setCustomerDueTo, filtered, STATUS_META, setDetailId, 
    canReassignSale, reassignSale, salesList, deleteCustomer, 
    AREAS, TIERS, TIER_META, rows, machineCatalog
  } = useApp();

  const unknownMachineCustomers = rows.filter(c => c.may?.some(m => !machineCatalog.some(mc => mc.tenMay === m.tenMay)));
  const [unknownPage, setUnknownPage] = React.useState(1);
  const itemsPerPage = 10;
  const unknownPages = Math.ceil(unknownMachineCustomers.length / itemsPerPage);
  const paginatedUnknown = unknownMachineCustomers.slice((unknownPage - 1) * itemsPerPage, unknownPage * itemsPerPage);

  return (
    <>
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Quản lý khách hàng</h1>
          <p className="text-sm text-gray-500 mt-1">Hệ thống tự động tính hạn thay lõi theo 3 loại mặc định (123: 6 tháng, Chức năng: 12 tháng, RO: 16 tháng)</p>
        </div>
        {canManageCustomers && (
          <div className="flex gap-3">
            <ImportExportBar onExport={exportCustomers} onImport={importCustomers} />
            <button onClick={() => { setEditing(null); setShowForm(true); }}
              className="bg-blue-600 hover:bg-blue-700 transition-colors text-white rounded-lg px-4 py-2 text-sm flex items-center gap-2 shadow-sm">
              <Plus size={16} /> Thêm khách hàng
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 shadow-sm rounded-xl p-4">
          <p className="text-sm text-gray-500 flex items-center gap-1.5"><Users size={16} className="text-gray-400" />Tổng khách hàng</p>
          <p className="text-2xl font-semibold mt-2 text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-red-50 border border-red-100 shadow-sm rounded-xl p-4">
          <p className="text-sm text-red-700 flex items-center gap-1.5"><AlertTriangle size={16} className="text-red-500" />Quá hạn</p>
          <p className="text-2xl font-semibold mt-2 text-red-800">{stats.overdue}</p>
        </div>
        <div className="bg-amber-50 border border-amber-100 shadow-sm rounded-xl p-4">
          <p className="text-sm text-amber-700 flex items-center gap-1.5"><Clock size={16} className="text-amber-500" />Đến hạn 7 ngày</p>
          <p className="text-2xl font-semibold mt-2 text-amber-800">{stats.due}</p>
        </div>
        <div className="bg-green-50 border border-green-100 shadow-sm rounded-xl p-4">
          <p className="text-sm text-green-700 flex items-center gap-1.5"><CheckCircle2 size={16} className="text-green-500" />An toàn</p>
          <p className="text-2xl font-semibold mt-2 text-green-800">{stats.safe}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="flex gap-3 mb-4 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
            <input className="w-full border border-gray-300 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              placeholder="Tìm tên, mã KH, SĐT hoặc địa chỉ..." value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}>
            <option>Tất cả khu vực</option>
            {AREAS.map((a) => <option key={a}>{a}</option>)}
          </select>
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option>Tất cả trạng thái</option><option>Quá hạn</option><option>Đến hạn</option><option>An toàn</option>
          </select>
          <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none" value={hangFilter} onChange={(e) => setHangFilter(e.target.value)}>
            <option>Tất cả hạng</option>
            {TIERS.map((t) => <option key={t} value={t}>{TIER_META[t].label}</option>)}
          </select>
        </div>

        <DateRangeFilter label="Lọc theo hạn thay lõi:" from={customerDueFrom} to={customerDueTo} setFrom={setCustomerDueFrom} setTo={setCustomerDueTo} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200 text-gray-600">
            <tr>
              <th className="text-left px-4 py-3 font-semibold">Trạng thái</th>
              <th className="text-left px-4 py-3 font-semibold">Khách hàng</th>
              <th className="text-left px-4 py-3 font-semibold">Hạng</th>
              <th className="text-left px-4 py-3 font-semibold">SĐT</th>
              <th className="text-left px-4 py-3 font-semibold">Khu vực</th>
              <th className="text-left px-4 py-3 font-semibold">Sale phụ trách</th>
              {canManageCustomers && <th className="text-left px-4 py-3 font-semibold">Thao tác</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filtered.map((c) => {
              const meta = STATUS_META[c.worst.status];
              return (
                <tr key={c.id} className="hover:bg-blue-50/50 transition-colors align-top group">
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-md font-medium border ${meta.bg.replace('bg-', 'border-').replace('100', '200')} ${meta.bg} ${meta.text}`}>
                      {meta.label}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setDetailId(c.id)} className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">{c.name}</button>
                    {c.maKH && <span className="block text-xs text-gray-500 mt-0.5">{c.maKH}</span>}
                  </td>
                  <td className="px-4 py-3"><TierBadge hang={c.hang} /></td>
                  <td className="px-4 py-3 text-gray-700">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-700">{c.area}</td>
                  <td className="px-4 py-3">
                    {canReassignSale ? (
                      <select value={c.saleId || ""} onChange={(e) => reassignSale(c.id, e.target.value)}
                        className="border border-gray-200 rounded-md text-xs px-2 py-1.5 focus:ring-2 focus:ring-blue-500 outline-none w-full max-w-[140px] bg-white">
                        <option value="">Chưa phân công</option>
                          {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                      </select>
                    ) : (
                      <span className="text-sm text-gray-700">{salesList.find((s) => s.id === c.saleId)?.name || "Chưa phân công"}</span>
                    )}
                  </td>
                  {canManageCustomers && (
                    <td className="px-4 py-3">
                      <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { setEditing(c); setShowForm(true); }} className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"><Pencil size={15} /></button>
                        <button onClick={() => deleteCustomer(c.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={canManageCustomers ? 7 : 6} className="text-center text-gray-500 py-12">
                  <div className="flex flex-col items-center justify-center">
                    <Search size={32} className="text-gray-300 mb-3" />
                    <p className="text-base">Không tìm thấy khách hàng phù hợp.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {unknownMachineCustomers.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-medium text-gray-900 mb-3 flex items-center gap-2">
            <AlertTriangle size={18} className="text-amber-500" /> Khách hàng có Thiết bị không tồn tại trong hệ thống
          </h2>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-amber-50 border-b border-gray-200 text-gray-600">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Khách hàng</th>
                  <th className="text-left px-4 py-3 font-semibold">Thiết bị lỗi</th>
                  <th className="text-left px-4 py-3 font-semibold">SĐT</th>
                  <th className="text-left px-4 py-3 font-semibold">Sale phụ trách</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {paginatedUnknown.map((c) => {
                  const unknownMachines = c.may?.filter(m => !machineCatalog.some(mc => mc.tenMay === m.tenMay)) || [];
                  return (
                    <tr key={c.id} className="hover:bg-amber-50/50 transition-colors align-top">
                      <td className="px-4 py-3">
                        <button onClick={() => setDetailId(c.id)} className="font-semibold text-gray-900 hover:text-blue-600 transition-colors">{c.name}</button>
                      </td>
                      <td className="px-4 py-3 text-red-600">
                        {unknownMachines.map(m => m.tenMay).join(", ")}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{c.phone}</td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-700">{salesList.find((s) => s.id === c.saleId)?.name || "Chưa phân công"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {unknownPages > 1 && (
              <div className="px-4 py-3 border-t border-gray-200 bg-gray-50 flex items-center justify-between">
                <span className="text-sm text-gray-500">Trang {unknownPage} / {unknownPages}</span>
                <div className="flex gap-2">
                  <button disabled={unknownPage === 1} onClick={() => setUnknownPage(p => p - 1)} className="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50">Trước</button>
                  <button disabled={unknownPage === unknownPages} onClick={() => setUnknownPage(p => p + 1)} className="px-3 py-1 bg-white border border-gray-300 rounded text-sm disabled:opacity-50">Sau</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
