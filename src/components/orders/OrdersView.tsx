import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import { formatCurrency, generateWhatsAppLink } from '../../utils/formatters';
import { exportToCSV } from '../../utils/exportUtils';
import confetti from 'canvas-confetti';
import {
  ShoppingCart,
  Plus,
  Truck,
  CheckCircle,
  Clock,
  Send,
  FileText,
  DollarSign,
  Receipt,
  X,
  AlertTriangle,
  Download,
  RotateCcw,
  UserCheck
} from 'lucide-react';

interface OrdersViewProps {
  onOpenNewOrderModal: () => void;
}

export const OrdersView: React.FC<OrdersViewProps> = ({ onOpenNewOrderModal }) => {
  const {
    orders,
    vehicles,
    dealershipConfig,
    executeDelivery,
    generateInvoice,
    updateOrderStatus,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<string>('ALL');
  const [selectedOrderForDelivery, setSelectedOrderForDelivery] = useState<Order | null>(null);

  // Delivery Modal state
  const [deliveredFullCounts, setDeliveredFullCounts] = useState<Record<string, number>>({});
  const [emptyCollectedCounts, setEmptyCollectedCounts] = useState<Record<string, number>>({});
  const [defectiveCounts, setDefectiveCounts] = useState<Record<string, number>>({});
  const [recipientName, setRecipientName] = useState('');
  const [signatureNote, setSignatureNote] = useState('');
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMode, setPaymentMode] = useState<Order['paymentMode']>('UPI');
  const [generateInvoiceNow, setGenerateInvoiceNow] = useState(true);

  const handleOpenDeliveryModal = (order: Order) => {
    setSelectedOrderForDelivery(order);

    const initialDelivered: Record<string, number> = {};
    const initialEmpty: Record<string, number> = {};
    const initialDef: Record<string, number> = {};

    order.items.forEach(it => {
      initialDelivered[it.variantId] = it.quantity;
      initialEmpty[it.variantId] = it.quantity; // Default like-for-like
      initialDef[it.variantId] = 0;
    });

    setDeliveredFullCounts(initialDelivered);
    setEmptyCollectedCounts(initialEmpty);
    setDefectiveCounts(initialDef);
    setRecipientName('');
    setSignatureNote('Physical gate delivery confirmed');
    setPaymentAmount(order.grandTotal);
    setPaymentMode('UPI');
    setGenerateInvoiceNow(true);
  };

  const handleConfirmDelivery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderForDelivery) return;

    if (!recipientName) {
      showToast('Recipient name is required', 'error');
      return;
    }

    executeDelivery({
      orderId: selectedOrderForDelivery.id,
      deliveredFull: deliveredFullCounts,
      emptyCollected: emptyCollectedCounts,
      defectiveCollected: defectiveCounts,
      recipientName,
      recipientSignatureNote: signatureNote,
      paymentCollected: Number(paymentAmount) || 0,
      paymentMode: paymentMode || 'CASH',
      generateInvoiceImmediate: generateInvoiceNow
    });

    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });

    setSelectedOrderForDelivery(null);
  };

  const handleExportOrdersCSV = () => {
    const exportData = orders.map(o => ({
      'Order Number': o.orderNumber,
      'Party Name': o.partyName,
      'Order Date': o.orderDate,
      'Delivery Date': o.expectedDeliveryDate,
      Status: o.status,
      Items: o.items.map(i => `${i.variantName} x ${i.quantity}`).join('; '),
      'Subtotal (INR)': o.subtotal,
      'Tax (INR)': o.totalTax,
      'Grand Total (INR)': o.grandTotal,
      'Assigned Vehicle': o.assignedDriverName || 'Unassigned',
      'Payment Status': o.paymentStatus,
      'Paid Amount': o.paidAmount
    }));

    exportToCSV(exportData, 'LPG_Orders_Register');
    showToast('Exported Orders Register CSV', 'success');
  };

  const filteredOrders = orders.filter(o => {
    if (activeTab === 'ALL') return true;
    return o.status === activeTab;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Dispatch & Fulfillment
            </span>
            <span className="text-xs text-slate-500 font-medium">Refill Pipeline Master</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <ShoppingCart className="w-6 h-6 text-blue-600" />
            Orders & Delivery Dispatch Pipeline
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Refill requests, vehicle dispatch assignment, and spot cylinder exchange on delivery.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportOrdersCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export Orders</span>
          </button>
          <button
            onClick={onOpenNewOrderModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Create Refill Order</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'ALL', label: 'All Orders', count: orders.length },
          { id: 'PENDING', label: 'Pending Dispatch', count: orders.filter(o => o.status === 'PENDING').length },
          { id: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', count: orders.filter(o => o.status === 'OUT_FOR_DELIVERY').length },
          { id: 'DELIVERED', label: 'Delivered & Settled', count: orders.filter(o => o.status === 'DELIVERED').length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors flex items-center gap-2 ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                activeTab === tab.id ? 'bg-blue-800 text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-slate-400 text-xs shadow-xs">
            No orders found in this status category.
          </div>
        ) : (
          filteredOrders.map(order => {
            const isDelivered = order.status === 'DELIVERED';
            const isOut = order.status === 'OUT_FOR_DELIVERY';

            return (
              <div
                key={order.id}
                className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Order Details */}
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono font-bold text-sm text-blue-700">{order.orderNumber}</span>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded ${
                        isDelivered
                          ? 'bg-green-100 text-green-700'
                          : isOut
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    <span className="text-xs text-slate-500 font-medium">&bull; {order.orderDate}</span>
                  </div>

                  <h3 className="font-bold text-base text-slate-900">{order.partyName}</h3>
                  <p className="text-xs text-slate-500">{order.partyAddress}</p>

                  <div className="flex flex-wrap gap-2 mt-2">
                    {order.items.map((it, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 text-slate-800 text-xs border border-slate-200 font-mono"
                      >
                        <strong className="text-blue-700">{it.quantity}x</strong> {it.variantName}
                      </span>
                    ))}
                  </div>

                  {order.assignedDriverName && (
                    <div className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                      <Truck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Assigned Vehicle: <strong className="text-slate-800">{order.assignedDriverName}</strong></span>
                    </div>
                  )}
                </div>

                {/* Amount & Actions */}
                <div className="flex flex-col md:items-end justify-between gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <div className="text-left md:text-right font-mono">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Bill Amount</span>
                    <div className="text-lg font-bold text-slate-900">{formatCurrency(order.grandTotal)}</div>
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded inline-block mt-0.5 ${
                        order.paymentStatus === 'PAID'
                          ? 'bg-green-100 text-green-700'
                          : order.paymentStatus === 'PARTIALLY_PAID'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {order.paymentStatus} ({formatCurrency(order.paidAmount)} paid)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {order.status === 'PENDING' && (
                      <button
                        onClick={() => updateOrderStatus(order.id, 'OUT_FOR_DELIVERY')}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Dispatch</span>
                      </button>
                    )}

                    {order.status === 'OUT_FOR_DELIVERY' && (
                      <button
                        onClick={() => handleOpenDeliveryModal(order)}
                        className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Complete Delivery</span>
                      </button>
                    )}

                    {isDelivered && !order.invoiceId && (
                      <button
                        onClick={() => generateInvoice(order.id)}
                        className="flex items-center gap-1 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>Generate Invoice</span>
                      </button>
                    )}

                    {order.partyPhone && (
                      <a
                        href={generateWhatsAppLink({
                          phone: order.partyPhone,
                          partyName: order.partyName,
                          agencyName: dealershipConfig.agencyName,
                          orderNumber: order.orderNumber,
                          type: 'DELIVERY_CONFIRMATION'
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200"
                        title="Send WhatsApp Update"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Complete Delivery & Spot Empty Exchange Modal */}
      {selectedOrderForDelivery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-600" />
                  Complete Delivery & Cylinder Swap
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Order: <span className="font-mono text-blue-700 font-bold">{selectedOrderForDelivery.orderNumber}</span> ({selectedOrderForDelivery.partyName})
                </p>
              </div>
              <button
                onClick={() => setSelectedOrderForDelivery(null)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmDelivery} className="space-y-4 mt-4 text-xs">
              {/* Cylinder Exchange inputs for each variant */}
              <div className="space-y-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                <span className="font-bold text-slate-900 block">Spot Cylinder Exchange Record</span>
                {selectedOrderForDelivery.items.map(it => (
                  <div key={it.variantId} className="p-3 bg-white rounded-md border border-slate-200 space-y-2">
                    <div className="font-semibold text-slate-900">{it.variantName}</div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold uppercase block mb-0.5">Full Delivered</label>
                        <input
                          type="number"
                          min={0}
                          value={deliveredFullCounts[it.variantId] || 0}
                          onChange={e =>
                            setDeliveredFullCounts({
                              ...deliveredFullCounts,
                              [it.variantId]: Number(e.target.value)
                            })
                          }
                          className="w-full p-2 rounded-md bg-slate-50 border border-slate-300 text-emerald-700 font-mono font-bold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold uppercase block mb-0.5">Empties Collected</label>
                        <input
                          type="number"
                          min={0}
                          value={emptyCollectedCounts[it.variantId] || 0}
                          onChange={e =>
                            setEmptyCollectedCounts({
                              ...emptyCollectedCounts,
                              [it.variantId]: Number(e.target.value)
                            })
                          }
                          className="w-full p-2 rounded-md bg-slate-50 border border-slate-300 text-amber-600 font-mono font-bold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-slate-500 font-bold uppercase block mb-0.5">Defective / Damaged</label>
                        <input
                          type="number"
                          min={0}
                          value={defectiveCounts[it.variantId] || 0}
                          onChange={e =>
                            setDefectiveCounts({
                              ...defectiveCounts,
                              [it.variantId]: Number(e.target.value)
                            })
                          }
                          className="w-full p-2 rounded-md bg-slate-50 border border-slate-300 text-red-600 font-mono font-bold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recipient & Payment info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Recipient Person Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Store Manager Ramesh"
                    value={recipientName}
                    onChange={e => setRecipientName(e.target.value)}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Challan / Signature Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Signed on paper challan #9912"
                    value={signatureNote}
                    onChange={e => setSignatureNote(e.target.value)}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Payment Collected Now (₹)</label>
                  <input
                    type="number"
                    value={paymentAmount}
                    onChange={e => setPaymentAmount(Number(e.target.value))}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                  <span className="text-[10px] text-slate-400">Order Grand Total: {formatCurrency(selectedOrderForDelivery.grandTotal)}</span>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={e => setPaymentMode(e.target.value as Order['paymentMode'])}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="UPI">UPI / QR Code</option>
                    <option value="CASH">Cash</option>
                    <option value="NEFT">Bank Transfer (NEFT/RTGS)</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="CREDIT">On Credit (Zero Advance)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  id="genInv"
                  checked={generateInvoiceNow}
                  onChange={e => setGenerateInvoiceNow(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-0"
                />
                <label htmlFor="genInv" className="text-slate-700 text-xs select-none">
                  Automatically generate compliant <strong>GST Tax Invoice</strong> immediately
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedOrderForDelivery(null)}
                  className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                >
                  Confirm Delivery & Update Stocks
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
