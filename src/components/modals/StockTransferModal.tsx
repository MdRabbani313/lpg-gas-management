import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TransferType } from '../../types';
import {
  ArrowRightLeft,
  X,
  Truck,
  Building2,
  Factory,
  Plus,
  Trash2,
  FileText
} from 'lucide-react';

interface StockTransferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TransferItemRow {
  variantId: string;
  condition: 'FULL' | 'EMPTY' | 'DEFECTIVE';
  count: number;
}

export const StockTransferModal: React.FC<StockTransferModalProps> = ({ isOpen, onClose }) => {
  const {
    variants,
    vehicles,
    plantContract,
    createStockTransfer,
    showToast
  } = useApp();

  const [transferType, setTransferType] = useState<TransferType>('GODOWN_TO_VEHICLE');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [challanNumber, setChallanNumber] = useState(`CH-${Date.now().toString().slice(-5)}`);
  const [driverName, setDriverName] = useState(vehicles[0]?.driverName || '');
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState<TransferItemRow[]>([
    { variantId: variants[0]?.id || '', condition: 'FULL', count: 20 }
  ]);

  if (!isOpen) return null;

  const handleAddItem = () => {
    setItems([
      ...items,
      {
        variantId: variants[0]?.id || '',
        condition: transferType === 'GODOWN_TO_PLANT' ? 'EMPTY' : 'FULL',
        count: 10
      }
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof TransferItemRow, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (items.some(i => i.count <= 0)) {
      showToast('Please enter valid quantities for all items', 'error');
      return;
    }

    createStockTransfer({
      type: transferType,
      vehicleId: selectedVehicleId || undefined,
      plantContractId: plantContract.id,
      items,
      challanNumber,
      driverName,
      notes
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-xl max-h-[92vh] overflow-y-auto shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-orange-500" />
            <h2 className="text-base font-bold text-white">Stock Transfer & Loading Challan</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-stone-800 hover:bg-stone-750 text-stone-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          {/* Transfer Type */}
          <div>
            <label className="block text-stone-400 mb-1 font-medium">Movement Operation / Flow *</label>
            <select
              value={transferType}
              onChange={e => {
                const newType = e.target.value as TransferType;
                setTransferType(newType);
                if (newType === 'GODOWN_TO_PLANT') {
                  setItems(items.map(it => ({ ...it, condition: 'EMPTY' })));
                } else if (newType === 'PLANT_TO_GODOWN' || newType === 'GODOWN_TO_VEHICLE') {
                  setItems(items.map(it => ({ ...it, condition: 'FULL' })));
                }
              }}
              className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 font-semibold focus:outline-none focus:border-orange-500"
            >
              <option value="GODOWN_TO_VEHICLE">Godown ➔ Vehicle Loading (Morning Dispatch)</option>
              <option value="VEHICLE_TO_GODOWN">Vehicle ➔ Godown Unloading (Evening Return)</option>
              <option value="GODOWN_TO_PLANT">Godown ➔ OMC Bottling Plant (Sent for Refill)</option>
              <option value="PLANT_TO_GODOWN">OMC Bottling Plant ➔ Godown (Received Refilled Full)</option>
              <option value="DEFECTIVE_QUARANTINE">Quarantine Damaged / Leaking Cylinder</option>
            </select>
          </div>

          {/* Vehicle Selection if applicable */}
          {(transferType === 'GODOWN_TO_VEHICLE' || transferType === 'VEHICLE_TO_GODOWN') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-stone-400 mb-1 font-medium">Target Vehicle *</label>
                <select
                  value={selectedVehicleId}
                  onChange={e => {
                    setSelectedVehicleId(e.target.value);
                    const veh = vehicles.find(v => v.id === e.target.value);
                    if (veh) setDriverName(veh.driverName);
                  }}
                  className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
                >
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.regNumber} ({v.driverName}) &bull; Cap: {v.capacityCylinders}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-stone-400 mb-1 font-medium">Driver Name</label>
                <input
                  type="text"
                  value={driverName}
                  onChange={e => setDriverName(e.target.value)}
                  className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
                />
              </div>
            </div>
          )}

          {/* Items transfer list */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-stone-300 font-semibold">Cylinders to Transfer</label>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-[11px] text-orange-400 hover:text-orange-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Cylinder Line</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2.5 bg-stone-950 rounded-xl border border-stone-800"
                >
                  <div className="flex-1">
                    <select
                      value={it.variantId}
                      onChange={e => handleItemChange(idx, 'variantId', e.target.value)}
                      className="w-full p-1.5 rounded bg-stone-900 border border-stone-800 text-stone-100 text-xs"
                    >
                      {variants.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.capacityKg} KG)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-28">
                    <select
                      value={it.condition}
                      onChange={e => handleItemChange(idx, 'condition', e.target.value as any)}
                      className="w-full p-1.5 rounded bg-stone-900 border border-stone-800 text-stone-100 text-xs"
                    >
                      <option value="FULL">FULL (Gas Filled)</option>
                      <option value="EMPTY">EMPTY</option>
                      <option value="DEFECTIVE">DEFECTIVE</option>
                    </select>
                  </div>

                  <div className="w-20">
                    <input
                      type="number"
                      min={1}
                      value={it.count}
                      onChange={e => handleItemChange(idx, 'count', Number(e.target.value))}
                      className="w-full p-1.5 rounded bg-stone-900 border border-stone-800 text-stone-100 text-center font-mono font-bold"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1 text-stone-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-400 mb-1 font-medium">Gate Pass / Challan Number</label>
              <input
                type="text"
                value={challanNumber}
                onChange={e => setChallanNumber(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-orange-400 font-mono font-bold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-medium">Transfer Memo / Notes</label>
              <input
                type="text"
                placeholder="e.g. Standard morning route dispatch"
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-stone-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-750 text-stone-300 text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-semibold shadow"
            >
              Execute Transfer & Update Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
