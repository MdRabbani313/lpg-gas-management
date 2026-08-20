import React from 'react';
import { useApp } from '../../context/AppContext';
import { CylinderHoldingItem, VehicleStockItem } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import {
  Flame,
  Building2,
  Truck,
  ArrowRightLeft,
  Factory,
  ShoppingCart,
  Receipt,
  Plus,
  AlertTriangle,
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface DashboardViewProps {
  onOpenNewOrderModal?: () => void;
  onOpenTransferModal?: () => void;
  onOpenExchangeModal?: () => void;
  onOpenNewOrder?: () => void;
  onOpenTransfer?: () => void;
  onOpenExchange?: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenNewOrderModal,
  onOpenTransferModal,
  onOpenExchangeModal,
  onOpenNewOrder,
  onOpenTransfer,
  onOpenExchange
}) => {
  const {
    dealershipConfig,
    currentUser,
    variants,
    vehicles,
    parties,
    inventory,
    orders,
    invoices,
    plantContract,
    setActiveTab,
    getAggregates
  } = useApp();

  const stats = getAggregates();

  const handleOrder = onOpenNewOrder || onOpenNewOrderModal || (() => {});
  const handleTransfer = onOpenTransfer || onOpenTransferModal || (() => {});
  const handleExchange = onOpenExchange || onOpenExchangeModal || (() => {});

  // High outstanding parties
  const highOutstandingParties = parties.filter(p => {
    const totalDue = (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).reduce((acc, h) => acc + h.pendingEmpty, 0);
    return totalDue >= 5;
  });

  return (
    <div className="space-y-6">
      {/* Top Welcome & Quick Actions */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              {dealershipConfig.omcBrand} PORTAL
            </span>
            <span className="text-xs text-slate-500 font-medium">Live Inventory & Distribution Hub</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
            Welcome back, {currentUser.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time stock reconciliation, active fleet deliveries, and customer cylinder exchanges.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleOrder}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Refill Order</span>
          </button>
          <button
            onClick={handleTransfer}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-bold text-blue-600 border border-blue-600 hover:bg-blue-50 transition-colors"
          >
            <Truck className="w-4 h-4" />
            <span>Vehicle Load / Transfer</span>
          </button>
          <button
            onClick={handleExchange}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <ArrowRightLeft className="w-4 h-4 text-slate-600" />
            <span>Record Empty Return</span>
          </button>
        </div>
      </div>

      {/* 4-Card Hero Metric Grid (Geometric Balance Blueprint) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Plant / Godown Inventory */}
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Godown Stock (Full)
            </span>
            <div className="flex items-end justify-between mt-1">
              <h2 className="text-2xl font-bold text-slate-900 font-mono">
                {formatNumber(stats.totalGodownFull)}
              </h2>
              <span className="text-xs text-blue-600 font-bold">
                {stats.totalGodownEmpty} Empties
              </span>
            </div>
          </div>
          <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((stats.totalGodownFull / Math.max(1, stats.totalCirculatingCylinders)) * 100)
                )}%`
              }}
            />
          </div>
        </div>

        {/* In-Transit Fleet */}
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              In-Transit Fleet
            </span>
            <div className="flex items-end justify-between mt-1">
              <h2 className="text-2xl font-bold text-slate-900 font-mono">
                {formatNumber(stats.totalVehicleFull)}
              </h2>
              <span className="text-xs text-amber-500 font-bold">
                {vehicles.length} Vehicles
              </span>
            </div>
          </div>
          <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-amber-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((stats.totalVehicleFull / Math.max(1, stats.totalCirculatingCylinders)) * 100)
                )}%`
              }}
            />
          </div>
        </div>

        {/* Party Due Empties */}
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Party Stock Due
            </span>
            <div className="flex items-end justify-between mt-1">
              <h2 className="text-2xl font-bold text-slate-900 font-mono">
                {formatNumber(stats.totalPartyOutstandingEmpty)}
              </h2>
              <span className="text-xs text-red-500 font-bold">
                {highOutstandingParties.length} High Risk
              </span>
            </div>
          </div>
          <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500"
              style={{
                width: `${Math.min(
                  100,
                  Math.round((stats.totalPartyOutstandingEmpty / Math.max(1, stats.totalCirculatingCylinders)) * 100)
                )}%`
              }}
            />
          </div>
        </div>

        {/* Total Outstanding Dues */}
        <div className="bg-white p-4 border border-slate-200 rounded-lg shadow-xs flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              Market Receivables
            </span>
            <div className="flex items-end justify-between mt-1">
              <h2 className="text-2xl font-bold text-slate-900 font-mono">
                {formatCurrency(stats.totalUnpaidAmount)}
              </h2>
              <span className="text-xs text-slate-500 font-bold">
                {invoices.filter(i => i.balanceAmount > 0).length} Invoices
              </span>
            </div>
          </div>
          <div className="mt-3 h-1 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-slate-900 w-2/3" />
          </div>
        </div>
      </section>

      {/* Main Grid: Variant Inventory Matrix & Analytics Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols): Inventory Variant Matrix & Recent Deliveries */}
        <div className="lg:col-span-8 space-y-6">
          {/* Inventory Mix Table */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Cylinder Master Stock Breakdown
                </h3>
                <p className="text-xs text-slate-500">
                  Full gas units, empties in godown, in-transit fleet loads, and plant refill pipeline.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inventory')}
                className="text-xs font-bold text-blue-600 border border-blue-600 px-3 py-1 rounded hover:bg-blue-50 transition-colors"
              >
                MANAGE STOCK
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-3 border-b border-slate-200">Variant</th>
                    <th className="p-3 border-b border-slate-200 text-center">Godown Full</th>
                    <th className="p-3 border-b border-slate-200 text-center">Godown Empty</th>
                    <th className="p-3 border-b border-slate-200 text-center">In Transit</th>
                    <th className="p-3 border-b border-slate-200 text-center">Party Due</th>
                    <th className="p-3 border-b border-slate-200 text-right">Refill Price</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-slate-600 divide-y divide-slate-100">
                  {variants.map(variant => {
                    const gStock = inventory.godownStock[variant.id] || { full: 0, empty: 0, defective: 0, inInspection: 0 };
                    
                    let vFull = 0;
                    let vEmpty = 0;
                    vehicles.forEach(v => {
                      const vs = v.currentStock[variant.id];
                      if (vs) {
                        vFull += vs.full;
                        vEmpty += vs.empty;
                      }
                    });

                    let partyDue = 0;
                    parties.forEach(p => {
                      const h = p.cylinderHoldings?.[variant.id];
                      if (h) partyDue += h.pendingEmpty;
                    });

                    return (
                      <tr key={variant.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: variant.colorCode }}
                            />
                            <span className="font-bold text-slate-900">{variant.name}</span>
                            <span className="text-xs text-slate-400 font-mono">({variant.code})</span>
                          </div>
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-emerald-600">
                          {gStock.full}
                        </td>
                        <td className="p-3 text-center font-mono text-slate-700">
                          {gStock.empty}
                        </td>
                        <td className="p-3 text-center font-mono text-blue-600 font-semibold">
                          {vFull}F / {vEmpty}E
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-amber-600">
                          {partyDue}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">
                          {formatCurrency(variant.refillPrice)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Orders Summary */}
          <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-sm">Active Customer Orders & Dispatch</h3>
              <button
                onClick={() => setActiveTab('orders')}
                className="text-xs font-bold text-blue-600 border border-blue-600 px-3 py-1 rounded hover:bg-blue-50 transition-colors"
              >
                VIEW ALL ORDERS
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                  <tr>
                    <th className="p-3 border-b border-slate-200">Order ID</th>
                    <th className="p-3 border-b border-slate-200">Party</th>
                    <th className="p-3 border-b border-slate-200">Qty</th>
                    <th className="p-3 border-b border-slate-200">Vehicle</th>
                    <th className="p-3 border-b border-slate-200 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-slate-600 divide-y divide-slate-100">
                  {orders.slice(0, 5).map(order => {
                    const party = parties.find(p => p.id === order.partyId);
                    const vehicle = vehicles.find(v => v.id === order.assignedVehicleId);
                    const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);

                    return (
                      <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono text-xs font-bold text-blue-600">
                          {order.orderNumber}
                        </td>
                        <td className="p-3 font-medium text-slate-900">
                          {party?.name || 'Unknown Party'}
                        </td>
                        <td className="p-3 font-mono font-semibold text-slate-800">
                          {totalQty} Units
                        </td>
                        <td className="p-3 text-xs text-slate-500 font-mono">
                          {vehicle ? vehicle.regNumber : 'Unassigned'}
                        </td>
                        <td className="p-3 text-right">
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded ${
                              order.status === 'DELIVERED'
                                ? 'bg-green-100 text-green-700'
                                : order.status === 'OUT_FOR_DELIVERY'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}
                          >
                            {order.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Inventory Mix & Dark Analytics Card */}
        <div className="lg:col-span-4 space-y-6">
          {/* Inventory Mix Visualizer */}
          <div className="bg-white p-5 border border-slate-200 rounded-lg shadow-xs flex flex-col gap-4">
            <h3 className="font-bold text-slate-800 text-sm">Inventory Mix Ratio</h3>
            <div className="space-y-4">
              {variants.map(v => {
                const gStock = inventory.godownStock[v.id]?.full || 0;
                const totalGodown = Math.max(1, stats.totalGodownFull);
                const percent = Math.round((gStock / totalGodown) * 100);

                return (
                  <div key={v.id} className="flex flex-col gap-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-700">{v.name.toUpperCase()}</span>
                      <span className="text-slate-900 font-mono">{gStock} Units ({percent}%)</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          backgroundColor: v.colorCode || '#2563eb',
                          width: `${percent}%`
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Monthly Analytics Highlight Card (Geometric Balance Dark Tile) */}
          <div className="bg-slate-900 rounded-lg p-5 text-white flex flex-col justify-between shadow-md">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Monthly Analytics</h3>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Live Cycle
                </span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">
                Billing Cycle: {new Date().toLocaleString('default', { month: 'short', year: 'numeric' })}
              </p>
            </div>

            <div className="flex flex-col items-center gap-1 my-5 text-center">
              <div className="text-3xl sm:text-4xl font-black text-blue-400 font-mono tracking-tight">
                {formatCurrency(stats.monthlyRevenue)}
              </div>
              <p className="text-[11px] text-slate-400 tracking-widest font-bold uppercase">
                Gross Invoiced Revenue
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="bg-white/5 p-3 rounded-md border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Invoices
                </span>
                <span className="text-lg font-bold font-mono text-white">{invoices.length}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-md border border-white/10">
                <span className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                  Active Parties
                </span>
                <span className="text-lg font-bold font-mono text-white">{parties.length}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
