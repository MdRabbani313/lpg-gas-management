import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Flame,
  ShieldCheck,
  UserCheck,
  Plus,
  ArrowRightLeft,
  RotateCcw,
  ChevronDown,
  Truck,
  Building2,
  Menu
} from 'lucide-react';

interface NavbarProps {
  onOpenSidebar?: () => void;
  onOpenNewOrder?: () => void;
  onOpenStockTransfer?: () => void;
  onOpenExchange?: () => void;
  // Legacy aliases
  onOpenNewOrderModal?: () => void;
  onOpenTransferModal?: () => void;
  onOpenExchangeModal?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenSidebar,
  onOpenNewOrder,
  onOpenStockTransfer,
  onOpenExchange,
  onOpenNewOrderModal,
  onOpenTransferModal,
  onOpenExchangeModal
}) => {
  const {
    dealershipConfig,
    currentUser,
    users,
    switchUser,
    switchRole,
    resetAllData,
    getAggregates,
    setActiveTab
  } = useApp();

  const [showUserMenu, setShowUserMenu] = useState(false);
  const stats = getAggregates();

  const handleOrder = onOpenNewOrder || onOpenNewOrderModal || (() => {});
  const handleTransfer = onOpenStockTransfer || onOpenTransferModal || (() => {});
  const handleExchange = onOpenExchange || onOpenExchangeModal || (() => {});

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 text-slate-800 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand & Agency Info */}
          <div className="flex items-center gap-3">
            {onOpenSidebar && (
              <button
                onClick={onOpenSidebar}
                className="lg:hidden p-2 rounded-md hover:bg-slate-100 text-slate-600"
                aria-label="Toggle navigation"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <div className="w-10 h-10 bg-blue-600 rounded-md flex items-center justify-center text-white font-bold text-xl shrink-0 shadow-xs">
              E
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                  EVD <span className="text-blue-600">Gas Flow</span>
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                  {dealershipConfig.agencyName} &bull; {dealershipConfig.omcBrand}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono hidden sm:block">
                SAP: {dealershipConfig.distributorSapCode} | GSTIN: {dealershipConfig.gstin}
              </p>
            </div>
          </div>

          {/* Quick Metrics Ticker (Desktop) */}
          <div className="hidden lg:flex items-center gap-4 text-xs bg-slate-50 py-1.5 px-3.5 rounded-md border border-slate-200">
            <div className="flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-slate-500 font-medium">Godown Full:</span>
              <span className="font-bold text-slate-900 font-mono">{stats.totalGodownFull}</span>
            </div>
            <div className="h-3 w-px bg-slate-300" />
            <div className="flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-slate-500 font-medium">In Transit:</span>
              <span className="font-bold text-slate-900 font-mono">{stats.totalVehicleFull}F / {stats.totalVehicleEmpty}E</span>
            </div>
            <div className="h-3 w-px bg-slate-300" />
            <div className="flex items-center gap-1.5">
              <ArrowRightLeft className="w-3.5 h-3.5 text-red-500" />
              <span className="text-slate-500 font-medium">Due Empties:</span>
              <span className="font-bold text-red-600 font-mono">{stats.totalPartyOutstandingEmpty}</span>
            </div>
          </div>

          {/* Action Buttons & User Menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Actions Dropdown / Buttons */}
            <button
              onClick={handleOrder}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Order</span>
            </button>

            <button
              onClick={handleTransfer}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Stock Transfer</span>
            </button>

            <button
              onClick={handleExchange}
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-600" />
              <span>Exchange</span>
            </button>

            {/* Role Switcher & User Profile */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-md bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-slate-200 border border-slate-300 text-slate-700 flex items-center justify-center text-xs font-bold font-mono">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block">
                  <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                    {currentUser.name}
                    {currentUser.role === 'ADMIN' ? (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">
                        ADMIN
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-200 text-slate-800">
                        STAFF
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">{currentUser.designation}</div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* User Switcher Dropdown */}
              {showUserMenu && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-2 text-slate-700 text-xs">
                    <div className="p-2 border-b border-slate-100 mb-1">
                      <div className="font-bold text-slate-900">{currentUser.name}</div>
                      <div className="text-slate-500">{currentUser.email}</div>
                      <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                        <span className="text-slate-500 font-medium">Current Role:</span>
                        <span className="font-bold text-blue-600">{currentUser.role}</span>
                      </div>
                    </div>

                    <div className="py-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 py-1">
                        Switch Active Role Mode
                      </div>
                      <div className="grid grid-cols-2 gap-1.5 px-1">
                        <button
                          onClick={() => {
                            switchRole('ADMIN');
                            setShowUserMenu(false);
                          }}
                          className={`flex items-center gap-1.5 p-2 rounded-md border transition-colors ${
                            currentUser.role === 'ADMIN'
                              ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                          <span>Admin View</span>
                        </button>
                        <button
                          onClick={() => {
                            switchRole('STAFF');
                            setShowUserMenu(false);
                          }}
                          className={`flex items-center gap-1.5 p-2 rounded-md border transition-colors ${
                            currentUser.role === 'STAFF'
                              ? 'bg-blue-50 border-blue-300 text-blue-700 font-bold'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                          <span>Staff View</span>
                        </button>
                      </div>
                    </div>

                    <div className="py-1 mt-1 border-t border-slate-100">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2 py-1">
                        Switch Team Member Profile
                      </div>
                      <div className="space-y-1">
                        {users.map(u => (
                          <button
                            key={u.id}
                            onClick={() => {
                              switchUser(u.id);
                              setShowUserMenu(false);
                            }}
                            className={`w-full flex items-center justify-between p-2 rounded-md transition-colors text-left ${
                              u.id === currentUser.id
                                ? 'bg-slate-100 text-slate-900 font-bold'
                                : 'hover:bg-slate-50 text-slate-600'
                            }`}
                          >
                            <div>
                              <div className="font-semibold text-xs text-slate-900">{u.name}</div>
                              <div className="text-[11px] text-slate-500">{u.designation}</div>
                            </div>
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
                                u.role === 'ADMIN' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {u.role}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 mt-1 flex items-center justify-between px-1">
                      <button
                        onClick={() => {
                          setActiveTab('settings');
                          setShowUserMenu(false);
                        }}
                        className="text-slate-600 hover:text-blue-600 text-xs p-1 font-medium"
                      >
                        Manage Settings
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Reset system data to initial dealership defaults?')) {
                            resetAllData();
                            setShowUserMenu(false);
                          }
                        }}
                        className="text-red-600 hover:text-red-700 text-[11px] flex items-center gap-1 p-1 font-medium"
                        title="Reset Demo Data"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset Data
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
