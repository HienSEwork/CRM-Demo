import React from 'react';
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

// ─── Error Boundary ───────────────────────────────────────────────────────────
// Catches any runtime JS error in the tree and shows a friendly UI instead of
// a completely blank/white page.
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', height: '100vh', background: '#f8fafc',
          fontFamily: 'Inter, system-ui, sans-serif', color: '#1e293b', padding: '24px',
        }}>
          <div style={{
            background: '#fff', border: '1px solid #e2e8f0', borderRadius: '16px',
            padding: '40px 48px', maxWidth: '480px', width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '12px' }}>⚠️</div>
            <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '8px' }}>
              Có lỗi xảy ra
            </h2>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', lineHeight: '1.6' }}>
              Ứng dụng gặp lỗi không mong muốn. Hãy thử tải lại trang.
            </p>
            {this.state.error && (
              <pre style={{
                fontSize: '11px', background: '#f1f5f9', borderRadius: '8px',
                padding: '12px', color: '#ef4444', overflow: 'auto', maxHeight: '120px',
                marginBottom: '20px', whiteSpace: 'pre-wrap', wordBreak: 'break-all',
              }}>
                {String(this.state.error)}
              </pre>
            )}
            <button
              onClick={() => window.location.reload()}
              style={{
                background: '#1e293b', color: '#fff', border: 'none',
                borderRadius: '8px', padding: '10px 20px', fontSize: '14px',
                cursor: 'pointer', fontWeight: '500',
              }}
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ─── App Router ───────────────────────────────────────────────────────────────
function AppRouter() {
  const { 
    page, setPage, role, changeRole, salesList, techList, currentSaleId, setCurrentSaleId, currentTechId, setCurrentTechId,
    showForm, setShowForm, editing, setEditing, saveCustomer, detailCustomer, setDetailId, addMay, deleteMay, requestDispatch, machineCatalog, canManageLoi, canRequestDispatch, setHistoryDetail,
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
          defaultSaleId={role === "sale" ? currentSaleId : null}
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

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <ErrorBoundary>
          <AppRouter />
        </ErrorBoundary>
      </AppProvider>
    </ErrorBoundary>
  );
}
