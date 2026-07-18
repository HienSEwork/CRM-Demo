import React from 'react';
import { useApp } from '../context/AppContext';
import { UserCog, Wrench } from 'lucide-react';
import { SimpleListManager } from '../components/PageComponents';

export function StaffPage() {
  const { 
    page, customers, salesList, addSale, renameSale, deleteSale, exportSales, importSales, 
    saleRevenueMap, saleKpiFrom, saleKpiTo, setSaleKpiFrom, setSaleKpiTo, saleKpiFilterId, 
    setSaleKpiFilterId, setSaleDetailId, techList, dispatchOrders, addTech, renameTech, deleteTech, 
    exportTechs, importTechs, techRevenueMap, techKpiFrom, techKpiTo, setTechKpiFrom, setTechKpiTo, 
    techKpiFilterId, setTechKpiFilterId, setTechDetailId 
  } = useApp();

  return (
    <>
      {page === "sale" && (
        <SimpleListManager
          title="Quản lý Sale"
          subtitle="Thêm, đổi tên hoặc gỡ Sale. Khách hàng của Sale bị xóa sẽ tự chuyển sang Sale còn lại. Doanh số dưới đây dùng để tính lương/hoa hồng theo danh số."
          icon={UserCog}
          people={salesList}
          countLabel={{
            header: "Khách hàng phụ trách",
            value: (p) => customers.filter((c) => c.saleId === p.id).length,
          }}
          onAdd={addSale}
          onRename={renameSale}
          onDelete={deleteSale}
          onExport={exportSales}
          onImport={importSales}
          revenueMap={saleRevenueMap}
          kpiFrom={saleKpiFrom} kpiTo={saleKpiTo} setKpiFrom={setSaleKpiFrom} setKpiTo={setSaleKpiTo}
          kpiFilterId={saleKpiFilterId} setKpiFilterId={setSaleKpiFilterId}
          onSelectPerson={(p) => setSaleDetailId(p.id)}
        />
      )}
      {page === "tech" && (
        <SimpleListManager
          title="Quản lý kỹ thuật viên"
          subtitle="Thêm, đổi tên hoặc gỡ kỹ thuật viên. Việc đang xử lý của người bị xóa sẽ tự chuyển sang người còn lại. Doanh số dưới đây dùng để tính lương/hoa hồng theo KPI."
          icon={Wrench}
          people={techList}
          countLabel={{
            header: "Việc đang xử lý",
            value: (p) => dispatchOrders.filter((o) => o.kyThuatId === p.id && o.trangThai !== "hoan_thanh").length,
          }}
          onAdd={addTech}
          onRename={renameTech}
          onDelete={deleteTech}
          onExport={exportTechs}
          onImport={importTechs}
          revenueMap={techRevenueMap}
          kpiFrom={techKpiFrom} kpiTo={techKpiTo} setKpiFrom={setTechKpiFrom} setKpiTo={setTechKpiTo}
          kpiFilterId={techKpiFilterId} setKpiFilterId={setTechKpiFilterId}
          onSelectPerson={(p) => setTechDetailId(p.id)}
        />
      )}
    </>
  );
}
