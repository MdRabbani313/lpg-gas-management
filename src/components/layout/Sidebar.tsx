import React from 'react';
import { useApp } from '../../context/AppContext';
import { CylinderHoldingItem } from '../../types';
import {
  LayoutDashboard,
  Layers,
  Truck,
  Users,
  ArrowRightLeft,
  ShoppingCart,
  Receipt,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    orders,
    parties,
    invoices,
    plantContract
  } = useApp();

  const currentTabLower = (activeTab || 'dashboard').toLowerCase();

  // Calculate badges
  const pendingOrdersCount = orders.filter(o => o.status === 'PENDING' || o.status === 'OUT_FOR_DELIVERY').length;
  
  let partiesWithDueEmpties = 0;
  parties.forEach(p => {
    const hasDue = (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).some(h => h.pendingEmpty > 0);
    if (hasDue) partiesWithDueEmpties++;
  });

  const unpaidInvoicesCount = invoices.filter(i => i.balanceAmount > 0).length;

  const navItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      badge: null
    },
    {
      id: 'inventory',
      label: 'Inventory Master',
      icon: Layers,
      badge: null
    },
    {
      id: 'parties',
      label: 'Party Ledger',
      icon: Users,
      badge: null
    },
    {
      id: 'vehicles',
      label: 'Vehicle Loading',
      icon: Truck,
      badge: null
    },
    {
      id: 'orders',
      label: 'Order & Billing',
      icon: ShoppingCart,
      badge: pendingOrdersCount ? `${pendingOrdersCount}` : null
    },
    {
      id: 'billing',
      label: 'Invoices & GST',
      icon: Receipt,
      badge: unpaidInvoicesCount ? `${unpaidInvoicesCount}` : null
    },
    {
      id: 'outstanding',
      label: 'Outstanding',
      icon: ArrowRightLeft,
      badge: partiesWithDueEmpties ? `${partiesWithDueEmpties}` : null
    },
    {
      id: 'reports',
      label: 'Reports & Analytics',
      icon: FileSpreadsheet,
      badge: null
    },
    {
      id: 'settings',
      label: 'Masters & Setup',
      icon: Settings,
      badge: currentUser.role === 'ADMIN' ? 'Admin' : null
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 text-slate-400 flex flex-col justify-between shrink-0 transition-transform duration-300 border-r border-slate-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Navigation Links */}
        <div className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          <div className="flex items-center justify-between px-3 pb-3 mb-2 border-b border-slate-800">
            <span className="text-[11px] font-bold tracking-widest text-slate-500 uppercase">
              Management Portal
            </span>
            {onClose && (
              <button
                onClick={onClose}
                className="lg:hidden p-1 rounded-md hover:bg-slate-800 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = currentTabLower === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (onClose) onClose();
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-md text-xs font-semibold transition-colors text-left ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-5 h-5 rounded-xs flex items-center justify-center ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 group-hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Live Plant Connection Card */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="bg-slate-800 rounded-lg p-3 text-xs">
            <p className="mb-1 text-slate-400 font-medium text-[11px]">Plant Connection Status</p>
            <div className="flex items-center gap-2 text-green-400 font-bold">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              LIVE: {plantContract.plantName || 'BOTTLING UNIT-4'}
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              Contract: {plantContract.contractNumber} &bull; Security: {plantContract.securityDepositPaid ? 'Verified' : 'Pending'}
            </p>
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
              <span className="font-semibold text-slate-400">{currentUser.role} MODE</span>
            </div>
            <span className="font-mono text-[10px] text-slate-600">v2.4 Pro</span>
          </div>
        </div>
      </aside>
    </>
  );
};
