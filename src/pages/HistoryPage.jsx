import React from 'react';
import { useApp } from '../context/AppContext';
import { ClipboardList } from 'lucide-react';
import { ImportExportBar } from '../components/ui/ImportExportBar';
import { DateRangeFilter } from '../components/ui/DateRangeFilter';

export function HistoryPage() {
  const { exportBills, historyFrom, historyTo, setHistoryFrom, setHistoryTo, billStats, filteredHistory, setHistoryDetail, revenueBySale, revenueByTech } = useApp();

  return (
    <>
          <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
              <h1 className="text-lg font-medium text-gray-900">Hóa đơn</h1>
              <ImportExportBar onExport={exportBills} onImport={() => {}} accept=".csv" />
            </div>
            <p className="text-sm text-gray-500 mb-3">Hóa đơn được tạo tự động từ mỗi lần hoàn thành điều phối kỹ thuật. Bấm một dòng để xem chi tiết.</p>
            <DateRangeFilter label="Lọc theo ngày chăm sóc:" from={historyFrom} to={historyTo} setFrom={setHistoryFrom} setTo={setHistoryTo} />

            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 flex items-center gap-1"><ClipboardList size={13} />Số hóa đơn</p>
                <p className="text-xl font-medium mt-1">{billStats.count}</p>
              </div>
              <div className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-300 flex items-center gap-1">Tổng thanh toán</p>
                <p className="text-xl font-medium mt-1 text-white">{billStats.total.toLocaleString("vi-VN")} đ</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-500 flex items-center gap-1">Trung bình / hóa đơn</p>
                <p className="text-xl font-medium mt-1">{billStats.avg.toLocaleString("vi-VN")} đ</p>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg overflow-hidden mb-5">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="text-left px-3 py-2 font-medium">Ngày</th>
                    <th className="text-left px-3 py-2 font-medium">Khách hàng</th>
                    <th className="text-left px-3 py-2 font-medium">Máy</th>
                    <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                    <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                    <th className="text-left px-3 py-2 font-medium">Sale điều phối</th>
                    <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                    <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHistory.map((h) => (
                    <tr key={h.id} onClick={() => setHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                      <td className="px-3 py-2 text-gray-600">{h.ngay}</td>
                      <td className="px-3 py-2 text-gray-900 hover:underline">{h.customer}</td>
                      <td className="px-3 py-2 text-gray-600">{h.tenMay}</td>
                      <td className="px-3 py-2 text-gray-600">{h.loi || "—"}</td>
                      <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                        {h.giamGia > 0 && (
                          <div className="text-xs text-orange-400 line-through">{((h.chiPhi || 0) + h.giamGia).toLocaleString("vi-VN")} đ</div>
                        )}
                        <div className={h.giamGia > 0 ? "font-medium text-gray-800" : ""}>{h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</div>
                      </td>
                      <td className="px-3 py-2 text-gray-600">{h.saleTen || "—"}</td>
                      <td className="px-3 py-2 text-gray-600">{h.kyThuatVien || "—"}</td>
                      <td className="px-3 py-2 text-gray-600 truncate max-w-[160px]">{h.ghiChu || "—"}</td>
                    </tr>
                  ))}
                  {filteredHistory.length === 0 && (
                    <tr><td colSpan={8} className="text-center text-gray-400 py-6 text-sm">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div>
                <p className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-1.5"><ClipboardList size={16} className="text-gray-400" />Doanh số theo Sale (Tính lương)</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium">Sale</th>
                        <th className="text-left px-3 py-2 font-medium text-center">Số HĐ</th>
                        <th className="text-right px-3 py-2 font-medium">Tổng thanh toán</th>
                      </tr>
                    </thead>
                    <tbody>
                      {revenueBySale.map((r, i) => (
                        <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-3 py-2 text-gray-900">{r.ten}</td>
                          <td className="px-3 py-2 text-gray-600 text-center">{r.count}</td>
                          <td className="px-3 py-2 text-gray-900 font-medium text-right">{r.total.toLocaleString("vi-VN")} đ</td>
                        </tr>
                      ))}
                      {revenueBySale.length === 0 && <tr><td colSpan={3} className="text-center text-gray-400 py-4 text-sm">Chưa có dữ liệu</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-1.5"><ClipboardList size={16} className="text-gray-400" />Doanh số theo Kỹ thuật viên</p>
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500">
                      <tr>
                        <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                        <th className="text-left px-3 py-2 font-medium text-center">Số HĐ</th>
                        <th className="text-right px-3 py-2 font-medium">Tổng thanh toán</th>
                      </tr>
                    </thead>
                    <tbody>
                      {revenueByTech.map((r, i) => (
                        <tr key={i} className="border-t border-gray-100 hover:bg-gray-50">
                          <td className="px-3 py-2 text-gray-900">{r.ten}</td>
                          <td className="px-3 py-2 text-gray-600 text-center">{r.count}</td>
                          <td className="px-3 py-2 text-gray-900 font-medium text-right">{r.total.toLocaleString("vi-VN")} đ</td>
                        </tr>
                      ))}
                      {revenueByTech.length === 0 && <tr><td colSpan={3} className="text-center text-gray-400 py-4 text-sm">Chưa có dữ liệu</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
    </>
  );
}
