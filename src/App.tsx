import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardView } from './components/dashboard/DashboardView';
import { InventoryManagementView } from './components/inventory/InventoryManagementView';
import { VehicleFleetView } from './components/vehicles/VehicleFleetView';
import { PartyDirectoryView } from './components/parties/PartyDirectoryView';
import { OrdersView } from './components/orders/OrdersView';
import { BillingInvoicesView } from './components/billing/BillingInvoicesView';
import { CylinderOutstandingView } from './components/outstanding/CylinderOutstandingView';
import { ReportsView } from './components/reports/ReportsView';
import { DealershipSettingsView } from './components/settings/DealershipSettingsView';
import { NewOrderModal } from './components/modals/NewOrderModal';
import { StockTransferModal } from './components/modals/StockTransferModal';
import { CylinderExchangeModal } from './components/modals/CylinderExchangeModal';

const AppContent: React.FC = () => {
  const { activeTab } = useApp();
  const currentTab = (activeTab || 'dashboard').toUpperCase();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNewOrderModalOpen, setIsNewOrderModalOpen] = useState(false);
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);

  return (
    <div className="flex h-screen w-full bg-slate-50 text-slate-800 overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Sidebar Navigation */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Navbar
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenNewOrder={() => setIsNewOrderModalOpen(true)}
          onOpenStockTransfer={() => setIsTransferModalOpen(true)}
          onOpenExchange={() => setIsExchangeModalOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-slate-50">
          <div className="max-w-7xl mx-auto space-y-6">
            {currentTab === 'DASHBOARD' && (
              <DashboardView
                onOpenNewOrder={() => setIsNewOrderModalOpen(true)}
                onOpenTransfer={() => setIsTransferModalOpen(true)}
                onOpenExchange={() => setIsExchangeModalOpen(true)}
              />
            )}

            {currentTab === 'INVENTORY' && (
              <InventoryManagementView onOpenTransferModal={() => setIsTransferModalOpen(true)} />
            )}

            {currentTab === 'VEHICLES' && (
              <VehicleFleetView onOpenTransferModal={() => setIsTransferModalOpen(true)} />
            )}

            {currentTab === 'PARTIES' && <PartyDirectoryView />}

            {currentTab === 'ORDERS' && (
              <OrdersView onOpenNewOrderModal={() => setIsNewOrderModalOpen(true)} />
            )}

            {currentTab === 'BILLING' && <BillingInvoicesView />}

            {currentTab === 'OUTSTANDING' && (
              <CylinderOutstandingView onOpenExchangeModal={() => setIsExchangeModalOpen(true)} />
            )}

            {currentTab === 'REPORTS' && <ReportsView />}

            {currentTab === 'SETTINGS' && <DealershipSettingsView />}
          </div>
        </main>
      </div>

      {/* Global Action Modals */}
      <NewOrderModal
        isOpen={isNewOrderModalOpen}
        onClose={() => setIsNewOrderModalOpen(false)}
      />

      <StockTransferModal
        isOpen={isTransferModalOpen}
        onClose={() => setIsTransferModalOpen(false)}
      />

      <CylinderExchangeModal
        isOpen={isExchangeModalOpen}
        onClose={() => setIsExchangeModalOpen(false)}
      />

      {/* Toast Notification Container */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
