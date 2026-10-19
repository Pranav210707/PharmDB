import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Receipt, 
  Package, 
  ShoppingBag, 
  FileText, 
  Database, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  Pill,
  AlertTriangle,
  Clock
} from 'lucide-react';
import { usePharmacy, NavigationPage } from '../../context/PharmacyContext';

export const Sidebar: React.FC = () => {
  const { activePage, setActivePage, kpis, isSidebarCollapsed, setIsSidebarCollapsed } = usePharmacy();

  const navigationItems: {
    id: NavigationPage;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
    badgeColor?: string;
  }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'pos', label: 'Billing (POS)', icon: Receipt },
    { 
      id: 'inventory', 
      label: 'Inventory', 
      icon: Package, 
      badge: kpis.lowStockCount > 0 ? kpis.lowStockCount : undefined,
      badgeColor: 'bg-amber-100 text-amber-700'
    },
    { id: 'purchases', label: 'Purchases', icon: ShoppingBag },
    { id: 'prescriptions', label: 'Prescriptions', icon: FileText },
    { id: 'masters', label: 'Masters', icon: Database },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white border-r border-slate-200 z-30 transition-all duration-300 flex flex-col ${
        isSidebarCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 bg-gradient-to-r from-sky-50/50 to-white">
        <div className={`flex items-center gap-3 overflow-hidden ${isSidebarCollapsed ? 'justify-center w-full' : ''}`}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center text-white shadow-md shadow-primary-500/25 shrink-0">
            <Pill className="w-5 h-5 rotate-45" />
          </div>
          {!isSidebarCollapsed && (
            <div className="flex flex-col">
              <span className="font-extrabold text-lg tracking-tight text-slate-900 flex items-center gap-1.5">
                Pharm<span className="text-primary-600">DB</span>
                <span className="text-[10px] font-semibold bg-primary-100 text-primary-700 px-1.5 py-0.5 rounded-full">PRO</span>
              </span>
              <span className="text-[11px] text-slate-400 font-medium">Healthcare ERP</span>
            </div>
          )}
        </div>

        {!isSidebarCollapsed && (
          <button
            onClick={() => setIsSidebarCollapsed(true)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Collapse Sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {isSidebarCollapsed && (
        <div className="p-2 flex justify-center border-b border-slate-100">
          <button
            onClick={() => setIsSidebarCollapsed(false)}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            title="Expand Sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Nav List */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className={`px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 ${isSidebarCollapsed ? 'text-center' : ''}`}>
          {isSidebarCollapsed ? '•••' : 'Main Menu'}
        </div>

        {navigationItems.map(item => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm transition-all group relative ${
                isActive
                  ? 'bg-primary-50 text-primary-700 shadow-sm shadow-primary-500/10 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              title={isSidebarCollapsed ? item.label : undefined}
            >
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1.5 bg-primary-500 rounded-r-full" />
              )}
              
              <Icon
                className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110 shrink-0 ${
                  isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'
                }`}
              />

              {!isSidebarCollapsed && (
                <span className="flex-1 text-left truncate">{item.label}</span>
              )}

              {!isSidebarCollapsed && item.badge !== undefined && (
                <span className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${item.badgeColor || 'bg-slate-100 text-slate-600'}`}>
                  {item.badge}
                </span>
              )}

              {isSidebarCollapsed && item.badge !== undefined && (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick Status Info Footer */}
      {!isSidebarCollapsed && (
        <div className="p-3 m-3 bg-slate-50 rounded-xl border border-slate-100">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-slate-700 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Store Active
            </span>
            <span className="text-[10px] text-slate-400">DL: KA-2024</span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-amber-600">
                <AlertTriangle className="w-3 h-3" /> Low Stock:
              </span>
              <span className="font-bold text-slate-700">{kpis.lowStockCount} items</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-rose-600">
                <Clock className="w-3 h-3" /> Expiring &lt;30d:
              </span>
              <span className="font-bold text-slate-700">{kpis.expiring30DaysCount} batches</span>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
