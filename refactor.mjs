import fs from 'fs';

const content = fs.readFileSync('src/App.jsx', 'utf8');
const lines = content.split('\n');

const helpersEndIdx = 1272; // Before 'export default function App() {'
const stateEndIdx = 1677; // Before '// ---------- end Import / Export handlers ----------'

// 1. Extract Helper Components to src/components/PageComponents.jsx
const helperComponents = lines.slice(15, helpersEndIdx).join('\n');
const pageComponentsCode = `import React, { useState, useMemo } from 'react';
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

${helperComponents}
`;
fs.writeFileSync('src/components/PageComponents.jsx', pageComponentsCode, 'utf8');

// 2. Extract State to src/context/AppContext.jsx
const stateBlock = lines.slice(1274, stateEndIdx).join('\n');
const contextCode = `import React, { createContext, useContext, useState, useMemo, useRef } from 'react';
import { 
  AREAS, TIERS, TIER_META, STATUS_META, GENERIC_LOI_TYPES, DISPATCH_STAGES,
  SALES_SEED, KY_THUAT_SEED, DEVICE_CATALOG_SEED, PARTS_CATALOG_SEED, MACHINE_CATALOG_SEED, seedData
} from '../data/seed';
import {
  csvEscape, toCSV, downloadCSV, parseCSV, readFileAsText,
  todayISO, addMonths, daysBetween, loiStatus, customerWorstStatus, effectiveLoiForMachine, effectiveLoiForCustomer
} from '../utils/helpers';

export const AppContext = createContext();

export function AppProvider({ children }) {
${stateBlock}

  // We expose everything to the context
  const contextValue = {
    role, changeRole,
    canManageCustomers, exportCustomers, importCustomers, setEditing, setShowForm, 
    stats, query, setQuery, areaFilter, setAreaFilter, statusFilter, setStatusFilter, hangFilter, setHangFilter, 
    customerDueFrom, customerDueTo, setCustomerDueFrom, setCustomerDueTo, filtered, STATUS_META, setDetailId, 
    canReassignSale, reassignSale, salesList, deleteCustomer, AREAS, TIERS, TIER_META, 
    canManageDevices, deviceCatalog, addDevice, renameDevice, deleteDevice, exportDevices, importDevices, 
    partsCatalog, addPart, renamePart, deletePart, exportParts, importParts, 
    machineCatalog, addMachine, renameMachine, deleteMachine, exportMachines, importMachines, 
    dispatchFrom, dispatchTo, setDispatchFrom, setDispatchTo, DISPATCH_STAGES, filteredDispatchOrders, 
    findCustomer, findMachine, canAdvanceOrder, canDeleteOrder, deleteDispatchOrder, canAssignTech, assignTech, 
    techList, advanceStage, setCompletingOrder, historyFrom, historyTo, setHistoryFrom, setHistoryTo, 
    billStats, filteredHistory, setHistoryDetail, exportBills, revenueBySale, setSaleDetailId, revenueByTech, setTechDetailId, 
    addSale, renameSale, exportSales, importSales, saleRevenueMap, saleKpiFrom, saleKpiTo, setSaleKpiFrom, setSaleKpiTo, 
    saleKpiFilterId, setSaleKpiFilterId, addTech, renameTech, exportTechs, importTechs, techRevenueMap, techKpiFrom, 
    techKpiTo, setTechKpiFrom, setTechKpiTo, techKpiFilterId, setTechKpiFilterId, customers, dispatchOrders, 
    page, setPage, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId, currentTechName, currentSaleName, 
    showForm, editing, detailCustomer, creatingDispatchFor, setCreatingDispatchFor, completingOrder, historyDetail, 
    selectedSale, saleDetailId, selectedTech, techDetailId, selectedSaleHistory, selectedTechHistory, 
    addMay, deleteMay, requestDispatch, confirmCreateDispatch, completeOrder, canManageLoi, canRequestDispatch, saveCustomer
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
`;
fs.writeFileSync('src/context/AppContext.jsx', contextCode, 'utf8');

// 3. Re-write App.jsx to be clean!
const newAppCode = `import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { DashboardLayout } from './layouts/DashboardLayout';
import { CustomersPage } from './pages/CustomersPage';
import { DevicePage } from './pages/DevicePage';
import { DispatchPage } from './pages/DispatchPage';
import { HistoryPage } from './pages/HistoryPage';
import { StaffPage } from './pages/StaffPage';

// Import Modals & Panels that sit at the App root
import { 
  CustomerForm, DetailPanel, CreateDispatchForm, CompleteDispatchForm, 
  PersonDetailModal, HistoryDetailModal, RoleSwitcher 
} from './components/PageComponents';

function AppRouter() {
  const { 
    page, setPage, role, changeRole, salesList, techList, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId,
    showForm, editing, saveCustomer, detailCustomer, setDetailId, addMay, deleteMay, requestDispatch, machineCatalog, canManageLoi, canRequestDispatch, setHistoryDetail,
    creatingDispatchFor, setCreatingDispatchFor, confirmCreateDispatch, completingOrder, findMachine, deviceCatalog, setCompletingOrder, completeOrder, partsCatalog,
    selectedSale, selectedSaleHistory, setSaleDetailId, selectedTech, dispatchOrders, selectedTechHistory, setTechDetailId, historyDetail, customers
  } = useApp();

  return (
    <DashboardLayout page={page} setPage={setPage} role={role}>
      <RoleSwitcher
        role={role} setRole={changeRole}
        salesList={salesList} techList={techList}
        currentSaleId={currentSaleId} setCurrentSaleId={setCurrentSaleId}
        currentTechId={currentTechId} setCurrentTechId={setCurrentTechId}
      />
      
      {page === "customers" && role !== "tech" && <CustomersPage />}
      {page === "device" && <DevicePage />}
      {page === "dispatch" && <DispatchPage />}
      {page === "history" && <HistoryPage />}
      {(page === "sale" || page === "tech") && role === "admin" && <StaffPage />}

      {showForm && <CustomerForm initial={editing} onSave={saveCustomer} onClose={() => { setShowForm(false); setEditing(null); }} salesList={salesList} machineCatalog={machineCatalog} />}
      {detailCustomer && (
        <DetailPanel customer={detailCustomer} onClose={() => setDetailId(null)}
          onAddMay={addMay} onDeleteMay={deleteMay} onRequestDispatch={requestDispatch} machineCatalog={machineCatalog}
          canManageLoi={canManageLoi} canRequestDispatch={canRequestDispatch} salesList={salesList}
          onOpenHistoryDetail={setHistoryDetail} />
      )}
      {creatingDispatchFor && (
        <CreateDispatchForm target={creatingDispatchFor} techList={techList} salesList={salesList}
          defaultSaleId={role === "sale" ? currentSaleId : null /* Simplified prop logic */}
          canChooseSale={role === "admin"}
          onClose={() => setCreatingDispatchFor(null)} onConfirm={confirmCreateDispatch} />
      )}
      {completingOrder && (
        <CompleteDispatchForm order={completingOrder} machine={findMachine(completingOrder.customerId, completingOrder.machineId)}
          deviceCatalog={deviceCatalog} onClose={() => setCompletingOrder(null)} onComplete={completeOrder} techList={techList} partsCatalog={partsCatalog} />
      )}
      {selectedSale && (
        <PersonDetailModal
          person={selectedSale} icon={null} roleLabel="Sale"
          extraStat={{ label: "Khách hàng phụ trách", value: customers.filter((c) => c.saleId === selectedSale.id).length }}
          history={selectedSaleHistory} onClose={() => setSaleDetailId(null)} onOpenHistoryDetail={setHistoryDetail}
        />
      )}
      {selectedTech && (
        <PersonDetailModal
          person={selectedTech} icon={null} roleLabel="kỹ thuật viên"
          extraStat={{ label: "Việc đang xử lý", value: dispatchOrders.filter((o) => o.kyThuatId === selectedTech.id && o.trangThai !== "hoan_thanh").length }}
          history={selectedTechHistory} onClose={() => setTechDetailId(null)} onOpenHistoryDetail={setHistoryDetail}
        />
      )}
      {historyDetail && <HistoryDetailModal record={historyDetail} onClose={() => setHistoryDetail(null)} />}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
`;
fs.writeFileSync('src/App.jsx', newAppCode, 'utf8');
console.log('Refactor complete!');
