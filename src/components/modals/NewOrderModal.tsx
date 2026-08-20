import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Party } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import {
  ShoppingCart,
  Plus,
  Trash2,
  X,
  Truck,
  Building,
  DollarSign,
  AlertTriangle
} from 'lucide-react';

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OrderItemRow {
  variantId: string;
  quantity: number;
}

export const NewOrderModal: React.FC<NewOrderModalProps> = ({ isOpen, onClose }) => {
  const {
    parties,
    variants,
    vehicles,
    dealershipConfig,
    createOrder,
    showToast
  } = useApp();

  const [selectedPartyId, setSelectedPartyId] = useState<string>(parties[0]?.id || '');
  const [items, setItems] = useState<OrderItemRow[]>([
    { variantId: variants[0]?.id || '', quantity: 5 }
  ]);
  const [assignedVehicleId, setAssignedVehicleId] = useState<string>(vehicles[0]?.id || '');
  const [expectedDate, setExpectedDate] = useState<string>(
    new Date(Date.now() + 86400000).toISOString().split('T')[0]
  );
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMode, setPaymentMode] = useState<'UPI' | 'CASH' | 'NEFT' | 'CHEQUE' | 'CREDIT'>('UPI');

  if (!isOpen) return null;

  const selectedParty = parties.find(p => p.id === selectedPartyId);

  const handleAddItem = () => {
    setItems([...items, { variantId: variants[0]?.id || '', quantity: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) {
      showToast('Order must contain at least 1 item', 'warning');
      return;
    }
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: keyof OrderItemRow, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  // Calculations
  const isInterstate =
    selectedParty &&
    selectedParty.billingAddress.stateCode &&
    selectedParty.billingAddress.stateCode !== dealershipConfig.stateCode;

  let calculatedSubtotal = 0;
  let calculatedTax = 0;

  items.forEach(it => {
    const variant = variants.find(v => v.id === it.variantId);
    if (variant && it.quantity > 0) {
      const taxable = variant.baseRefillPrice * it.quantity;
      const tax = (taxable * variant.gstRate) / 100;
      calculatedSubtotal += taxable;
      calculatedTax += tax;
    }
  });

  const calculatedGrandTotal = calculatedSubtotal + calculatedTax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParty) {
      showToast('Please select a party', 'error');
      return;
    }

    if (items.length === 0 || items.some(i => i.quantity <= 0)) {
      showToast('Please enter valid quantities for all items', 'error');
      return;
    }

    createOrder({
      partyId: selectedParty.id,
      items,
      expectedDeliveryDate: expectedDate,
      assignedVehicleId: assignedVehicleId || undefined,
      notes: deliveryNotes,
      paymentMode
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-orange-500" />
            <h2 className="text-base font-bold text-white">Create Refill Booking Order</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-stone-800 hover:bg-stone-750 text-stone-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          {/* Party Selection */}
          <div>
            <label className="block text-stone-400 mb-1 font-medium">Select Client / Party *</label>
            <select
              value={selectedPartyId}
              onChange={e => setSelectedPartyId(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 font-semibold focus:outline-none focus:border-orange-500"
            >
              {parties.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code}) &bull; {p.deliveryAddress.routeZone}
                </option>
              ))}
            </select>
          </div>

          {selectedParty && (
            <div className="p-3 bg-stone-950/70 rounded-xl border border-stone-850 grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-[10px] text-stone-500 uppercase">Delivery Location</span>
                <p className="text-stone-300 font-medium">{selectedParty.deliveryAddress.line1}</p>
                <p className="text-[11px] text-stone-400">{selectedParty.deliveryAddress.routeZone}</p>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-stone-500 uppercase">GST Status</span>
                <p className="text-stone-300 font-mono font-bold">{selectedParty.gstin || 'Unregistered'}</p>
                <p className="text-[11px] text-rose-400">Balance Due: {formatCurrency(selectedParty.currentBalance)}</p>
              </div>
            </div>
          )}

          {/* Line Items */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-stone-300 font-semibold">Cylinder Variants & Quantities</label>
              <button
                type="button"
                onClick={handleAddItem}
                className="flex items-center gap-1 text-[11px] text-orange-400 hover:text-orange-300 font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Variant</span>
              </button>
            </div>

            <div className="space-y-2">
              {items.map((it, idx) => {
                const variant = variants.find(v => v.id === it.variantId);
                const lineTotal = variant ? variant.baseRefillPrice * it.quantity : 0;

                return (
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
                            {v.name} (Rate: ₹{v.baseRefillPrice} + {v.gstRate}% GST)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="w-24">
                      <input
                        type="number"
                        min={1}
                        value={it.quantity}
                        onChange={e => handleItemChange(idx, 'quantity', Number(e.target.value))}
                        className="w-full p-1.5 rounded bg-stone-900 border border-stone-800 text-stone-100 text-center font-mono font-bold"
                      />
                    </div>

                    <div className="w-28 text-right font-mono text-stone-200 font-bold">
                      {formatCurrency(lineTotal)}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1 text-stone-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Delivery & Vehicle Assignment */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-stone-400 mb-1 font-medium">Assigned Vehicle</label>
              <select
                value={assignedVehicleId}
                onChange={e => setAssignedVehicleId(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
              >
                <option value="">-- Auto-Assign Later --</option>
                {vehicles.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.regNumber} ({v.driverName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-medium">Expected Delivery Date</label>
              <input
                type="date"
                value={expectedDate}
                onChange={e => setExpectedDate(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-medium">Default Payment Mode</label>
              <select
                value={paymentMode}
                onChange={e => setPaymentMode(e.target.value as any)}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
              >
                <option value="UPI">UPI / QR Code</option>
                <option value="CASH">Cash</option>
                <option value="NEFT">Bank Transfer (NEFT)</option>
                <option value="CHEQUE">Cheque</option>
                <option value="CREDIT">On Credit Term</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-stone-400 mb-1 font-medium">Special Delivery Instructions</label>
            <input
              type="text"
              placeholder="e.g. Deliver before 11:00 AM at Kitchen Loading Bay"
              value={deliveryNotes}
              onChange={e => setDeliveryNotes(e.target.value)}
              className="w-full p-2 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
            />
          </div>

          {/* Pricing Calculation Summary */}
          <div className="bg-stone-950/90 p-4 rounded-xl border border-stone-800 space-y-1 font-mono text-xs">
            <div className="flex justify-between text-stone-400">
              <span>Taxable Value:</span>
              <span className="text-stone-200">{formatCurrency(calculatedSubtotal)}</span>
            </div>
            <div className="flex justify-between text-purple-400">
              <span>Estimated GST Tax ({isInterstate ? 'IGST' : 'CGST + SGST'}):</span>
              <span>{formatCurrency(calculatedTax)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-stone-800">
              <span>Estimated Order Total:</span>
              <span className="text-orange-400">{formatCurrency(calculatedGrandTotal)}</span>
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
              Place & Confirm Order
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
