import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { StockTransfer, TransferType, VehicleStockItem } from '../../types';
import { formatNumber } from '../../utils/formatters';
import { exportToCSV, triggerPrint } from '../../utils/exportUtils';
import {
  Layers,
  ArrowRightLeft,
  Building2,
  Factory,
  Truck,
  AlertTriangle,
  Plus,
  Printer,
  Download,
  CheckCircle2,
  FileText,
  X,
  Flame,
  ShieldCheck
} from 'lucide-react';

interface InventoryViewProps {
  onOpenTransferModal: () => void;
}

export const InventoryManagementView: React.FC<InventoryViewProps> = ({ onOpenTransferModal }) => {
  const {
    inventory,
    variants,
    vehicles,
    transfers,
    plantContract,
    dealershipConfig,
    createStockTransfer,
    showToast
  } = useApp();

  const [selectedTransfer, setSelectedTransfer] = useState<StockTransfer | null>(null);
  const [filterType, setFilterType] = useState<string>('ALL');

  const handleExportTransfersCSV = () => {
    const exportData = transfers.map(t => ({
      'Transfer Number': t.transferNumber,
      Type: t.type,
      Date: t.date,
      'From Location': t.fromLocation,
      'To Location': t.toLocation,
      Driver: t.driverName || 'N/A',
      Items: t.items.map(i => `${i.variantName}: ${i.count} (${i.condition})`).join('; '),
      'Challan No': t.challanNumber || '',
      Status: t.status,
      'Created By': t.createdBy
    }));
    exportToCSV(exportData, 'LPG_Stock_Transfers');
    showToast('Exported Stock Transfer Slips', 'success');
  };

  const filteredTransfers = transfers.filter(t => {
    if (filterType === 'ALL') return true;
    return t.type === filterType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Warehouse & Logistics
            </span>
            <span className="text-xs text-slate-500 font-medium">PESO & OMC Compliant</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Layers className="w-6 h-6 text-blue-600" />
            Multi-Location Cylinder Inventory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Central Godown warehouse stock, Bottling Plant refill pipeline, and fleet transfer logs.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportTransfersCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export Manifests</span>
          </button>
          <button
            onClick={onOpenTransferModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>New Stock Transfer</span>
          </button>
        </div>
      </div>

      {/* Location Stock Matrix Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 1. Central Godown Warehouse */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Central Godown</h3>
                  <span className="text-[11px] text-slate-500">{dealershipConfig.address}</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                Primary Facility
              </span>
            </div>

            <div className="space-y-2.5 mt-4">
              {variants.map(v => {
                const stock = inventory.godownStock[v.id] || { full: 0, empty: 0, defective: 0, inInspection: 0 };
                return (
                  <div
                    key={v.id}
                    className="bg-slate-50 p-3 rounded-md border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: v.colorCode }} />
                      <span className="font-bold text-slate-800">{v.name}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono font-bold">
                      <span className="text-emerald-700">{stock.full} Full</span>
                      <span className="text-slate-600">{stock.empty} Empty</span>
                      {stock.defective > 0 && (
                        <span className="text-red-600">{stock.defective} Def</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Safety PESO Compliant</span>
            <span className="text-emerald-700 font-bold">Valid License Active</span>
          </div>
        </div>

        {/* 2. Bottling Plant Refill Pipeline */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
                  <Factory className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">OMC Bottling Plant</h3>
                  <span className="text-[11px] text-slate-500">{plantContract.omcName.slice(0, 26)}</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                Refill Pipeline
              </span>
            </div>

            <div className="space-y-2.5 mt-4">
              {variants.map(v => {
                const sent = inventory.plantStock[v.id]?.sentForRefill || 0;
                return (
                  <div
                    key={v.id}
                    className="bg-slate-50 p-3 rounded-md border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: v.colorCode }} />
                      <span className="font-bold text-slate-800">{v.name}</span>
                    </div>
                    <div className="font-mono text-purple-700 font-bold">
                      {sent} sent for refill
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-1">
            <div className="flex justify-between">
              <span>Sanction Quota:</span>
              <strong className="text-slate-900 font-mono">{formatNumber(plantContract.contractedCylinderQuota)} units</strong>
            </div>
            <div className="flex justify-between">
              <span>Security Deposit:</span>
              <strong className="text-purple-700 font-mono">₹{formatNumber(plantContract.totalSecurityPaidToPlant)}</strong>
            </div>
          </div>
        </div>

        {/* 3. In-Transit Delivery Fleet Aggregate */}
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-md bg-blue-50 text-blue-700 border border-blue-200">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">Delivery Fleet</h3>
                  <span className="text-[11px] text-slate-500">{vehicles.length} Active Vehicles</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                On Roads
              </span>
            </div>

            <div className="space-y-2.5 mt-4">
              {vehicles.map(veh => {
                let full = 0;
                let empty = 0;
                (Object.values(veh.currentStock) as VehicleStockItem[]).forEach(s => {
                  full += s.full;
                  empty += s.empty;
                });
                return (
                  <div
                    key={veh.id}
                    className="bg-slate-50 p-3 rounded-md border border-slate-200/80 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-slate-900 font-mono">{veh.regNumber}</div>
                      <div className="text-[11px] text-slate-500">{veh.driverName}</div>
                    </div>
                    <div className="text-right font-mono font-bold">
                      <span className="text-blue-700">{full} Full</span> /{' '}
                      <span className="text-amber-600">{empty} Empty</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Fleet Status:</span>
            <span className="text-blue-700 font-bold">GPS Dispatch Active</span>
          </div>
        </div>
      </div>

      {/* Stock Transfer History & Challans */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-blue-600" />
              Stock Transfers & Loading Challans Log
            </h3>
            <p className="text-xs text-slate-500">
              Verified record of morning vehicle loading, evening unloading, and bottling plant refill dispatches.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="px-3 py-1.5 rounded-md bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="ALL">All Transfer Types</option>
              <option value="GODOWN_TO_VEHICLE">Godown ➔ Vehicle Loading</option>
              <option value="VEHICLE_TO_GODOWN">Vehicle ➔ Godown Unloading</option>
              <option value="GODOWN_TO_PLANT">Godown ➔ Plant Refill Outward</option>
              <option value="PLANT_TO_GODOWN">Plant ➔ Godown Refill Inward</option>
              <option value="DEFECTIVE_QUARANTINE">Defective Quarantine</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Challan / Slip #</th>
                <th className="p-3">Transfer Type</th>
                <th className="p-3">From & To Route</th>
                <th className="p-3">Cylinders Transferred</th>
                <th className="p-3">Operator</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-sm text-slate-600 divide-y divide-slate-100">
              {filteredTransfers.map(trf => {
                let badgeColor = 'bg-slate-100 text-slate-700';
                if (trf.type === 'GODOWN_TO_VEHICLE') badgeColor = 'bg-blue-100 text-blue-700';
                else if (trf.type === 'VEHICLE_TO_GODOWN') badgeColor = 'bg-green-100 text-green-700';
                else if (trf.type === 'GODOWN_TO_PLANT') badgeColor = 'bg-purple-100 text-purple-700';
                else if (trf.type === 'PLANT_TO_GODOWN') badgeColor = 'bg-cyan-100 text-cyan-700';

                return (
                  <tr key={trf.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono font-bold text-blue-600 text-xs">
                      {trf.transferNumber}
                      <div className="text-[11px] text-slate-400 font-normal">{trf.date}</div>
                    </td>

                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-xs font-bold ${badgeColor}`}>
                        {trf.type.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="text-slate-900 font-medium text-xs">{trf.fromLocation}</div>
                      <div className="text-[11px] text-slate-500">&rarr; {trf.toLocation}</div>
                    </td>

                    <td className="p-3">
                      <div className="space-y-0.5 text-xs">
                        {trf.items.map((it, idx) => (
                          <div key={idx} className="font-mono text-slate-800">
                            <strong>{it.count}x</strong> {it.variantName} ({it.condition})
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="p-3 text-xs">
                      <div className="text-slate-800 font-medium">{trf.createdBy}</div>
                      {trf.driverName && <div className="text-[11px] text-slate-400">Driver: {trf.driverName}</div>}
                    </td>

                    <td className="p-3 text-center">
                      <button
                        onClick={() => setSelectedTransfer(trf)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                        <span>View Slip</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transfer Slip Modal View */}
      {selectedTransfer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-xl shadow-xl p-6 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Stock Transfer Gate Challan
              </h2>
              <button
                onClick={() => setSelectedTransfer(null)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div id="transfer-slip-print" className="p-4 bg-slate-50 rounded-md border border-slate-200 my-4 text-xs space-y-4">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{dealershipConfig.agencyName}</h3>
                  <p className="text-[11px] text-slate-500">{dealershipConfig.tagline}</p>
                  <p className="text-[10px] text-slate-400 font-mono">SAP Code: {dealershipConfig.distributorSapCode}</p>
                </div>
                <div className="text-right font-mono">
                  <div className="font-bold text-blue-600 text-sm">{selectedTransfer.transferNumber}</div>
                  <div className="text-[10px] text-slate-500">{selectedTransfer.date}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-md border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Origin (From)</span>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedTransfer.fromLocation}</div>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Destination (To)</span>
                  <div className="font-bold text-slate-900 mt-0.5">{selectedTransfer.toLocation}</div>
                </div>
              </div>

              <div>
                <span className="font-bold text-slate-800 mb-1.5 block">Transferred Cylinder Manifest</span>
                <table className="w-full text-left text-xs border border-slate-200 rounded overflow-hidden">
                  <thead className="bg-slate-100 text-slate-600 text-[10px] uppercase font-bold">
                    <tr>
                      <th className="p-2">Cylinder Variant</th>
                      <th className="p-2 text-center">Condition</th>
                      <th className="p-2 text-right">Quantity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {selectedTransfer.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-medium text-slate-900">{it.variantName}</td>
                        <td className="p-2 text-center">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              it.condition === 'FULL' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {it.condition}
                          </span>
                        </td>
                        <td className="p-2 text-right font-mono font-bold text-slate-900">{it.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-end pt-4 border-t border-slate-200 text-[10px] text-slate-500">
                <div>
                  <div>Verified & Logged By: <strong className="text-slate-800">{selectedTransfer.createdBy}</strong></div>
                  {selectedTransfer.driverName && <div>Vehicle Driver: <strong className="text-slate-800">{selectedTransfer.driverName}</strong></div>}
                </div>
                <div className="text-right">
                  <div className="h-8 border-b border-slate-300 w-32 mb-1" />
                  <span>Gate Security / Driver Signature</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => triggerPrint('transfer-slip-print')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Gate Slip</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
