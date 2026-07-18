import React, { createContext, useContext, useState, useMemo } from 'react';
import { 
  AREAS, TIERS, TIER_META, STATUS_META, GENERIC_LOI_TYPES, DISPATCH_STAGES,
  SALES_SEED, KY_THUAT_SEED, DEVICE_CATALOG_SEED, PARTS_CATALOG_SEED, MACHINE_CATALOG_SEED, DONG_MAY_CATALOG_SEED, seedData
} from '../data/seed';
import {
  toCSV, downloadCSV, parseCSV, readFileAsText,
  todayISO, customerWorstStatus, effectiveLoiForCustomer, effectiveLoiForMachine
} from '../utils/helpers';
import { nextId } from '../components/PageComponents';

export const AppContext = createContext();

export function AppProvider({ children }) {
  const seed = useMemo(() => seedData(), []);
  const [customers, setCustomers] = useState(seed.customers);
  const [dispatchOrders, setDispatchOrders] = useState(seed.dispatchOrders);
  const [salesList, setSalesList] = useState(SALES_SEED);
  const [techList, setTechList] = useState(KY_THUAT_SEED);
  const [deviceCatalog, setDeviceCatalog] = useState(DEVICE_CATALOG_SEED);
  const [partsCatalog, setPartsCatalog] = useState(PARTS_CATALOG_SEED);
  const [machineCatalog, setMachineCatalog] = useState(MACHINE_CATALOG_SEED);
  const [dongMayCatalog, setDongMayCatalog] = useState(DONG_MAY_CATALOG_SEED);
  const [page, setPage] = useState('customers');

  const [role, setRole] = useState('admin');
  const [currentSaleId, setCurrentSaleId] = useState(SALES_SEED[0].id);
  const [currentTechId, setCurrentTechId] = useState(KY_THUAT_SEED[0].id);
  const PAGES_BY_ROLE = { admin: null, sale: ['customers', 'dispatch', 'history'], tech: ['dispatch', 'history'] };
  const changeRole = (newRole) => {
    setRole(newRole);
    const allowed = PAGES_BY_ROLE[newRole];
    if (allowed && !allowed.includes(page)) setPage(allowed[0]);
  };
  const currentTechName = techList.find((k) => k.id === currentTechId)?.name;
  const currentSaleName = salesList.find((s) => s.id === currentSaleId)?.name;
  const canManageCustomers = role === 'admin';
  const canManageDevices = role === 'admin';
  const canManageLoi = role === 'admin';
  const canRequestDispatch = role === 'admin' || role === 'sale';
  const canReassignSale = role === 'admin';
  const canAssignTech = role === 'admin';
  const canAdvanceOrder = (o) => role === 'admin' || (role === 'tech' && o.kyThuatId === currentTechId);
  const canDeleteOrder = (o, stageKey) => role === 'admin' || (role === 'sale' && stageKey === 'cho_chot_lich');

  const [query, setQuery] = useState('');
  const [areaFilter, setAreaFilter] = useState('Tất cả');
  const [statusFilter, setStatusFilter] = useState('Tất cả');
  const [hangFilter, setHangFilter] = useState('Tất cả');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [completingOrder, setCompletingOrder] = useState(null);
  const [creatingDispatchFor, setCreatingDispatchFor] = useState(null);
  const [historyDetail, setHistoryDetail] = useState(null);
  const [saleDetailId, setSaleDetailId] = useState(null);
  const [techDetailId, setTechDetailId] = useState(null);
  const [dispatchFrom, setDispatchFrom] = useState('');
  const [dispatchTo, setDispatchTo] = useState('');
  const [historyFrom, setHistoryFrom] = useState('');
  const [historyTo, setHistoryTo] = useState('');
  const [customerDueFrom, setCustomerDueFrom] = useState('');
  const [customerDueTo, setCustomerDueTo] = useState('');
  const [saleKpiFrom, setSaleKpiFrom] = useState('');
  const [saleKpiTo, setSaleKpiTo] = useState('');
  const [saleKpiFilterId, setSaleKpiFilterId] = useState('');
  const [techKpiFrom, setTechKpiFrom] = useState('');
  const [techKpiTo, setTechKpiTo] = useState('');
  const [techKpiFilterId, setTechKpiFilterId] = useState('');
  const inRange = (dateStr, from, to) => (!from || dateStr >= from) && (!to || dateStr <= to);

  const findCustomer = (id) => customers.find((c) => c.id === id);
  const findMachine = (customerId, machineId) => findCustomer(customerId)?.may?.find((m) => m.id === machineId);

  const rows = useMemo(() => {
    const base = customers.map((c) => ({ ...c, worst: customerWorstStatus(effectiveLoiForCustomer(c)) }));
    return role === 'sale' ? base.filter((c) => c.saleId === currentSaleId) : base;
  }, [customers, role, currentSaleId]);

  const filtered = useMemo(() => {
    const rank = { overdue: 2, due: 1, safe: 0 };
    const map = { 'Quá hạn': 'overdue', 'Đến hạn': 'due', 'An toàn': 'safe' };
    return rows
      .filter((c) => areaFilter === 'Tất cả' || c.area === areaFilter)
      .filter((c) => statusFilter === 'Tất cả' || c.worst.status === map[statusFilter])
      .filter((c) => hangFilter === 'Tất cả' || c.hang === hangFilter)
      .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()) || c.phone.includes(query) || c.address.toLowerCase().includes(query.toLowerCase()) || (c.maKH || '').includes(query))
      .filter((c) => !(customerDueFrom || customerDueTo) || (c.worst.due && inRange(c.worst.due, customerDueFrom, customerDueTo)))
      .sort((a, b) => rank[b.worst.status] - rank[a.worst.status] || a.worst.daysLeft - b.worst.daysLeft);
  }, [rows, areaFilter, statusFilter, hangFilter, query, customerDueFrom, customerDueTo]);

  const stats = useMemo(() => ({
    total: rows.length,
    overdue: rows.filter((c) => c.worst.status === 'overdue').length,
    due: rows.filter((c) => c.worst.status === 'due').length,
    safe: rows.filter((c) => c.worst.status === 'safe').length,
  }), [rows]);

  const saveCustomer = (form) => {
    const { mayToAdd, ...rest } = form;
    const newMayItems = (mayToAdd || []).map((item) => ({
      id: nextId('my'), tenMay: item.tenMay, dongMay: item.dongMay, ngayMua: item.ngayMua, history: [],
    }));
    if (editing) {
      setCustomers((cs) => cs.map((c) => (c.id === editing.id ? { ...c, ...rest, may: [...(c.may || []), ...newMayItems] } : c)));
    } else {
      setCustomers((cs) => [...cs, { ...rest, id: nextId('c'), may: newMayItems }]);
    }
    setShowForm(false); setEditing(null);
  };
  const deleteCustomer = (id) => setCustomers((cs) => cs.filter((c) => c.id !== id));
  const reassignSale = (id, saleId) => setCustomers((cs) => cs.map((c) => (c.id === id ? { ...c, saleId } : c)));
  const addMay = (customerId, mayInfo) => setCustomers((cs) => cs.map((c) =>
    c.id === customerId ? { ...c, may: [...(c.may || []), { ...mayInfo, id: nextId('my'), ngayMua: todayISO(), history: [] }] } : c));
  const deleteMay = (customerId, mayId) => setCustomers((cs) => cs.map((c) =>
    c.id === customerId ? { ...c, may: (c.may || []).filter((m) => m.id !== mayId) } : c));

  const requestDispatch = (customerId, machineId) => setCreatingDispatchFor({ customerId, machineId });
  const confirmCreateDispatch = ({ ngayHen, kyThuatId, saleId }) => {
    const { customerId, machineId } = creatingDispatchFor;
    setDispatchOrders((ds) => [...ds, {
      id: nextId('d'), customerId, machineId, ngayHen, kyThuatId, saleId,
      trangThai: 'cho_chot_lich', chiPhi: null, ghiChu: '', anh: null, loaiLoiThay: [], linhKien: [], loiChiTiet: [],
    }]);
    setCreatingDispatchFor(null);
    setDetailId(null);
  };
  const advanceStage = (orderId, nextStage) => setDispatchOrders((ds) => ds.map((o) => (o.id === orderId ? { ...o, trangThai: nextStage } : o)));
  const assignTech = (orderId, kyThuatId) => setDispatchOrders((ds) => ds.map((o) => (o.id === orderId ? { ...o, kyThuatId } : o)));
  const deleteDispatchOrder = (orderId) => setDispatchOrders((ds) => ds.filter((o) => o.id !== orderId));

  const addDevice = (fields) => setDeviceCatalog((ds) => [...ds, { id: nextId('dv'), ...fields }]);
  const renameDevice = (id, fields) => setDeviceCatalog((ds) => ds.map((d) => (d.id === id ? { ...d, ...fields } : d)));
  const deleteDevice = (id) => setDeviceCatalog((ds) => ds.filter((d) => d.id !== id));

  const addPart = (ten, gia) => setPartsCatalog((ps) => [...ps, { id: nextId('pk'), ten, gia }]);
  const renamePart = (id, ten, gia) => setPartsCatalog((ps) => ps.map((p) => (p.id === id ? { ...p, ten, gia } : p)));
  const deletePart = (id) => setPartsCatalog((ps) => ps.filter((p) => p.id !== id));

  const addMachine = (fields) => setMachineCatalog((ms) => [...ms, { id: nextId('mc'), ...fields }]);
  const renameMachine = (id, fields) => setMachineCatalog((ms) => ms.map((m) => (m.id === id ? { ...m, ...fields } : m)));
  const deleteMachine = (id) => setMachineCatalog((ms) => ms.filter((m) => m.id !== id));

  const addDongMay = (ten) => setDongMayCatalog((ds) => [...ds, { id: nextId('dm'), ten }]);
  const renameDongMay = (id, ten) => setDongMayCatalog((ds) => ds.map((d) => (d.id === id ? { ...d, ten } : d)));
  const deleteDongMay = (id) => setDongMayCatalog((ds) => ds.filter((d) => d.id !== id));

  const addSale = (fields) => setSalesList((ls) => [...ls, { id: nextId('s'), ...fields }]);
  const renameSale = (id, fields) => setSalesList((ls) => ls.map((s) => (s.id === id ? { ...s, ...fields } : s)));
  const deleteSale = (id) => {
    if (salesList.length <= 1) return;
    const fallback = salesList.find((s) => s.id !== id).id;
    setCustomers((cs) => cs.map((c) => (c.saleId === id ? { ...c, saleId: fallback } : c)));
    setSalesList((ls) => ls.filter((s) => s.id !== id));
  };

  const addTech = (fields) => setTechList((ls) => [...ls, { id: nextId('k'), ...fields }]);
  // FIX: was incorrectly nested: setTechList((ls) => setTechList(...))
  const renameTech = (id, fields) => setTechList((ls) => ls.map((k) => (k.id === id ? { ...k, ...fields } : k)));
  const deleteTech = (id) => {
    if (techList.length <= 1) return;
    const fallback = techList.find((k) => k.id !== id).id;
    setDispatchOrders((ds) => ds.map((o) => (o.kyThuatId === id ? { ...o, kyThuatId: fallback } : o)));
    setTechList((ls) => ls.filter((k) => k.id !== id));
  };

  const completeOrder = ({ chiPhi, giamGia, kyThuatId, ghiChu, anh, linhKien, loaiLoiThay, loiChiTiet }) => {
    const order = completingOrder;
    setDispatchOrders((ds) => ds.map((o) => (o.id === order.id ? { ...o, trangThai: 'hoan_thanh', chiPhi, giamGia, kyThuatId, ghiChu, anh, linhKien, loaiLoiThay, loiChiTiet } : o)));
    setCustomers((cs) => cs.map((c) => {
      if (c.id !== order.customerId) return c;
      const effectiveSaleId = order.saleId || c.saleId;
      return {
        ...c,
        may: (c.may || []).map((m) => m.id === order.machineId ? {
          ...m,
          history: [...(m.history || []), {
            id: nextId('h'), ngay: todayISO(), chiPhi, giamGia, loaiLoiThay,
            kyThuatId,
            kyThuatVien: techList.find((k) => k.id === kyThuatId)?.name,
            saleId: effectiveSaleId,
            saleTen: salesList.find((s) => s.id === effectiveSaleId)?.name || '',
            ghiChu, anh, linhKien, loiChiTiet,
          }],
        } : m),
      };
    }));
    setCompletingOrder(null);
  };

  const detailCustomer = findCustomer(detailId);

  const allHistory = useMemo(() => {
    const list = [];
    customers.forEach((c) => (c.may || []).forEach((m) => (m.history || []).forEach((h) => list.push({
      ...h, customer: c.name, tenMay: m.tenMay, loi: (h.loaiLoiThay || []).join(', '),
    }))));
    return list.sort((a, b) => (a.ngay < b.ngay ? 1 : -1));
  }, [customers]);

  // FIX: selectedSale / selectedTech now properly derived from saleDetailId / techDetailId
  const selectedSale = useMemo(() => salesList.find((s) => s.id === saleDetailId) || null, [salesList, saleDetailId]);
  const selectedSaleHistory = useMemo(
    () => allHistory.filter((h) => h.saleId === saleDetailId),
    [allHistory, saleDetailId]
  );
  const selectedTech = useMemo(() => techList.find((k) => k.id === techDetailId) || null, [techList, techDetailId]);
  const selectedTechHistory = useMemo(
    () => allHistory.filter((h) => h.kyThuatId === techDetailId),
    [allHistory, techDetailId]
  );

  const filteredDispatchOrders = useMemo(
    () => dispatchOrders
      .filter((o) => inRange(o.ngayHen, dispatchFrom, dispatchTo))
      .filter((o) => role !== 'tech' || o.kyThuatId === currentTechId),
    [dispatchOrders, dispatchFrom, dispatchTo, role, currentTechId]
  );
  const filteredHistory = useMemo(
    () => allHistory
      .filter((h) => inRange(h.ngay, historyFrom, historyTo))
      .filter((h) => role !== 'tech' || h.kyThuatVien === currentTechName)
      .filter((h) => role !== 'sale' || h.saleId === currentSaleId),
    [allHistory, historyFrom, historyTo, role, currentTechName, currentSaleId]
  );

  const billStats = useMemo(() => {
    const count = filteredHistory.length;
    const total = filteredHistory.reduce((sum, h) => sum + (h.chiPhi || 0), 0);
    const avg = count > 0 ? Math.round(total / count) : 0;
    return { count, total, avg };
  }, [filteredHistory]);

  const revenueBySale = useMemo(() => {
    const map = {};
    filteredHistory.forEach((h) => {
      const key = h.saleId || 'unknown';
      if (!map[key]) map[key] = { saleId: key, ten: h.saleTen || 'Chưa xác định', count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += h.chiPhi || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredHistory]);

  const revenueByTech = useMemo(() => {
    const map = {};
    filteredHistory.forEach((h) => {
      const key = h.kyThuatId || h.kyThuatVien || 'unknown';
      if (!map[key]) map[key] = { key, ten: h.kyThuatVien || 'Chưa xác định', count: 0, total: 0 };
      map[key].count += 1;
      map[key].total += h.chiPhi || 0;
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredHistory]);

  const saleRevenueMap = useMemo(() => {
    const map = {};
    allHistory
      .filter((h) => inRange(h.ngay, saleKpiFrom, saleKpiTo))
      .forEach((h) => {
        if (!h.saleId) return;
        if (!map[h.saleId]) map[h.saleId] = { count: 0, total: 0 };
        map[h.saleId].count += 1;
        map[h.saleId].total += h.chiPhi || 0;
      });
    return map;
  }, [allHistory, saleKpiFrom, saleKpiTo]);

  const techRevenueMap = useMemo(() => {
    const map = {};
    allHistory
      .filter((h) => inRange(h.ngay, techKpiFrom, techKpiTo))
      .forEach((h) => {
        if (!h.kyThuatId) return;
        if (!map[h.kyThuatId]) map[h.kyThuatId] = { count: 0, total: 0 };
        map[h.kyThuatId].count += 1;
        map[h.kyThuatId].total += h.chiPhi || 0;
      });
    return map;
  }, [allHistory, techKpiFrom, techKpiTo]);

  // ---------- Import / Export handlers ----------
  const exportCustomers = () => {
    const csv = toCSV(filtered, [
      { label: 'Tên khách hàng', value: (c) => c.name },
      { label: 'Mã KH', value: (c) => c.maKH || '' },
      { label: 'Hạng thành viên', value: (c) => c.hang || '' },
      { label: 'Số điện thoại', value: (c) => c.phone },
      { label: 'Địa chỉ', value: (c) => c.address },
      { label: 'Khu vực', value: (c) => c.area },
      { label: 'Sale phụ trách', value: (c) => salesList.find((s) => s.id === c.saleId)?.name || '' },
      { label: 'Trạng thái', value: (c) => STATUS_META[c.worst.status].label },
    ]);
    downloadCSV('khach_hang.csv', csv);
  };
  const importCustomers = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newCustomers = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => {
        const [name, maKH, hang, phone, address, area, saleName] = r;
        const sale = salesList.find((s) => s.name === saleName?.trim());
        const hangTrim = (hang || '').trim().toUpperCase();
        return {
          id: nextId('c'), name: name.trim(), maKH: (maKH || '').trim(), hang: TIERS.includes(hangTrim) ? hangTrim : '',
          phone: (phone || '').trim(), address: (address || '').trim(),
          area: AREAS.includes(area?.trim()) ? area.trim() : AREAS[0],
          saleId: sale ? sale.id : '',
          may: [],
        };
      });
    if (newCustomers.length > 0) setCustomers((cs) => [...cs, ...newCustomers]);
  };

  const exportDevices = () => {
    const csv = toCSV(deviceCatalog, [
      { label: 'Dòng máy', value: (d) => d.dongMay },
      { label: 'Loại lõi', value: (d) => d.loaiLoi },
      { label: 'Nhóm lõi', value: (d) => d.nhom || '' },
      { label: 'Đơn giá (đ)', value: (d) => d.gia },
    ]);
    downloadCSV('loi_loc_theo_dong_may.csv', csv);
  };
  const importDevices = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const validNhom = GENERIC_LOI_TYPES.map((g) => g.loaiLoi);
    const newDevices = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => {
        const [dongMay, loaiLoi, nhom, gia] = r;
        return {
          id: nextId('dv'), dongMay: dongMay.trim(), loaiLoi: (loaiLoi || '').trim(),
          nhom: validNhom.includes((nhom || '').trim()) ? nhom.trim() : validNhom[0],
          gia: Number(gia) || 0,
        };
      });
    if (newDevices.length > 0) setDeviceCatalog((ds) => [...ds, ...newDevices]);
  };

  const exportParts = () => {
    const csv = toCSV(partsCatalog, [
      { label: 'Tên linh kiện', value: (p) => p.ten },
      { label: 'Đơn giá (đ)', value: (p) => p.gia },
    ]);
    downloadCSV('linh_phu_kien.csv', csv);
  };
  const importParts = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newParts = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => ({ id: nextId('pk'), ten: r[0].trim(), gia: Number(r[1]) || 0 }));
    if (newParts.length > 0) setPartsCatalog((ps) => [...ps, ...newParts]);
  };

  const exportMachines = () => {
    const csv = toCSV(machineCatalog, [
      { label: 'Tên máy', value: (m) => m.tenMay },
      { label: 'Dòng máy (liên kết bảng giá lõi)', value: (m) => m.dongMay || '' },
      { label: 'Ghi chú', value: (m) => m.ghiChu || '' },
    ]);
    downloadCSV('may_loc.csv', csv);
  };
  const importMachines = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newMachines = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => ({ id: nextId('mc'), tenMay: r[0].trim(), dongMay: (r[1] || '').trim(), ghiChu: (r[2] || '').trim() }));
    if (newMachines.length > 0) setMachineCatalog((ms) => [...ms, ...newMachines]);
  };

  const exportDongMay = () => {
    const csv = toCSV(dongMayCatalog, [
      { label: 'Tên dòng máy', value: (d) => d.ten },
    ]);
    downloadCSV('dong_may.csv', csv);
  };
  const importDongMay = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newDongMay = rows
      .filter((r) => r[0] && r[0].trim())
      .map((r) => ({ id: nextId('dm'), ten: r[0].trim() }));
    if (newDongMay.length > 0) setDongMayCatalog((ds) => [...ds, ...newDongMay]);
  };

  const exportSales = () => {
    const csv = toCSV(salesList, [
      { label: 'Tên', value: (s) => s.name },
      { label: 'Số điện thoại', value: (s) => s.phone || '' },
      { label: 'Địa chỉ', value: (s) => s.address || '' },
    ]);
    downloadCSV('danh_sach_sale.csv', csv);
  };
  const importSales = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newSales = rows.filter((r) => r[0] && r[0].trim()).map((r) => ({ id: nextId('s'), name: r[0].trim(), phone: (r[1] || '').trim(), address: (r[2] || '').trim() }));
    if (newSales.length > 0) setSalesList((ls) => [...ls, ...newSales]);
  };

  const exportTechs = () => {
    const csv = toCSV(techList, [
      { label: 'Tên', value: (k) => k.name },
      { label: 'Số điện thoại', value: (k) => k.phone || '' },
      { label: 'Địa chỉ', value: (k) => k.address || '' },
    ]);
    downloadCSV('danh_sach_ky_thuat.csv', csv);
  };
  const importTechs = async (file) => {
    const text = await readFileAsText(file);
    const rows = parseCSV(text).slice(1);
    const newTechs = rows.filter((r) => r[0] && r[0].trim()).map((r) => ({ id: nextId('k'), name: r[0].trim(), phone: (r[1] || '').trim(), address: (r[2] || '').trim() }));
    if (newTechs.length > 0) setTechList((ls) => [...ls, ...newTechs]);
  };

  const exportBills = () => {
    const csv = toCSV(filteredHistory, [
      { label: 'Ngày', value: (h) => h.ngay },
      { label: 'Khách hàng', value: (h) => h.customer },
      { label: 'Máy', value: (h) => h.tenMay },
      { label: 'Lõi đã thay', value: (h) => h.loi || '' },
      { label: 'Tổng tiền (đ)', value: (h) => (h.chiPhi || 0) + (h.giamGia || 0) },
      { label: 'Giảm giá (đ)', value: (h) => h.giamGia || 0 },
      { label: 'Tổng thanh toán (đ)', value: (h) => h.chiPhi || 0 },
      { label: 'Sale điều phối', value: (h) => h.saleTen || '' },
      { label: 'Kỹ thuật viên', value: (h) => h.kyThuatVien || '' },
      { label: 'Ghi chú', value: (h) => h.ghiChu || '' },
    ]);
    downloadCSV('hoa_don.csv', csv);
  };
  // ---------- end Import / Export handlers ----------

  const contextValue = {
    role, changeRole,
    canManageCustomers, exportCustomers, importCustomers, setEditing, setShowForm,
    stats, query, setQuery, areaFilter, setAreaFilter, statusFilter, setStatusFilter, hangFilter, setHangFilter,
    customerDueFrom, customerDueTo, setCustomerDueFrom, setCustomerDueTo, filtered, STATUS_META, setDetailId,
    canReassignSale, reassignSale, salesList, deleteCustomer, AREAS, TIERS, TIER_META,
    canManageDevices, deviceCatalog, addDevice, renameDevice, deleteDevice, exportDevices, importDevices,
    partsCatalog, addPart, renamePart, deletePart, exportParts, importParts,
    machineCatalog, addMachine, renameMachine, deleteMachine, exportMachines, importMachines,
    dongMayCatalog, addDongMay, renameDongMay, deleteDongMay, exportDongMay, importDongMay,
    dispatchFrom, dispatchTo, setDispatchFrom, setDispatchTo, DISPATCH_STAGES, filteredDispatchOrders,
    findCustomer, findMachine, canAdvanceOrder, canDeleteOrder, deleteDispatchOrder, canAssignTech, assignTech,
    techList, advanceStage, setCompletingOrder, historyFrom, historyTo, setHistoryFrom, setHistoryTo,
    billStats, filteredHistory, setHistoryDetail, exportBills, revenueBySale, setSaleDetailId, revenueByTech, setTechDetailId,
    addSale, renameSale, exportSales, importSales, saleRevenueMap, saleKpiFrom, saleKpiTo, setSaleKpiFrom, setSaleKpiTo,
    saleKpiFilterId, setSaleKpiFilterId, addTech, renameTech, exportTechs, importTechs, techRevenueMap, techKpiFrom,
    techKpiTo, setTechKpiFrom, setTechKpiTo, techKpiFilterId, setTechKpiFilterId, customers, dispatchOrders, rows,
    page, setPage, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId, currentTechName, currentSaleName,
    showForm, editing, detailCustomer, creatingDispatchFor, setCreatingDispatchFor, completingOrder, historyDetail,
    selectedSale, saleDetailId, selectedTech, techDetailId, selectedSaleHistory, selectedTechHistory,
    addMay, deleteMay, requestDispatch, confirmCreateDispatch, completeOrder, canManageLoi, canRequestDispatch, saveCustomer,
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
