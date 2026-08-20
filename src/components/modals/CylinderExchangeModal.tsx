import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import {
  RotateCcw,
  PlusCircle,
  X,
  Building,
  ShieldCheck,
  DollarSign
} from 'lucide-react';

interface CylinderExchangeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CylinderExchangeModal: React.FC<CylinderExchangeModalProps> = ({ isOpen, onClose }) => {
  const {
    parties,
    variants,
    recordEmptyReturnVoucher,
    recordNewConnectionAllotment,
    showToast
  } = useApp();

  const [mode, setMode] = useState<'EMPTY_RETURN' | 'NEW_CONNECTION'>('EMPTY_RETURN');
  const [selectedPartyId, setSelectedPartyId] = useState<string>(parties[0]?.id || '');
  const [selectedVariantId, setSelectedVariantId] = useState<string>(variants[0]?.id || '');
  const [cylinderCount, setCylinderCount] = useState<number>(5);
  const [refundOrCollectAmount, setRefundOrCollectAmount] = useState<number>(0);
  const [notes, setNotes] = useState('');

  if (!isOpen) return null;

  const selectedParty = parties.find(p => p.id === selectedPartyId);
  const selectedVariant = variants.find(v => v.id === selectedVariantId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParty || !selectedVariant) {
      showToast('Party and Variant are required', 'error');
      return;
    }

    if (cylinderCount <= 0) {
      showToast('Count must be greater than 0', 'error');
      return;
    }

    if (mode === 'EMPTY_RETURN') {
      recordEmptyReturnVoucher({
        partyId: selectedParty.id,
        variantId: selectedVariant.id,
        emptyCount: cylinderCount,
        refundDepositAmount: Number(refundOrCollectAmount) || 0,
        notes
      });
    } else {
      recordNewConnectionAllotment({
        partyId: selectedParty.id,
        variantId: selectedVariant.id,
        issuedFullCount: cylinderCount,
        securityDepositCollected: Number(refundOrCollectAmount) || (selectedVariant.securityDeposit * cylinderCount),
        notes
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
      <div className="bg-stone-900 border border-stone-800 rounded-2xl w-full max-w-lg shadow-2xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-stone-800">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-orange-500" />
            <h2 className="text-base font-bold text-white">
              {mode === 'EMPTY_RETURN' ? 'Record Empty Cylinder Return Voucher' : 'New Customer Subscription Allotment'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg bg-stone-800 hover:bg-stone-750 text-stone-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Toggle */}
        <div className="grid grid-cols-2 gap-2 mt-4 p-1 bg-stone-950 rounded-xl border border-stone-800 text-xs">
          <button
            type="button"
            onClick={() => {
              setMode('EMPTY_RETURN');
              setRefundOrCollectAmount(0);
            }}
            className={`py-2 rounded-lg font-semibold transition-colors ${
              mode === 'EMPTY_RETURN'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            1. Empty Cylinder Return
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('NEW_CONNECTION');
              if (selectedVariant) setRefundOrCollectAmount(selectedVariant.securityDeposit * cylinderCount);
            }}
            className={`py-2 rounded-lg font-semibold transition-colors ${
              mode === 'NEW_CONNECTION'
                ? 'bg-orange-600 text-white shadow-sm'
                : 'text-stone-400 hover:text-stone-200'
            }`}
          >
            2. New Connection Allotment
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4 text-xs">
          {/* Party Selection */}
          <div>
            <label className="block text-stone-400 mb-1 font-medium">Party / Customer *</label>
            <select
              value={selectedPartyId}
              onChange={e => setSelectedPartyId(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 font-semibold focus:outline-none focus:border-orange-500"
            >
              {parties.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </select>
          </div>

          {/* Variant Selection & Count */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-stone-400 mb-1 font-medium">Cylinder Variant</label>
              <select
                value={selectedVariantId}
                onChange={e => {
                  setSelectedVariantId(e.target.value);
                  const v = variants.find(x => x.id === e.target.value);
                  if (v && mode === 'NEW_CONNECTION') {
                    setRefundOrCollectAmount(v.securityDeposit * cylinderCount);
                  }
                }}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
              >
                {variants.map(v => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.capacityKg} KG)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-stone-400 mb-1 font-medium">
                {mode === 'EMPTY_RETURN' ? 'Empties Returned (Qty)' : 'Full Cylinders Issued (Qty)'}
              </label>
              <input
                type="number"
                min={1}
                value={cylinderCount}
                onChange={e => {
                  const val = Number(e.target.value);
                  setCylinderCount(val);
                  if (selectedVariant && mode === 'NEW_CONNECTION') {
                    setRefundOrCollectAmount(selectedVariant.securityDeposit * val);
                  }
                }}
                className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 font-mono font-bold focus:outline-none"
              />
            </div>
          </div>

          {/* Security Deposit refund or collection */}
          <div>
            <label className="block text-stone-400 mb-1 font-medium">
              {mode === 'EMPTY_RETURN'
                ? 'Refund Security Deposit (INR, if closing subscription)'
                : 'Security Deposit Collected (INR)'}
            </label>
            <input
              type="number"
              value={refundOrCollectAmount}
              onChange={e => setRefundOrCollectAmount(Number(e.target.value))}
              className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 font-mono font-bold focus:outline-none"
            />
            {mode === 'NEW_CONNECTION' && selectedVariant && (
              <span className="text-[10px] text-stone-500">
                Standard Security Deposit: ₹{selectedVariant.securityDeposit} / cylinder
              </span>
            )}
          </div>

          <div>
            <label className="block text-stone-400 mb-1 font-medium">Voucher Memo / Remarks</label>
            <input
              type="text"
              placeholder="e.g. Returned 5 empties via godown counter drop-off"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full p-2.5 rounded-lg bg-stone-950 border border-stone-800 text-stone-100 focus:outline-none"
            />
          </div>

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
              {mode === 'EMPTY_RETURN' ? 'Issue Return Voucher' : 'Allot New Subscription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
