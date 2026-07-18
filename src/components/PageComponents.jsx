import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, Wrench, Package, Settings, Trash2, Pencil, Check, 
  X, Users, ClipboardList, Receipt, LayoutDashboard, UserCog, ShieldCheck, 
  Download, Upload, Camera, Clock, BarChart3, AlertTriangle, BadgeAlert, CheckCircle2
} from 'lucide-react';
import { 
  AREAS, TIERS, TIER_META, STATUS_META, GENERIC_LOI_TYPES, DISPATCH_STAGES,
  SALES_SEED, KY_THUAT_SEED, DEVICE_CATALOG_SEED, PARTS_CATALOG_SEED, MACHINE_CATALOG_SEED, seedData
} from '../data/seed';
import {
  csvEscape, toCSV, downloadCSV, parseCSV, readFileAsText,
  todayISO, addMonths, daysBetween, loiStatus, customerWorstStatus, effectiveLoiForMachine, effectiveLoiForCustomer
} from '../utils/helpers';
import { ImportExportBar } from './ui/ImportExportBar';
import { Modal } from './ui/Modal';
import { TierBadge } from './ui/TierBadge';
import { DateRangeFilter } from './ui/DateRangeFilter';


export function nextId(prefix) {
  return prefix + '_' + Math.random().toString(36).substring(2, 9);
}


export function CustomerForm({ initial, onSave, onClose, salesList, machineCatalog }) {
  const [form, setForm] = useState(initial || { name: "", maKH: "", hang: "", phone: "", address: "", area: AREAS[0], saleId: "" });
  const [pendingMay, setPendingMay] = useState([]);
  const [pickMachineId, setPickMachineId] = useState(machineCatalog[0]?.id || "");

  const addPendingMay = () => {
    const mc = machineCatalog.find((x) => x.id === pickMachineId);
    if (!mc) return;
    setPendingMay((ls) => [...ls, { key: nextId("p"), machineCatalogId: mc.id, tenMay: mc.tenMay, dongMay: mc.dongMay, ngayMua: todayISO() }]);
  };
  const removePendingMay = (key) => setPendingMay((ls) => ls.filter((l) => l.key !== key));
  const updatePendingDate = (key, ngayMua) => setPendingMay((ls) => ls.map((l) => (l.key === key ? { ...l, ngayMua } : l)));

  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">{initial ? "Sửa khách hàng" : "Thêm khách hàng"}</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-3">
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên khách hàng"
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <div className="flex gap-2">
          <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Mã KH (tùy chọn)"
            value={form.maKH || ""} onChange={(e) => setForm({ ...form, maKH: e.target.value })} />
          <select className="w-36 border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.hang || ""} onChange={(e) => setForm({ ...form, hang: e.target.value })}>
            <option value="">Không hạng</option>
            {TIERS.map((t) => <option key={t} value={t}>{TIER_META[t].label}</option>)}
          </select>
        </div>
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Số điện thoại"
          value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Địa chỉ"
          value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
          {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={form.saleId} onChange={(e) => setForm({ ...form, saleId: e.target.value })}>
          <option value="">Chưa phân công</option>
          {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />Máy lọc đã mua</p>
        <p className="text-xs text-gray-400 mb-2">Lõi lọc và linh phụ kiện không khai báo ở đây — kỹ thuật viên sẽ chọn khi thực hiện chăm sóc, hệ thống tự tính hạn thay dựa trên 3 loại lõi mặc định (123 / chức năng / RO).</p>
        {machineCatalog.length === 0 ? (
          <p className="text-xs text-gray-400">Danh mục máy lọc đang trống. Vào mục "Thiết bị" ở sidebar để thêm máy lọc trước.</p>
        ) : (
          <div className="flex gap-2 mb-2">
            <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={pickMachineId} onChange={(e) => setPickMachineId(e.target.value)}>
              {machineCatalog.map((mc) => <option key={mc.id} value={mc.id}>{mc.tenMay}</option>)}
            </select>
            <button type="button" onClick={addPendingMay}
              className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm</button>
          </div>
        )}
        {pendingMay.length > 0 && (
          <div className="space-y-2">
            {pendingMay.map((m) => (
              <div key={m.key} className="border border-gray-200 rounded-lg p-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{m.tenMay}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className="text-xs text-gray-400">Ngày mua:</span>
                    <input type="date" value={m.ngayMua} onChange={(e) => updatePendingDate(m.key, e.target.value)}
                      className="border border-gray-200 rounded-md text-xs px-1.5 py-1" />
                  </div>
                </div>
                <button onClick={() => removePendingMay(m.key)} className="text-gray-400 hover:text-red-600 shrink-0"><Trash2 size={15} /></button>
              </div>
            ))}
          </div>
        )}
        {pendingMay.length === 0 && <p className="text-xs text-gray-400">Chưa thêm máy lọc nào cho khách hàng này.</p>}
      </div>

      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button disabled={!form.name.trim()} onClick={() => form.name.trim() && onSave({ ...form, mayToAdd: pendingMay })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm disabled:opacity-40">Lưu</button>
      </div>
    </Modal>
  );
}

export function DetailPanel({ customer, onClose, onAddMay, onDeleteMay, onRequestDispatch, machineCatalog, canManageLoi, canRequestDispatch, salesList, onOpenHistoryDetail }) {
  const [machineId, setMachineId] = useState(machineCatalog[0]?.id || "");
  const saleName = salesList.find((s) => s.id === customer.saleId)?.name || "—";

  const allHistory = (customer.may || [])
    .flatMap((m) => (m.history || []).map((h) => ({ ...h, tenMay: m.tenMay, customer: customer.name, loi: (h.loaiLoiThay || []).join(", ") })))
    .sort((a, b) => (a.ngay < b.ngay ? 1 : -1));

  return (
    <Modal size="xl">
      <div className="flex justify-between items-start mb-5">
        <h3 className="text-lg font-medium flex items-center gap-2">{customer.name} <TierBadge hang={customer.hang} /></h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>

      {/* ---- Mục 1: Thông tin khách hàng ---- */}
      <div className="border border-gray-200 rounded-lg p-4 mb-5">
        <p className="text-sm font-medium mb-3 flex items-center gap-1.5"><Users size={14} className="text-gray-400" />Thông tin khách hàng</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          <div><span className="text-gray-400 block text-xs">Mã KH</span><span className="text-gray-800">{customer.maKH || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Hạng thành viên</span><span className="text-gray-800">{customer.hang ? <TierBadge hang={customer.hang} /> : "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Số điện thoại</span><span className="text-gray-800">{customer.phone || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Khu vực</span><span className="text-gray-800">{customer.area}</span></div>
          <div className="col-span-2"><span className="text-gray-400 block text-xs">Địa chỉ</span><span className="text-gray-800">{customer.address || "—"}</span></div>
          <div><span className="text-gray-400 block text-xs">Sale phụ trách</span><span className="text-gray-800">{saleName}</span></div>
          <div><span className="text-gray-400 block text-xs">Số máy đang theo dõi</span><span className="text-gray-800">{(customer.may || []).length}</span></div>
        </div>
      </div>

      {/* ---- Mục 2: Danh sách máy lọc đã mua (không liên kết lõi lọc cụ thể) ---- */}
      <div className="mb-5">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />Danh sách máy lọc đã mua ({(customer.may || []).length})</p>
        <div className="space-y-3">
          {(customer.may || []).map((m) => {
            const loiEntries = effectiveLoiForMachine(m);
            const worst = customerWorstStatus(loiEntries);
            const worstMeta = STATUS_META[worst.status];
            return (
              <div key={m.id} className="border border-gray-200 rounded-lg p-3">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{m.tenMay}</p>
                    <p className="text-xs text-gray-400">Ngày mua: {m.ngayMua}{worst.due ? ` · Hạn thay lõi gần nhất: ${worst.due}` : ""}</p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-md font-medium ${worstMeta.bg} ${worstMeta.text}`}>{worstMeta.label}</span>
                </div>
                {/* ---- 3 loại lõi lọc mặc định ---- */}
                <div className="bg-gray-50 rounded-lg p-2.5 mb-2 border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-1.5">3 loại lõi lọc mặc định trong máy:</p>
                  <div className="space-y-1">
                    {GENERIC_LOI_TYPES.map((loi) => {
                      const entry = loiEntries.find((e) => e.loaiLoi === loi.loaiLoi);
                      const statusMeta = STATUS_META[entry?.status || "safe"];
                      return (
                        <div key={loi.loaiLoi} className="flex items-center justify-between text-xs">
                          <div>
                            <span className="font-medium text-gray-700">{loi.loaiLoi}</span>
                            <span className="text-gray-400 ml-1">({loi.chuKy} tháng)</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-600">Thay: {entry?.ngayThayGanNhat || m.ngayMua}</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${statusMeta.bg.replace('50', '100')} ${statusMeta.text}`}>
                              {statusMeta.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {canRequestDispatch && (
                    <button onClick={() => onRequestDispatch(customer.id, m.id)}
                      className="text-xs border border-gray-300 rounded-md px-2 py-1 hover:bg-gray-50 whitespace-nowrap flex-1">Tạo lịch chăm sóc</button>
                  )}
                  {canManageLoi && (
                    <button onClick={() => onDeleteMay(customer.id, m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                  )}
                </div>
              </div>
            );
          })}
          {(customer.may || []).length === 0 && (
            <p className="text-center text-gray-400 py-5 text-sm border border-gray-200 rounded-lg">Chưa có máy lọc nào được ghi nhận.</p>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-2">Trạng thái được tính tự động theo 3 loại lõi mặc định (Lõi 123 · 6 tháng, Lõi chức năng · 12 tháng, Lõi RO · 16 tháng), không phụ thuộc dòng máy hay bảng giá lõi cụ thể.</p>

        {canManageLoi && (
          <div className="mt-3">
            {machineCatalog.length === 0 ? (
              <p className="text-xs text-gray-400">Danh mục máy lọc đang trống. Vào mục "Thiết bị" ở sidebar để thêm máy lọc trước.</p>
            ) : (
              <div className="flex gap-2">
                <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={machineId} onChange={(e) => setMachineId(e.target.value)}>
                  {machineCatalog.map((mc) => <option key={mc.id} value={mc.id}>{mc.tenMay}</option>)}
                </select>
                <button
                  onClick={() => {
                    const mc = machineCatalog.find((x) => x.id === machineId);
                    if (mc) onAddMay(customer.id, { tenMay: mc.tenMay, dongMay: mc.dongMay });
                  }}
                  className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm máy</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ---- Mục 3: Lịch sử thay lõi / hóa đơn ---- */}
      <div>
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Receipt size={14} className="text-gray-400" />Hóa đơn / lịch sử thay lõi ({allHistory.length})</p>
        <div className="border border-gray-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500">
              <tr>
                <th className="text-left px-3 py-2 font-medium">Ngày</th>
                <th className="text-left px-3 py-2 font-medium">Máy</th>
                <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                <th className="text-left px-3 py-2 font-medium">Sale điều phối</th>
                <th className="text-left px-3 py-2 font-medium">Kỹ thuật viên</th>
                <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
              </tr>
            </thead>
            <tbody>
              {allHistory.map((h) => (
                <tr key={h.id} onClick={() => onOpenHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{h.ngay}</td>
                  <td className="px-3 py-2 text-gray-800">{h.tenMay}</td>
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
              {allHistory.length === 0 && (
                <tr><td colSpan={7} className="text-center text-gray-400 py-5 text-sm">Chưa có hóa đơn / lịch sử thay lõi nào.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Modal>
  );
}

export function CreateDispatchForm({ target, techList, salesList, defaultSaleId, canChooseSale, onClose, onConfirm }) {
  const [ngayHen, setNgayHen] = useState(todayISO());
  const [kyThuatId, setKyThuatId] = useState(techList[0]?.id || "");
  const [saleId, setSaleId] = useState(defaultSaleId || salesList[0]?.id || "");
  const lockedSaleName = salesList.find((s) => s.id === (defaultSaleId || saleId))?.name || "—";
  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Tạo lịch chăm sóc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Ngày hẹn</label>
          <input type="date" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
            value={ngayHen} onChange={(e) => setNgayHen(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Kỹ thuật viên phụ trách</label>
          <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={kyThuatId} onChange={(e) => setKyThuatId(e.target.value)}>
            {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Sale điều phối (dùng để tính doanh số / lương)</label>
          {canChooseSale ? (
            <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={saleId} onChange={(e) => setSaleId(e.target.value)}>
              {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          ) : (
            <div className="w-full border border-gray-200 bg-gray-50 rounded-lg px-3 py-2 text-sm text-gray-600">{lockedSaleName} <span className="text-xs text-gray-400">(tài khoản đang đăng nhập)</span></div>
          )}
        </div>
      </div>
      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button disabled={!kyThuatId || !saleId} onClick={() => onConfirm({ ngayHen, kyThuatId, saleId })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm disabled:opacity-40">Xác nhận</button>
      </div>
    </Modal>
  );
}

export function HistoryDetailModal({ record, onClose }) {
  const tongTien = (record.chiPhi || 0) + (record.giamGia || 0);
  return (
    <Modal>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Chi tiết hóa đơn</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      <div className="space-y-2 text-sm">
        <div className="flex justify-between"><span className="text-gray-500">Khách hàng</span><span className="font-medium">{record.customer}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Máy</span><span>{record.tenMay || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Lõi đã thay</span><span>{record.loi || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Ngày chăm sóc</span><span>{record.ngay}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Tổng tiền</span><span>{tongTien.toLocaleString("vi-VN")} đ</span></div>
        {record.giamGia > 0 && (
          <div className="flex justify-between"><span className="text-gray-500">Giảm giá</span><span className="text-rose-600">-{record.giamGia.toLocaleString("vi-VN")} đ</span></div>
        )}
        <div className="flex justify-between pt-1 border-t border-gray-100"><span className="text-gray-700 font-medium">Tổng thanh toán</span><span className="font-medium">{(record.chiPhi || 0).toLocaleString("vi-VN")} đ</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Sale điều phối</span><span>{record.saleTen || "—"}</span></div>
        <div className="flex justify-between"><span className="text-gray-500">Kỹ thuật viên</span><span>{record.kyThuatVien || "—"}</span></div>
        <div>
          <span className="text-gray-500">Ghi chú</span>
          <p className="mt-1 text-gray-700">{record.ghiChu || "Không có ghi chú."}</p>
        </div>
        {record.loiChiTiet && record.loiChiTiet.length > 0 && (
          <div>
            <span className="text-gray-500">Lõi cụ thể đã dùng (theo bảng giá)</span>
            <div className="mt-1 space-y-1">
              {record.loiChiTiet.map((l, i) => (
                <div key={i} className="flex justify-between text-gray-700 text-sm">
                  <span>{l.nhom ? `[${l.nhom}] ` : ""}{l.ten} x{l.soLuong}</span>
                  <span>{(l.gia * l.soLuong).toLocaleString("vi-VN")}đ</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {record.linhKien && record.linhKien.length > 0 && (
          <div>
            <span className="text-gray-500">Linh kiện đã thay</span>
            <div className="mt-1 space-y-1">
              {record.linhKien.map((p, i) => (
                <div key={i} className="flex justify-between text-gray-700 text-sm">
                  <span>{p.ten} x{p.soLuong}</span>
                  <span>{(p.gia * p.soLuong).toLocaleString("vi-VN")}đ</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {record.anh && (
          <div>
            <span className="text-gray-500">Ảnh thực hiện</span>
            <img src={record.anh} alt="Ảnh thực hiện" className="w-full h-40 object-cover rounded-lg border border-gray-200 mt-1" />
          </div>
        )}
      </div>
      <button onClick={onClose} className="w-full mt-5 border border-gray-300 rounded-lg py-2 text-sm">Đóng</button>
    </Modal>
  );
}

export function CompleteDispatchForm({ order, machine, deviceCatalog, onClose, onComplete, techList, partsCatalog }) {
  const [phuPhi, setPhuPhi] = useState(""); // Phụ phí khác ngoài lõi/linh kiện (vd: công thợ, di chuyển) — cộng thêm vào tổng chi phí
  const [giamGia, setGiamGia] = useState(""); // Giảm giá do Sale nhập — trừ vào tổng chi phí cuối cùng
  const [kyThuatId, setKyThuatId] = useState(order.kyThuatId || techList[0].id);
  const [ghiChu, setGhiChu] = useState("");
  const [anh, setAnh] = useState(null);
  const [pickPartId, setPickPartId] = useState(partsCatalog[0]?.id || "");
  const [pickQty, setPickQty] = useState(1);
  const [usedParts, setUsedParts] = useState([]);

  // Trạng thái hiện tại (an toàn / đến hạn / quá hạn) của cả 3 loại lõi mặc định cho ĐÚNG máy này,
  // tính bằng effectiveLoiForMachine — nếu máy chưa từng thay lõi nào thì mốc tính là ngày mua máy,
  // nên ngay lần chăm sóc đầu tiên hệ thống đã biết chính xác loại lõi nào cần thay.
  const loiStatusByType = useMemo(() => (machine ? effectiveLoiForMachine(machine) : []), [machine]);

  // Loại lõi MẶC ĐỊNH (Lõi 123 / Lõi chức năng / Lõi RO) thực sự đến hạn và đã thay trong lần này —
  // đây là lựa chọn DUY NHẤT dùng để tính lại hạn bảo trì (effectiveLoiForMachine). Chỉ khi một
  // loại được chọn (tick) ở đây thì hệ thống mới cho chọn lõi cụ thể tương ứng bên dưới, và chỉ
  // loại được tick mới được tính lại chu kỳ mới.
  // QUAN TRỌNG: KHÔNG tự động tick sẵn — dù một loại lõi đang "Đến hạn"/"Quá hạn", kỹ thuật viên
  // PHẢI tự tick xác nhận đã thực sự thay loại đó trong lần chăm sóc này. Nếu tự động tick sẵn,
  // rất dễ xảy ra trường hợp chỉ thay 1 trong nhiều loại lõi đến hạn nhưng hệ thống lại tính lại
  // hạn (về "An toàn") cho cả những loại chưa thực sự được thay.
  const [selectedGenericLoi, setSelectedGenericLoi] = useState([]);
  const toggleGenericLoi = (loaiLoi) => setSelectedGenericLoi((ls) =>
    ls.includes(loaiLoi) ? ls.filter((x) => x !== loaiLoi) : [...ls, loaiLoi]);

  // Lõi cụ thể theo dòng máy (từ bảng giá LÕI LỌC), được lọc theo ĐÚNG nhóm (nhom) của loại lõi
  // mặc định đang chọn ở trên — vd tick "Lõi 123 (bộ)" thì chỉ hiện các lõi cụ thể thuộc nhóm
  // "Lõi 123 (bộ)" của đúng dòng máy này. Việc này chỉ phục vụ tra giá / tính chi phí, không ảnh
  // hưởng đến việc tính hạn thay lõi (đã tách riêng ở checkbox phía trên).
  const machineDevicesByNhom = useMemo(() => {
    const map = {};
    GENERIC_LOI_TYPES.forEach((g) => {
      map[g.loaiLoi] = machine?.dongMay ? deviceCatalog.filter((d) => d.dongMay === machine.dongMay && d.nhom === g.loaiLoi) : [];
    });
    return map;
  }, [machine, deviceCatalog]);
  const [pickDeviceIdByNhom, setPickDeviceIdByNhom] = useState({});
  const [pickQtyByNhom, setPickQtyByNhom] = useState({});
  const [usedLoi, setUsedLoi] = useState([]);

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) setAnh(URL.createObjectURL(file));
  };

  const partsTotal = usedParts.reduce((sum, p) => sum + p.gia * p.soLuong, 0);
  const addPart = () => {
    const p = partsCatalog.find((x) => x.id === pickPartId);
    if (!p || pickQty < 1) return;
    setUsedParts((ls) => {
      const existing = ls.find((l) => l.partId === p.id);
      if (existing) return ls.map((l) => (l.partId === p.id ? { ...l, soLuong: l.soLuong + pickQty } : l));
      return [...ls, { key: nextId("up"), partId: p.id, ten: p.ten, gia: p.gia, soLuong: pickQty }];
    });
    setPickQty(1);
  };
  const removePart = (key) => setUsedParts((ls) => ls.filter((l) => l.key !== key));

  const loiTotal = usedLoi.reduce((sum, l) => sum + l.gia * l.soLuong, 0);
  const addLoiForNhom = (nhom) => {
    const list = machineDevicesByNhom[nhom] || [];
    const qty = pickQtyByNhom[nhom] || 1;
    const pickId = pickDeviceIdByNhom[nhom] || list[0]?.id;
    const d = list.find((x) => x.id === pickId);
    if (!d || qty < 1) return;
    setUsedLoi((ls) => {
      const existing = ls.find((l) => l.deviceId === d.id);
      if (existing) return ls.map((l) => (l.deviceId === d.id ? { ...l, soLuong: l.soLuong + qty } : l));
      return [...ls, { key: nextId("ul"), deviceId: d.id, dongMay: d.dongMay, nhom, ten: d.loaiLoi, gia: d.gia, soLuong: qty }];
    });
    setPickQtyByNhom((p) => ({ ...p, [nhom]: 1 }));
  };
  const removeLoi = (key) => setUsedLoi((ls) => ls.filter((l) => l.key !== key));

  // Chi phí = tổng lõi đã chọn + tổng linh kiện đã chọn + phụ phí khác (nếu có) - giảm giá (nếu có).
  // Không cho nhập tay số tiền tùy ý — tránh sai lệch giữa hóa đơn và các món đã dùng. Giảm giá không
  // được vượt quá tổng trước giảm giá (không cho ra số âm).
  // subtotal = "Tổng tiền" (trước khi giảm giá); grandTotal = "Tổng thanh toán" (sau khi giảm giá).
  const subtotal = partsTotal + loiTotal + (Number(phuPhi) || 0);
  const giamGiaApplied = Math.min(Number(giamGia) || 0, subtotal);
  const grandTotal = subtotal - giamGiaApplied;

  return (
    <Modal size="lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-base font-medium">Hoàn thành & ghi nhận chăm sóc</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
      </div>
      {machine && <p className="text-xs text-gray-400 -mt-2 mb-3">Máy: <span className="text-gray-600 font-medium">{machine.tenMay}</span>{machine.dongMay ? ` · Dòng máy: ${machine.dongMay}` : ""}</p>}
      <div className="space-y-3">
        <select className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" value={kyThuatId} onChange={(e) => setKyThuatId(e.target.value)}>
          {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
        </select>
        <textarea className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Ghi chú (đã thay lõi gì, tình trạng máy...)"
          rows={2} value={ghiChu} onChange={(e) => setGhiChu(e.target.value)} />
        <label className="flex items-center gap-2 text-sm border border-dashed border-gray-300 rounded-lg px-3 py-2 cursor-pointer text-gray-500 hover:bg-gray-50">
          <Camera size={16} /> {anh ? "Đã chọn ảnh" : "Upload ảnh thực hiện"}
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>
        {anh && <img src={anh} alt="Ảnh thực hiện" className="w-full h-32 object-cover rounded-lg border border-gray-200" />}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-1 flex items-center gap-1.5"><Clock size={14} className="text-gray-400" />Lõi đã thay thực tế trong lần này (tính lại hạn bảo trì)</p>
        <p className="text-xs text-gray-400 mb-2">Danh sách dưới đây hiển thị trạng thái hiện tại của cả 3 loại lõi (tính theo ngày mua máy nếu chưa từng thay, hoặc ngày thay gần nhất của từng loại). <strong>Chỉ tick vào loại lõi mà kỹ thuật viên đã THỰC SỰ thay trong lần chăm sóc này</strong> — nếu chỉ thay 1 trong nhiều loại đang đến hạn/quá hạn, chỉ tick đúng loại đó, các loại còn lại để nguyên (không tick) để hệ thống tiếp tục cảnh báo đúng.</p>
        <div className="space-y-2">
          {GENERIC_LOI_TYPES.map((g) => {
            const checked = selectedGenericLoi.includes(g.loaiLoi);
            const optionsForNhom = machineDevicesByNhom[g.loaiLoi] || [];
            const itemsForNhom = usedLoi.filter((l) => l.nhom === g.loaiLoi);
            const st = loiStatusByType.find((e) => e.loaiLoi === g.loaiLoi);
            return (
              <div key={g.loaiLoi} className={`border rounded-lg px-3 py-2.5 ${checked ? "border-gray-900 bg-gray-50" : "border-gray-200"}`}>
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input type="checkbox" checked={checked} onChange={() => toggleGenericLoi(g.loaiLoi)} />
                  <span>{g.loaiLoi} <span className="text-gray-400">· chu kỳ {g.chuKy} tháng</span></span>
                  {st && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ml-auto shrink-0 ${STATUS_META[st.status].bg} ${STATUS_META[st.status].text}`}>
                      {STATUS_META[st.status].label} · hạn {st.due}
                    </span>
                  )}
                </label>
                {checked && (
                  <div className="mt-2 pl-6">
                    {optionsForNhom.length === 0 ? (
                      <p className="text-xs text-gray-400">
                        {machine?.dongMay
                          ? "Chưa có lõi nào trong bảng giá thuộc nhóm này cho dòng máy này. Vào mục \"Thiết bị\" ở sidebar để bổ sung."
                          : "Máy này chưa xác định dòng máy nên chưa có lõi cụ thể để chọn. Vào mục \"Thiết bị\" ở sidebar để gán dòng máy trước."}
                      </p>
                    ) : (
                      <div className="flex gap-2 mb-2">
                        <select className="flex-1 border border-gray-300 rounded-lg px-2 py-1.5 text-sm"
                          value={pickDeviceIdByNhom[g.loaiLoi] ?? optionsForNhom[0]?.id ?? ""}
                          onChange={(e) => setPickDeviceIdByNhom((p) => ({ ...p, [g.loaiLoi]: e.target.value }))}>
                          {optionsForNhom.map((d) => <option key={d.id} value={d.id}>{d.loaiLoi} · {d.gia.toLocaleString("vi-VN")}đ</option>)}
                        </select>
                        <input type="number" min={1} value={pickQtyByNhom[g.loaiLoi] ?? 1}
                          onChange={(e) => setPickQtyByNhom((p) => ({ ...p, [g.loaiLoi]: Number(e.target.value) || 1 }))}
                          className="w-16 border border-gray-300 rounded-lg px-2 py-1.5 text-sm" />
                        <button type="button" onClick={() => addLoiForNhom(g.loaiLoi)}
                          className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={15} /> Thêm</button>
                      </div>
                    )}
                    {itemsForNhom.length > 0 && (
                      <div className="space-y-1.5">
                        {itemsForNhom.map((l) => (
                          <div key={l.key} className="flex items-center justify-between text-sm border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white">
                            <span>{l.ten} <span className="text-gray-400">x{l.soLuong}</span></span>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-600">{(l.gia * l.soLuong).toLocaleString("vi-VN")}đ</span>
                              <button onClick={() => removeLoi(l.key)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Settings size={14} className="text-gray-400" />Linh kiện đã thay (tùy chọn)</p>
        {partsCatalog.length === 0 ? (
          <p className="text-xs text-gray-400">Danh mục linh kiện đang trống. Vào mục "Thiết bị" ở sidebar để thêm linh kiện trước.</p>
        ) : (
          <div className="flex gap-2 mb-2">
            <select className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" value={pickPartId} onChange={(e) => setPickPartId(e.target.value)}>
              {partsCatalog.map((p) => <option key={p.id} value={p.id}>{p.ten} · {p.gia.toLocaleString("vi-VN")}đ</option>)}
            </select>
            <input type="number" min={1} value={pickQty} onChange={(e) => setPickQty(Number(e.target.value) || 1)}
              className="w-16 border border-gray-300 rounded-lg px-2 py-2 text-sm" />
            <button type="button" onClick={addPart}
              className="bg-gray-900 text-white rounded-lg px-3 text-sm flex items-center gap-1.5 shrink-0"><Plus size={16} /> Thêm</button>
          </div>
        )}
        {usedParts.length > 0 && (
          <div className="space-y-1.5">
            {usedParts.map((p) => (
              <div key={p.key} className="flex items-center justify-between text-sm border border-gray-200 rounded-lg px-2.5 py-1.5">
                <span>{p.ten} <span className="text-gray-400">x{p.soLuong}</span></span>
                <div className="flex items-center gap-2">
                  <span className="text-gray-600">{(p.gia * p.soLuong).toLocaleString("vi-VN")}đ</span>
                  <button onClick={() => removePart(p.key)} className="text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Phụ phí khác (đ) — công thợ, di chuyển... (tùy chọn)</label>
          <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="0"
            value={phuPhi} onChange={(e) => setPhuPhi(e.target.value)} />
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Giảm giá (đ) — Sale nhập số tiền giảm cho khách (tùy chọn)</label>
          <input type="number" min={0} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="0"
            value={giamGia} onChange={(e) => setGiamGia(e.target.value)} />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="bg-gray-900 rounded-lg px-4 py-3 flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-300">Chi tiết</p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Lõi {loiTotal.toLocaleString("vi-VN")}đ + Linh kiện {partsTotal.toLocaleString("vi-VN")}đ
              {Number(phuPhi) > 0 ? ` + Phụ phí ${Number(phuPhi).toLocaleString("vi-VN")}đ` : ""}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-300">{giamGiaApplied > 0 ? "Tổng thanh toán" : "Tổng chi phí"}</p>
            {giamGiaApplied > 0 && (
              <p className="text-xs text-gray-400 line-through">{subtotal.toLocaleString("vi-VN")} đ</p>
            )}
            <p className="text-lg font-medium text-white">{grandTotal.toLocaleString("vi-VN")} đ</p>
          </div>
        </div>
        <p className="text-xs text-gray-400 mt-1.5">
          Tổng tiền (trước giảm giá): {subtotal.toLocaleString("vi-VN")}đ
          {giamGiaApplied > 0 ? ` · Giảm giá: -${giamGiaApplied.toLocaleString("vi-VN")}đ · Tổng thanh toán: ${grandTotal.toLocaleString("vi-VN")}đ` : ""}
          . Chi phí trên hóa đơn được tính tự động từ các lõi và linh kiện đã chọn ở trên, không nhập tay.
        </p>
      </div>

      <div className="flex gap-2 mt-5">
        <button onClick={onClose} className="flex-1 border border-gray-300 rounded-lg py-2 text-sm">Hủy</button>
        <button onClick={() => onComplete({ chiPhi: grandTotal, giamGia: giamGiaApplied, kyThuatId, ghiChu, anh, linhKien: usedParts.map(({ key, ...rest }) => rest), loaiLoiThay: selectedGenericLoi, loiChiTiet: usedLoi.map(({ key, ...rest }) => rest) })}
          className="flex-1 bg-gray-900 text-white rounded-lg py-2 text-sm">Xác nhận hoàn thành</button>
      </div>
    </Modal>
  );
}


export function PersonDetailModal({ person, icon: Icon, roleLabel, extraStat, history, onClose, onOpenHistoryDetail }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const filteredHistory = useMemo(
    () => history.filter((h) => (!from || h.ngay >= from) && (!to || h.ngay <= to)),
    [history, from, to]
  );
  const total = filteredHistory.reduce((sum, h) => sum + (h.chiPhi || 0), 0);
  const revenueByCustomer = useMemo(
    () => {
      const map = {};
      filteredHistory.forEach((h) => {
        const key = h.customer || "Không xác định";
        if (!map[key]) map[key] = { customer: key, count: 0, total: 0 };
        map[key].count += 1;
        map[key].total += h.chiPhi || 0;
      });
      return Object.values(map).sort((a, b) => b.total - a.total);
    },
    [filteredHistory]
  );
  const rangeLabel = from || to ? `${from || "…"} đến ${to || "…"}` : "Toàn bộ thời gian";
  const handleExportPdf = () => {
    // Build HTML content programmatically to avoid relying on window.open() (which popup blockers may reject)
    const rows = filteredHistory.map((h) => `
      <tr>
        <td>${h.ngay}</td>
        <td>${h.customer || "—"}</td>
        <td>${h.tenMay || "—"}</td>
        <td>${h.loi || "—"}</td>
        <td>${((h.chiPhi || 0) + (h.giamGia || 0)).toLocaleString("vi-VN")} đ</td>
        <td>${h.giamGia ? "-" + h.giamGia.toLocaleString("vi-VN") + " đ" : "—"}</td>
        <td>${h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</td>
        <td>${h.ghiChu || "—"}</td>
      </tr>`);
    const emptyRow = filteredHistory.length === 0
      ? `<tr><td colspan="8" style="text-align:center">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>` : "";
    const htmlContent = `<!DOCTYPE html><html><head><title>Bảng kê hóa đơn</title>
      <style>
        body { font-family: Arial, Helvetica, sans-serif; padding: 24px; color: #111827; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        p { font-size: 13px; color: #374151; margin: 4px 0; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
        th, td { border: 1px solid #d1d5db; padding: 6px 8px; text-align: left; }
        th { background: #f9fafb; }
        @media print { body { padding: 0; } }
      </style>
      </head><body>
        <h1>AquaCare CRM — Bảng kê hóa đơn</h1>
        <p>${person.name ? `${roleLabel}: <strong>${person.name}</strong> · SĐT: ${person.phone || "—"} · Địa chỉ: ${person.address || "—"}` : ""}</p>
        <p>Khoảng thời gian: <strong>${rangeLabel}</strong> · Số hóa đơn: <strong>${filteredHistory.length}</strong> · Tổng thanh toán: <strong>${total.toLocaleString("vi-VN")} đ</strong></p>
        <table>
          <thead><tr><th>Ngày</th><th>Khách hàng</th><th>Máy</th><th>Lõi đã thay</th><th>Tổng tiền</th><th>Giảm giá</th><th>Tổng thanh toán</th><th>Ghi chú</th></tr></thead>
          <tbody>${rows.join("") || emptyRow}</tbody>
        </table>
      </body></html>`;
    // Use an invisible iframe to print — no popup needed, works even with strict popup blockers
    let iframe = document.getElementById("_pdf_print_iframe");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "_pdf_print_iframe";
      iframe.style.cssText = "position:fixed;width:0;height:0;border:0;top:-9999px;left:-9999px;";
      document.body.appendChild(iframe);
    }
    const iframeDoc = iframe.contentWindow?.document;
    if (!iframeDoc) return;
    iframeDoc.open();
    iframeDoc.write(htmlContent);
    iframeDoc.close();
    setTimeout(() => {
      try { iframe.contentWindow.focus(); iframe.contentWindow.print(); } catch (err) { window.print(); }
    }, 300);
  };

  return (
    <Modal size="xl">
      <div>
        <div className="flex justify-between items-start mb-5">
          <h3 className="text-lg font-medium flex items-center gap-2">{Icon && <Icon size={18} className="text-gray-400" />}{person.name}</h3>
          <div className="flex items-center gap-2">
            <button onClick={handleExportPdf} className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex items-center gap-1.5 hover:bg-gray-50">
              <Download size={15} /> Xuất PDF
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X size={18} /></button>
          </div>
        </div>

        {/* ---- Thông tin nhân viên ---- */}
        <div className="border border-gray-200 rounded-lg p-4 mb-5">
          <p className="text-sm font-medium mb-3 flex items-center gap-1.5"><Users size={14} className="text-gray-400" />Thông tin {roleLabel}</p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
            <div><span className="text-gray-400 block text-xs">Số điện thoại</span><span className="text-gray-800">{person.phone || "—"}</span></div>
            <div><span className="text-gray-400 block text-xs">{extraStat.label}</span><span className="text-gray-800">{extraStat.value}</span></div>
            <div className="col-span-2"><span className="text-gray-400 block text-xs">Địa chỉ</span><span className="text-gray-800">{person.address || "—"}</span></div>
          </div>
        </div>

        {/* ---- Lọc hóa đơn theo thời gian ---- */}
        <DateRangeFilter label="Lọc hóa đơn theo ngày chăm sóc:" from={from} to={to} setFrom={setFrom} setTo={setTo} />
        <p className="text-xs text-gray-400 -mt-2 mb-3">Xuất PDF sẽ lấy đúng dữ liệu theo bộ lọc thời gian hiện tại ({rangeLabel}).</p>

        {/* ---- Tổng quan hóa đơn ---- */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-500 flex items-center gap-1"><ClipboardList size={13} />Số hóa đơn</p>
            <p className="text-xl font-medium mt-1">{filteredHistory.length}</p>
          </div>
          <div className="bg-gray-900 rounded-lg p-3">
            <p className="text-xs text-gray-300 flex items-center gap-1">Tổng thanh toán</p>
            <p className="text-xl font-medium mt-1 text-white">{total.toLocaleString("vi-VN")} đ</p>
          </div>
        </div>

        {/* ---- Doanh thu theo khách hàng ---- */}
        {revenueByCustomer.length > 0 && (
          <div className="mb-5 border border-gray-200 rounded-lg p-3 bg-blue-50">
            <p className="text-sm font-medium text-gray-700 mb-2">💰 Doanh thu theo khách hàng</p>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {revenueByCustomer.map((item) => (
                <div key={item.customer} className="flex justify-between items-center text-xs bg-white rounded p-2 border border-gray-100">
                  <div>
                    <span className="font-medium text-gray-800">{item.customer}</span>
                    <span className="text-gray-500 ml-2">({item.count} HĐ)</span>
                  </div>
                  <span className="font-semibold text-gray-900 whitespace-nowrap">{item.total.toLocaleString("vi-VN")} đ</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ---- Danh sách hóa đơn ---- */}
        <div>
          <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Receipt size={14} className="text-gray-400" />Hóa đơn ({filteredHistory.length})</p>
          <div className="border border-gray-200 rounded-lg overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="text-left px-3 py-2 font-medium">Ngày</th>
                  <th className="text-left px-3 py-2 font-medium">Khách hàng</th>
                  <th className="text-left px-3 py-2 font-medium">Máy</th>
                  <th className="text-left px-3 py-2 font-medium">Lõi đã thay</th>
                  <th className="text-left px-3 py-2 font-medium">Tổng thanh toán</th>
                  <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((h) => (
                  <tr key={h.id} onClick={() => onOpenHistoryDetail(h)} className="border-t border-gray-100 hover:bg-gray-50 cursor-pointer">
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{h.ngay}</td>
                    <td className="px-3 py-2 text-gray-900">{h.customer}</td>
                    <td className="px-3 py-2 text-gray-600">{h.tenMay}</td>
                    <td className="px-3 py-2 text-gray-600">{h.loi || "—"}</td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                      {h.giamGia > 0 && (
                        <div className="text-xs text-orange-400 line-through">{((h.chiPhi || 0) + h.giamGia).toLocaleString("vi-VN")} đ</div>
                      )}
                      <div className={h.giamGia > 0 ? "font-medium text-gray-800" : ""}>{h.chiPhi ? h.chiPhi.toLocaleString("vi-VN") + " đ" : "—"}</div>
                    </td>
                    <td className="px-3 py-2 text-gray-600 truncate max-w-[160px]">{h.ghiChu || "—"}</td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr><td colSpan={6} className="text-center text-gray-400 py-5 text-sm">Không có hóa đơn nào trong khoảng thời gian này.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export function SimpleListManager({
  title, subtitle, icon: Icon, people, countLabel, onAdd, onRename, onDelete, onExport, onImport,
  revenueMap, kpiFrom, kpiTo, setKpiFrom, setKpiTo, kpiFilterId, setKpiFilterId, onSelectPerson,
}) {
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [editingPhone, setEditingPhone] = useState("");
  const [editingAddress, setEditingAddress] = useState("");

  const visiblePeople = kpiFilterId ? people.filter((p) => p.id === kpiFilterId) : people;
  const kpiTotals = useMemo(() => visiblePeople.reduce((acc, p) => {
    const r = revenueMap[p.id] || { count: 0, total: 0 };
    return { count: acc.count + r.count, total: acc.total + r.total };
  }, { count: 0, total: 0 }), [visiblePeople, revenueMap]);

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">{title}</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">{subtitle}</p>

      <div className="grid grid-cols-3 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên thành viên mới"
          value={newName} onChange={(e) => setNewName(e.target.value)} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Số điện thoại"
          value={newPhone} onChange={(e) => setNewPhone(e.target.value)} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Địa chỉ"
          value={newAddress} onChange={(e) => setNewAddress(e.target.value)} />
      </div>
      <div className="flex justify-end mb-4">
        <button disabled={!newName.trim()}
          onClick={() => { if (newName.trim()) { onAdd({ name: newName.trim(), phone: newPhone.trim(), address: newAddress.trim() }); setNewName(""); setNewPhone(""); setNewAddress(""); } }}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm
        </button>
      </div>

      <div className="border border-gray-100 bg-gray-50/60 rounded-lg p-3 mb-4">
        <p className="text-xs font-medium text-gray-500 mb-2 flex items-center gap-1.5"><BarChart3 size={13} />Doanh số / KPI nhân viên</p>
        <DateRangeFilter label="Khoảng thời gian:" from={kpiFrom} to={kpiTo} setFrom={setKpiFrom} setTo={setKpiTo} />
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500">Xem theo nhân viên:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={kpiFilterId} onChange={(e) => setKpiFilterId(e.target.value)}>
            <option value="">Tất cả nhân viên</option>
            {people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <span className="text-xs text-gray-400 ml-auto">Tổng: <span className="font-medium text-gray-700">{kpiTotals.count} hóa đơn · {kpiTotals.total.toLocaleString("vi-VN")} đ</span></span>
        </div>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên</th>
              <th className="text-left px-3 py-2 font-medium">SĐT</th>
              <th className="text-left px-3 py-2 font-medium">Địa chỉ</th>
              <th className="text-left px-3 py-2 font-medium">{countLabel.header}</th>
              <th className="text-left px-3 py-2 font-medium">Số HĐ</th>
              <th className="text-left px-3 py-2 font-medium">Doanh thu</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {visiblePeople.map((p) => {
              const r = revenueMap[p.id] || { count: 0, total: 0 };
              const editing = editingId === p.id;
              return (
                <tr key={p.id} className="border-t border-gray-100 align-top">
                  <td className="px-3 py-2">
                    {editing ? (
                      <input autoFocus value={editingName} onChange={(e) => setEditingName(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : (
                      <button onClick={() => onSelectPerson(p)} className="flex items-center gap-2 text-gray-900 font-medium hover:underline">
                        <Icon size={14} className="text-gray-400 shrink-0" />{p.name}
                      </button>
                    )}
                  </td>
                  <td className="px-3 py-2 text-gray-600">
                    {editing ? (
                      <input value={editingPhone} onChange={(e) => setEditingPhone(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : (p.phone || "—")}
                  </td>
                  <td className="px-3 py-2 text-gray-600">
                    {editing ? (
                      <input value={editingAddress} onChange={(e) => setEditingAddress(e.target.value)}
                        className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                    ) : <span className="truncate max-w-[200px] block">{p.address || "—"}</span>}
                  </td>
                  <td className="px-3 py-2 text-gray-600">{countLabel.value(p)}</td>
                  <td className="px-3 py-2 text-gray-600">{r.count}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{r.total.toLocaleString("vi-VN")} đ</td>
                  <td className="px-3 py-2">
                    <div className="flex gap-2">
                      {editing ? (
                        <button onClick={() => { if (editingName.trim()) onRename(p.id, { name: editingName.trim(), phone: editingPhone.trim(), address: editingAddress.trim() }); setEditingId(null); }}
                          className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                      ) : (
                        <button onClick={() => { setEditingId(p.id); setEditingName(p.name); setEditingPhone(p.phone || ""); setEditingAddress(p.address || ""); }}
                          className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                      )}
                      <button disabled={people.length <= 1} onClick={() => onDelete(p.id)}
                        className="text-gray-400 hover:text-red-600 disabled:opacity-30 disabled:hover:text-gray-400"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {visiblePeople.length === 0 && (
              <tr><td colSpan={7} className="text-center text-gray-400 py-6 text-sm">Không có nhân viên phù hợp bộ lọc.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">Cần giữ lại ít nhất một thành viên để phân bổ dữ liệu; xóa một người sẽ tự động chuyển việc đang phụ trách sang người còn lại. Doanh thu/Số HĐ tính theo hóa đơn đã hoàn thành trong khoảng thời gian đã chọn ở trên.</p>
    </>
  );
}

export function MachineCatalogTable({ machines, deviceCatalog, onAdd, onRename, onDelete, onExport, onImport }) {
  const dongMayOptions = useMemo(() => Array.from(new Set(deviceCatalog.map((d) => d.dongMay))).sort(), [deviceCatalog]);
  const blankForm = { tenMay: "", dongMay: "", ghiChu: "" };
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(blankForm);
  const [query, setQuery] = useState("");

  const filtered = machines.filter((m) =>
    m.tenMay.toLowerCase().includes(query.toLowerCase()) || (m.dongMay || "").toLowerCase().includes(query.toLowerCase()));

  const submitAdd = () => {
    if (!form.tenMay.trim()) return;
    onAdd({ tenMay: form.tenMay.trim(), dongMay: form.dongMay, ghiChu: form.ghiChu.trim() });
    setForm(blankForm);
  };
  const startEdit = (m) => { setEditingId(m.id); setEditForm({ tenMay: m.tenMay, dongMay: m.dongMay || "", ghiChu: m.ghiChu || "" }); };
  const submitEdit = () => {
    if (!editForm.tenMay.trim()) return;
    onRename(editingId, { tenMay: editForm.tenMay.trim(), dongMay: editForm.dongMay, ghiChu: editForm.ghiChu.trim() });
    setEditingId(null);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Máy lọc</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Danh mục máy lọc khách hàng đã mua. Mỗi máy có thể liên kết tới một "dòng máy" trong bảng giá Lõi lọc để kỹ thuật viên tra lõi cụ thể và tính chi phí khi chăm sóc — hạn thay lõi vẫn tính theo 3 loại lõi mặc định, không phụ thuộc liên kết này.</p>

      <div className="grid grid-cols-3 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên máy, ví dụ: Máy lọc nước RO Kangaroo KG100EHC"
          value={form.tenMay} onChange={(e) => setForm({ ...form, tenMay: e.target.value })} />
        <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.dongMay} onChange={(e) => setForm({ ...form, dongMay: e.target.value })}>
          <option value="">— Chưa xác định dòng máy —</option>
          {dongMayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Ghi chú (tùy chọn)"
          value={form.ghiChu} onChange={(e) => setForm({ ...form, ghiChu: e.target.value })} />
      </div>
      <div className="flex justify-end mb-4">
        <button disabled={!form.tenMay.trim()}
          onClick={submitAdd}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm máy
        </button>
      </div>

      <div className="relative mb-3 max-w-xs">
        <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-sm"
          placeholder="Tìm tên máy hoặc dòng máy..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên máy</th>
              <th className="text-left px-3 py-2 font-medium">Dòng máy (liên kết bảng giá lõi)</th>
              <th className="text-left px-3 py-2 font-medium">Ghi chú</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((m) => (
              <tr key={m.id} className="border-t border-gray-100 align-top">
                {editingId === m.id ? (
                  <>
                    <td className="px-3 py-2"><input value={editForm.tenMay} onChange={(e) => setEditForm({ ...editForm, tenMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <select value={editForm.dongMay} onChange={(e) => setEditForm({ ...editForm, dongMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full">
                        <option value="">— Chưa xác định —</option>
                        {dongMayOptions.map((d) => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2"><input value={editForm.ghiChu} onChange={(e) => setEditForm({ ...editForm, ghiChu: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={submitEdit} className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                        <button onClick={() => onDelete(m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2"><span className="flex items-center gap-2"><Wrench size={14} className="text-gray-400 shrink-0" />{m.tenMay}</span></td>
                    <td className="px-3 py-2 text-gray-600">{m.dongMay || <span className="text-amber-600">Chưa xác định</span>}</td>
                    <td className="px-3 py-2 text-gray-400">{m.ghiChu || "—"}</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(m)} className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                        <button onClick={() => onDelete(m.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={4} className="text-center text-gray-400 py-6 text-sm">Không tìm thấy máy phù hợp trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-400 mt-2">Máy chưa xác định dòng máy vẫn tính hạn thay lõi bình thường (theo 3 loại lõi mặc định) — chỉ ảnh hưởng đến việc gợi ý lõi cụ thể ở phần Điều phối kỹ thuật.</p>
    </>
  );
}

export function LoiCatalogTable({ devices, onAdd, onRename, onDelete, onExport, onImport }) {
  const blankForm = { dongMay: "", loaiLoi: "", gia: "", nhom: GENERIC_LOI_TYPES[0].loaiLoi };
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState(blankForm);
  const [query, setQuery] = useState("");

  const filtered = devices.filter((d) =>
    d.dongMay.toLowerCase().includes(query.toLowerCase()) || d.loaiLoi.toLowerCase().includes(query.toLowerCase()));

  const nhomBadge = (nhom) => {
    const meta = { "Lõi 123 (bộ)": "bg-blue-50 text-blue-700", "Lõi chức năng (bộ)": "bg-purple-50 text-purple-700", "Lõi RO (cái)": "bg-teal-50 text-teal-700" };
    return <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${meta[nhom] || "bg-gray-50 text-gray-500"}`}>{nhom || "Chưa gán nhóm"}</span>;
  };

  const submitAdd = () => {
    if (!form.dongMay.trim() || !form.loaiLoi.trim() || !form.gia) return;
    onAdd({ dongMay: form.dongMay.trim(), loaiLoi: form.loaiLoi.trim(), gia: Number(form.gia), nhom: form.nhom });
    setForm(blankForm);
  };
  const startEdit = (d) => { setEditingId(d.id); setEditForm({ dongMay: d.dongMay, loaiLoi: d.loaiLoi, gia: d.gia, nhom: d.nhom || GENERIC_LOI_TYPES[0].loaiLoi }); };
  const submitEdit = () => {
    if (!editForm.dongMay.trim() || !editForm.loaiLoi.trim() || !editForm.gia) return;
    onRename(editingId, { dongMay: editForm.dongMay.trim(), loaiLoi: editForm.loaiLoi.trim(), gia: Number(editForm.gia), nhom: editForm.nhom });
    setEditingId(null);
  };

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Bảng giá lõi lọc theo dòng máy</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Bảng giá lõi lọc cụ thể theo từng dòng máy (nhập từ file LÕI LỌC). Mỗi lõi được gán vào 1 trong 3 nhóm lõi mặc định (Lõi 123 / Lõi chức năng / Lõi RO) — kỹ thuật viên ở phần Điều phối kỹ thuật chỉ được chọn lõi cụ thể đúng nhóm khi đến hạn thay loại lõi tương ứng. Nhóm này không dùng để tính hạn thay lõi (hạn thay luôn tính theo 3 loại lõi mặc định).</p>

      <div className="grid grid-cols-5 gap-2 mb-2">
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Dòng máy, ví dụ: Kangaroo"
          value={form.dongMay} onChange={(e) => setForm({ ...form, dongMay: e.target.value })} />
        <input className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Loại lõi, ví dụ: Bộ 123 thô"
          value={form.loaiLoi} onChange={(e) => setForm({ ...form, loaiLoi: e.target.value })} />
        <select className="border border-gray-300 rounded-lg px-2 py-2 text-sm" value={form.nhom} onChange={(e) => setForm({ ...form, nhom: e.target.value })}>
          {GENERIC_LOI_TYPES.map((g) => <option key={g.loaiLoi} value={g.loaiLoi}>{g.loaiLoi}</option>)}
        </select>
        <input type="number" className="border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Đơn giá (đ)"
          value={form.gia} onChange={(e) => setForm({ ...form, gia: e.target.value })} />
        <button disabled={!form.dongMay.trim() || !form.loaiLoi.trim() || !form.gia}
          onClick={submitAdd}
          className="bg-gray-900 text-white rounded-lg px-3 py-2 text-sm disabled:opacity-40 flex items-center justify-center gap-1.5">
          <Plus size={15} /> Thêm lõi
        </button>
      </div>

      <div className="relative mb-3 max-w-xs">
        <Search size={15} className="absolute left-2.5 top-2.5 text-gray-400" />
        <input className="w-full border border-gray-300 rounded-lg pl-8 pr-3 py-2 text-sm"
          placeholder="Tìm dòng máy hoặc loại lõi..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Dòng máy</th>
              <th className="text-left px-3 py-2 font-medium">Loại lõi</th>
              <th className="text-left px-3 py-2 font-medium">Nhóm</th>
              <th className="text-left px-3 py-2 font-medium">Đơn giá</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((d) => (
              <tr key={d.id} className="border-t border-gray-100 align-top">
                {editingId === d.id ? (
                  <>
                    <td className="px-3 py-2"><input value={editForm.dongMay} onChange={(e) => setEditForm({ ...editForm, dongMay: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2"><input value={editForm.loaiLoi} onChange={(e) => setEditForm({ ...editForm, loaiLoi: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" /></td>
                    <td className="px-3 py-2">
                      <select value={editForm.nhom} onChange={(e) => setEditForm({ ...editForm, nhom: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full">
                        {GENERIC_LOI_TYPES.map((g) => <option key={g.loaiLoi} value={g.loaiLoi}>{g.loaiLoi}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-2"><input type="number" value={editForm.gia} onChange={(e) => setEditForm({ ...editForm, gia: e.target.value })} className="border border-gray-300 rounded-md px-2 py-1 text-sm w-28" /></td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={submitEdit} className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                        <button onClick={() => onDelete(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-3 py-2"><span className="flex items-center gap-2"><Package size={14} className="text-gray-400 shrink-0" />{d.dongMay}</span></td>
                    <td className="px-3 py-2 text-gray-700">{d.loaiLoi}</td>
                    <td className="px-3 py-2">{nhomBadge(d.nhom)}</td>
                    <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{d.gia.toLocaleString("vi-VN")} đ</td>
                    <td className="px-3 py-2">
                      <div className="flex gap-2">
                        <button onClick={() => startEdit(d)} className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                        <button onClick={() => onDelete(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={5} className="text-center text-gray-400 py-6 text-sm">Không tìm thấy lõi phù hợp trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function DongMayCatalogTable({ dongMay, onAdd, onRename, onDelete, onExport, onImport }) {
  const [newTen, setNewTen] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTen, setEditTen] = useState("");

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Dòng máy</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Danh sách các dòng máy (thương hiệu) để phân loại lõi lọc và máy lọc.</p>

      <div className="flex gap-2 mb-4">
        <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên dòng máy, ví dụ: Kangaroo"
          value={newTen} onChange={(e) => setNewTen(e.target.value)} />
        <button disabled={!newTen.trim()}
          onClick={() => { if (newTen.trim()) { onAdd(newTen.trim()); setNewTen(""); } }}
          className="bg-gray-900 text-white rounded-lg px-3 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên dòng máy</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {dongMay.map((d) => (
              <tr key={d.id} className="border-t border-gray-100">
                <td className="px-3 py-2">
                  {editingId === d.id ? (
                    <input autoFocus value={editTen} onChange={(e) => setEditTen(e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                  ) : (
                    <span className="flex items-center gap-2"><Settings size={14} className="text-gray-400" />{d.ten}</span>
                  )}
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    {editingId === d.id ? (
                      <button onClick={() => { if (editTen.trim()) onRename(d.id, editTen.trim()); setEditingId(null); }}
                        className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                    ) : (
                      <button onClick={() => { setEditingId(d.id); setEditTen(d.ten); }}
                        className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                    )}
                    <button onClick={() => onDelete(d.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {dongMay.length === 0 && (
              <tr><td colSpan={2} className="text-center text-gray-400 py-6 text-sm">Chưa có dòng máy nào trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function PartsCatalogTable({ parts, onAdd, onRename, onDelete, onExport, onImport }) {
  const [newTen, setNewTen] = useState("");
  const [newGia, setNewGia] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editTen, setEditTen] = useState("");
  const [editGia, setEditGia] = useState("");

  return (
    <>
      <div className="flex justify-between items-start mb-1 gap-2 flex-wrap">
        <h1 className="text-lg font-medium text-gray-900">Linh phụ kiện</h1>
        <div className="flex gap-2">
          <ImportExportBar onExport={onExport} onImport={onImport} />
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">Bảng giá linh phụ kiện thay thế/sửa chữa, không theo chu kỳ bảo trì định kỳ.</p>

      <div className="flex gap-2 mb-4">
        <input className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Tên linh kiện, ví dụ: Bơm"
          value={newTen} onChange={(e) => setNewTen(e.target.value)} />
        <input type="number" className="w-40 border border-gray-300 rounded-lg px-3 py-2 text-sm" placeholder="Đơn giá (đ)"
          value={newGia} onChange={(e) => setNewGia(e.target.value)} />
        <button disabled={!newTen.trim() || !newGia}
          onClick={() => { if (newTen.trim() && newGia) { onAdd(newTen.trim(), Number(newGia)); setNewTen(""); setNewGia(""); } }}
          className="bg-gray-900 text-white rounded-lg px-3 text-sm disabled:opacity-40 flex items-center gap-1.5">
          <Plus size={15} /> Thêm
        </button>
      </div>

      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500">
            <tr>
              <th className="text-left px-3 py-2 font-medium">Tên linh kiện</th>
              <th className="text-left px-3 py-2 font-medium">Đơn giá</th>
              <th className="text-left px-3 py-2 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p) => (
              <tr key={p.id} className="border-t border-gray-100">
                <td className="px-3 py-2">
                  {editingId === p.id ? (
                    <input autoFocus value={editTen} onChange={(e) => setEditTen(e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm w-full" />
                  ) : (
                    <span className="flex items-center gap-2"><Settings size={14} className="text-gray-400" />{p.ten}</span>
                  )}
                </td>
                <td className="px-3 py-2 text-gray-600">
                  {editingId === p.id ? (
                    <input type="number" value={editGia} onChange={(e) => setEditGia(e.target.value)}
                      className="border border-gray-300 rounded-md px-2 py-1 text-sm w-32" />
                  ) : `${p.gia.toLocaleString("vi-VN")} đ`}
                </td>
                <td className="px-3 py-2">
                  <div className="flex gap-2">
                    {editingId === p.id ? (
                      <button onClick={() => { if (editTen.trim() && editGia) onRename(p.id, editTen.trim(), Number(editGia)); setEditingId(null); }}
                        className="text-gray-400 hover:text-green-600"><Check size={15} /></button>
                    ) : (
                      <button onClick={() => { setEditingId(p.id); setEditTen(p.ten); setEditGia(p.gia); }}
                        className="text-gray-400 hover:text-gray-700"><Pencil size={15} /></button>
                    )}
                    <button onClick={() => onDelete(p.id)} className="text-gray-400 hover:text-red-600"><Trash2 size={15} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {parts.length === 0 && (
              <tr><td colSpan={3} className="text-center text-gray-400 py-6 text-sm">Chưa có linh kiện nào trong danh mục.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function DeviceManager({
  devices, onAddDevice, onRenameDevice, onDeleteDevice, onExportDevices, onImportDevices,
  parts, onAddPart, onRenamePart, onDeletePart, onExportParts, onImportParts,
  machines, onAddMachine, onRenameMachine, onDeleteMachine, onExportMachines, onImportMachines,
  dongMayCatalog, onAddDongMay, onRenameDongMay, onDeleteDongMay, onExportDongMay, onImportDongMay,
}) {
  const [tab, setTab] = useState("may");
  return (
    <>
      <div className="flex gap-1 mb-4 bg-gray-50 border border-gray-100 rounded-lg p-1 w-fit">
        <button onClick={() => setTab("may")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "may" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Wrench size={14} /> Máy lọc
        </button>
        <button onClick={() => setTab("loi")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "loi" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Package size={14} /> Lõi lọc
        </button>
        <button onClick={() => setTab("dongmay")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "dongmay" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Settings size={14} /> Dòng máy
        </button>
        <button onClick={() => setTab("parts")}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm ${tab === "parts" ? "bg-white shadow-sm text-gray-900" : "text-gray-500 hover:text-gray-700"}`}>
          <Settings size={14} /> Linh phụ kiện
        </button>
      </div>
      {tab === "may" && (
        <MachineCatalogTable machines={machines} deviceCatalog={devices} onAdd={onAddMachine} onRename={onRenameMachine} onDelete={onDeleteMachine}
          onExport={onExportMachines} onImport={onImportMachines} />
      )}
      {tab === "loi" && (
        <LoiCatalogTable devices={devices} onAdd={onAddDevice} onRename={onRenameDevice} onDelete={onDeleteDevice}
          onExport={onExportDevices} onImport={onImportDevices} />
      )}
      {tab === "dongmay" && (
        <DongMayCatalogTable dongMay={dongMayCatalog} onAdd={onAddDongMay} onRename={onRenameDongMay} onDelete={onDeleteDongMay}
          onExport={onExportDongMay} onImport={onImportDongMay} />
      )}
      {tab === "parts" && (
        <PartsCatalogTable parts={parts} onAdd={onAddPart} onRename={onRenamePart} onDelete={onDeletePart}
          onExport={onExportParts} onImport={onImportParts} />
      )}
    </>
  );
}

const ROLE_META = {
  admin: { label: "Admin", badge: "bg-gray-900 text-white" },
  sale: { label: "Sale", badge: "bg-blue-100 text-blue-800" },
  tech: { label: "Kỹ thuật", badge: "bg-purple-100 text-purple-800" },
};

export function Sidebar({ page, setPage, role }) {
  const allItems = [
    { key: "customers", label: "Khách hàng", icon: Users, roles: ["admin", "sale"] },
    { key: "device", label: "Thiết bị", icon: Package, roles: ["admin"] },
    { key: "dispatch", label: "Điều phối kỹ thuật", icon: ClipboardList, roles: ["admin", "sale", "tech"] },
    { key: "history", label: "Hóa đơn", icon: Receipt, roles: ["admin", "sale", "tech"] },
    { key: "sale", label: "Quản lý Sale", icon: UserCog, roles: ["admin"] },
    { key: "tech", label: "Quản lý kỹ thuật viên", icon: Wrench, roles: ["admin"] },
    { key: "report", label: "Báo cáo", icon: BarChart3, disabled: true, roles: ["admin"] },
    { key: "perm", label: "Phân quyền", icon: ShieldCheck, disabled: true, roles: ["admin"] },
  ];
  const items = allItems.filter((it) => it.roles.includes(role));
  return (
    <div className="w-52 shrink-0 border-r border-gray-100 pr-3">
      <div className="flex items-center gap-2 px-2 pb-3 mb-2 border-b border-gray-100">
        <LayoutDashboard size={18} className="text-gray-700" />
        <span className="font-medium text-sm">AquaCare CRM</span>
      </div>
      <div className="flex flex-col gap-1">
        {items.map((it) => {
          const Icon = it.icon;
          const active = page === it.key;
          return (
            <button key={it.key} disabled={it.disabled} onClick={() => setPage(it.key)}
              className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-left
                ${active ? "bg-gray-900 text-white" : it.disabled ? "text-gray-300 cursor-not-allowed" : "text-gray-600 hover:bg-gray-50"}`}>
              <Icon size={15} /> {it.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function RoleSwitcher({ role, setRole, salesList, techList, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId }) {
  return (
    <div className="flex items-center gap-2 mb-4 flex-wrap bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
      <span className={`text-xs px-2 py-1 rounded-md font-medium ${ROLE_META[role].badge}`}>{ROLE_META[role].label}</span>
      <span className="text-xs text-gray-400">Đăng nhập với vai trò:</span>
      <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="admin">Admin</option>
        <option value="sale">Sale</option>
        <option value="tech">Kỹ thuật</option>
      </select>
      {role === "sale" && (
        <>
          <span className="text-xs text-gray-400">Tài khoản:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={currentSaleId} onChange={(e) => setCurrentSaleId(e.target.value)}>
            {salesList.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </>
      )}
      {role === "tech" && (
        <>
          <span className="text-xs text-gray-400">Tài khoản:</span>
          <select className="border border-gray-300 rounded-lg px-2 py-1.5 text-xs" value={currentTechId} onChange={(e) => setCurrentTechId(e.target.value)}>
            {techList.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
          </select>
        </>
      )}
    </div>
  );
}
