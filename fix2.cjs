const fs = require('fs');
let code = fs.readFileSync('src/components/PageComponents.jsx', 'utf8');

const missingBlock = `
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

      <div className="mt-4 pt-4 border-t border-gray-100">`;

code = code.replace(
  '        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />',
  missingBlock + '\n        <p className="text-sm font-medium mb-2 flex items-center gap-1.5"><Package size={14} className="text-gray-400" />'
);

fs.writeFileSync('src/components/PageComponents.jsx', code);
console.log('Fixed CustomerForm');
