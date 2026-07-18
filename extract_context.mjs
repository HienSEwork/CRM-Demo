import fs from 'fs';

const content = fs.readFileSync('src/App.jsx', 'utf8');
const lines = content.split('\n');

const stateBlock = lines.slice(14, 1677).join('\n');

const contextCode = `import React, { createContext, useContext, useState, useMemo, useRef } from 'react';
import { 
  AREAS, TIERS, TIER_META, STATUS_META, GENERIC_LOI_TYPES, DISPATCH_STAGES,
  SALES_SEED, KY_THUAT_SEED, DEVICE_CATALOG_SEED, PARTS_CATALOG_SEED, MACHINE_CATALOG_SEED, seedData
} from '../data/seed';
import {
  csvEscape, toCSV, downloadCSV, parseCSV, readFileAsText,
  todayISO, addMonths, daysBetween, loiStatus, customerWorstStatus, effectiveLoiForMachine, effectiveLoiForCustomer,
  findCustomerLocal, findMachineLocal, canAdvanceOrderLocal, canDeleteOrderLocal
} from '../utils/helpers';

export const AppContext = createContext();

export function AppProvider({ children }) {
${stateBlock}

  const contextValue = {
    role, canManageCustomers, exportCustomers, importCustomers, setEditing, setShowForm, stats, query, setQuery, areaFilter, setAreaFilter, statusFilter, setStatusFilter, hangFilter, setHangFilter, customerDueFrom, customerDueTo, setCustomerDueFrom, setCustomerDueTo, filtered, STATUS_META, setDetailId, canReassignSale, reassignSale, salesList, deleteCustomer, AREAS, TIERS, TIER_META, canManageDevices, deviceCatalog, addDevice, renameDevice, deleteDevice, exportDevices, importDevices, partsCatalog, addPart, renamePart, deletePart, exportParts, importParts, machineCatalog, addMachine, renameMachine, deleteMachine, exportMachines, importMachines, dispatchFrom, dispatchTo, setDispatchFrom, setDispatchTo, DISPATCH_STAGES, filteredDispatchOrders, findCustomer, findMachine, canAdvanceOrder, canDeleteOrder, deleteDispatchOrder, canAssignTech, assignTech, techList, advanceStage, setCompletingOrder, historyFrom, historyTo, setHistoryFrom, setHistoryTo, billStats, filteredHistory, setHistoryDetail, exportBills, revenueBySale, setSaleDetailId, revenueByTech, setTechDetailId, addSale, renameSale, exportSales, importSales, saleRevenueMap, saleKpiFrom, saleKpiTo, setSaleKpiFrom, setSaleKpiTo, saleKpiFilterId, setSaleKpiFilterId, addTech, renameTech, exportTechs, importTechs, techRevenueMap, techKpiFrom, techKpiTo, setTechKpiFrom, setTechKpiTo, techKpiFilterId, setTechKpiFilterId, customers, dispatchOrders, page, setPage, changeRole, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId, currentTechName, currentSaleName, showForm, editing, detailCustomer, creatingDispatchFor, setCreatingDispatchFor, completingOrder, historyDetail, selectedSale, saleDetailId, selectedTech, techDetailId, selectedSaleHistory, selectedTechHistory, addMay, deleteMay, requestDispatch, confirmCreateDispatch, completeOrder, canManageLoi, canRequestDispatch, saveCustomer
  };

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
`;

fs.mkdirSync('src/context', { recursive: true });
fs.writeFileSync('src/context/AppContext.jsx', contextCode);
