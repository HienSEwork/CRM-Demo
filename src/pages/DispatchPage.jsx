import React from 'react';
import { useApp } from '../context/AppContext';
import { Trash2 } from 'lucide-react';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';

export function DispatchPage() {
  const { 
    dispatchFrom, dispatchTo, setDispatchFrom, setDispatchTo, DISPATCH_STAGES, 
    filteredDispatchOrders, findCustomer, findMachine, canAdvanceOrder, canDeleteOrder, 
    deleteDispatchOrder, salesList, canAssignTech, assignTech, techList, advanceStage, 
    setCompletingOrder 
  } = useApp();

  return (
    <>
      <h1 className="text-lg font-medium text-gray-900 mb-1">Điều phối kỹ thuật</h1>
      <p className="text-sm text-gray-500 mb-3">Sale chốt lịch → tiếp nhận → kỹ thuật thực hiện → hoàn thành</p>
      <DateRangeFilter label="Lọc theo ngày hẹn:" from={dispatchFrom} to={dispatchTo} setFrom={setDispatchFrom} setTo={setDispatchTo} />
      <div className="grid grid-cols-4 gap-3">
        {DISPATCH_STAGES.map((stage, idx) => (
          <div key={stage.key} className="bg-gray-50 rounded-lg p-2 min-h-[200px]">
            <p className="text-xs font-medium text-gray-500 mb-2 px-1">{stage.label}</p>
            <div className="flex flex-col gap-2">
              {filteredDispatchOrders.filter((o) => o.trangThai === stage.key).map((o) => {
                const cust = findCustomer(o.customerId);
                const machine = findMachine(o.customerId, o.machineId);
                const nextStage = DISPATCH_STAGES[idx + 1];
                const canAdvance = canAdvanceOrder(o);
                const canDelete = canDeleteOrder(o, stage.key);
                return (
                  <div key={o.id} className="bg-white border border-gray-200 rounded-lg p-2.5">
                    <div className="flex justify-between items-start gap-1">
                      <p className="text-sm font-medium">{cust?.name}</p>
                      {canDelete && (
                        <button onClick={() => deleteDispatchOrder(o.id)} className="text-gray-300 hover:text-red-600 shrink-0"><Trash2 size={14} /></button>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{machine?.tenMay} · hẹn {o.ngayHen}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Sale điều phối: {salesList.find((s) => s.id === o.saleId)?.name || cust?.name && (salesList.find((s) => s.id === cust.saleId)?.name || "—") || "—"}</p>
                    {canAssignTech ? (
                      <select value={o.kyThuatId} onChange={(e) => assignTech(o.id, e.target.value)}
                        className="w-full mt-1.5 border border-gray-200 rounded-md text-xs px-1.5 py-1">
                        {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                      </select>
                    ) : (
                      <p className="text-xs text-gray-500 mt-1.5">KTV: {techList.find((k) => k.id === o.kyThuatId)?.name || "—"}</p>
                    )}
                    {canAdvance && nextStage && stage.key !== "dang_thuc_hien" && (
                      <button onClick={() => advanceStage(o.id, nextStage.key)}
                        className="w-full mt-1.5 text-xs border border-gray-300 rounded-md py-1 hover:bg-gray-50">
                        Chuyển sang: {nextStage.label}
                      </button>
                    )}
                    {canAdvance && stage.key === "dang_thuc_hien" && (
                      <button onClick={() => setCompletingOrder(o)}
                        className="w-full mt-1.5 text-xs bg-gray-900 text-white rounded-md py-1">
                        Hoàn thành
                      </button>
                    )}
                    {stage.key === "hoan_thanh" && o.loaiLoiThay && o.loaiLoiThay.length > 0 && (
                      <p className="text-xs text-gray-400 mt-1 truncate" title={o.loaiLoiThay.join(", ")}>Đã thay: {o.loaiLoiThay.join(", ")}</p>
                    )}
                    {stage.key === "hoan_thanh" && o.anh && (
                      <img src={o.anh} alt="Ảnh thực hiện" className="w-full h-16 object-cover rounded-md mt-1.5" />
                    )}
                    {stage.key === "hoan_thanh" && (
                      <div className="text-xs text-gray-400 mt-1">
                        {o.giamGia > 0 && (
                          <span className="line-through text-orange-400 mr-1">{((o.chiPhi || 0) + o.giamGia).toLocaleString("vi-VN")}đ</span>
                        )}
                        {o.chiPhi ? <span className={o.giamGia > 0 ? "font-medium text-gray-600" : ""}>{o.chiPhi.toLocaleString("vi-VN")} đ</span> : ""}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredDispatchOrders.filter((o) => o.trangThai === stage.key).length === 0 && (
                <p className="text-xs text-gray-300 px-1">Trống</p>
              )}
            </div>
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 mt-3">Tạo lịch mới từ trang Khách hàng, mở chi tiết khách hàng và bấm "Tạo lịch chăm sóc" trên từng máy lọc.</p>
    </>
  );
}
