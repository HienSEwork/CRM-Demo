import React from 'react';
import { 
  Users, Package, ClipboardList, Receipt, UserCog, 
  Wrench, BarChart3, ShieldCheck, LayoutDashboard 
} from 'lucide-react';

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
    <div className="w-64 bg-slate-900 text-slate-300 h-screen shrink-0 flex flex-col shadow-xl z-20">
      <div className="flex items-center gap-3 px-6 py-5 bg-slate-950/50 mb-2">
        <LayoutDashboard size={22} className="text-blue-400" />
        <span className="font-semibold text-white tracking-wide text-lg">AquaCare CRM</span>
      </div>
      <div className="flex flex-col gap-1 px-3 flex-1 overflow-y-auto">
        {items.map((it) => {
          const Icon = it.icon;
          const active = page === it.key;
          return (
            <button 
              key={it.key} 
              disabled={it.disabled} 
              onClick={() => setPage(it.key)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors duration-200
                ${active 
                  ? "bg-blue-600 text-white font-medium shadow-md shadow-blue-900/20" 
                  : it.disabled 
                    ? "text-slate-600 cursor-not-allowed" 
                    : "hover:bg-slate-800 hover:text-white"
                }`}
            >
              <Icon size={18} className={active ? "text-white" : "text-slate-400"} />
              {it.label}
            </button>
          );
        })}
      </div>
      
      <div className="p-4 border-t border-slate-800 mt-auto">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-900/50 flex items-center justify-center text-blue-400 font-bold border border-blue-800/50">
            {role[0].toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white capitalize">{role}</span>
            <span className="text-xs text-slate-500">Người dùng hiện tại</span>
          </div>
        </div>
      </div>
    </div>
  );
}
