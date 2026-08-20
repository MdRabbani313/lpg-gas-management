import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Invoice } from '../../types';
import { formatCurrency, formatDate, generateWhatsAppLink } from '../../utils/formatters';
import { exportToCSV, triggerPrint } from '../../utils/exportUtils';
import {
  Receipt,
  FileText,
  Printer,
  Send,
  Download,
  DollarSign,
  Search,
  CheckCircle,
  Clock,
  Building,
  Flame,
  X,
  CreditCard,
  QrCode
} from 'lucide-react';

export const BillingInvoicesView: React.FC = () => {
  const {
    invoices,
    dealershipConfig,
    recordInvoicePayment,
    showToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);

  // Payment form state
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMode, setPayMode] = useState<'UPI' | 'CASH' | 'NEFT' | 'CHEQUE'>('UPI');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');

  const handleOpenPayment = (inv: Invoice) => {
    setPaymentModalInvoice(inv);
    setPayAmount(inv.balanceAmount);
    setPayMode('UPI');
    setPayRef(`UPI-REF-${Date.now().toString().slice(-6)}`);
    setPayNotes('Settlement of outstanding invoice balance');
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;

    if (payAmount <= 0) {
      showToast('Payment amount must be greater than 0', 'error');
      return;
    }

    recordInvoicePayment(paymentModalInvoice.id, {
      amount: Number(payAmount),
      mode: payMode,
      referenceNo: payRef,
      notes: payNotes
    });

    setPaymentModalInvoice(null);
  };

  const handleExportInvoicesCSV = () => {
    const exportData = invoices.map(i => ({
      'Invoice Number': i.invoiceNumber,
      Date: i.invoiceDate,
      'Due Date': i.dueDate,
      'Party Name': i.partyName,
      'Party GSTIN': i.partyGstin || 'Unregistered',
      'Place of Supply': i.placeOfSupply,
      'Taxable Subtotal (INR)': i.subtotal,
      'CGST (INR)': i.cgstTotal,
      'SGST (INR)': i.sgstTotal,
      'IGST (INR)': i.igstTotal,
      'Total Tax (INR)': i.totalTax,
      'Grand Total (INR)': i.grandTotal,
      'Paid (INR)': i.paidAmount,
      'Balance (INR)': i.balanceAmount,
      Status: i.status
    }));

    exportToCSV(exportData, 'LPG_GST_Invoices_Register');
    showToast('Exported GST Invoices Register', 'success');
  };

  const filteredInvoices = invoices.filter(inv => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (inv.partyGstin && inv.partyGstin.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Financial Records
            </span>
            <span className="text-xs text-slate-500 font-medium">Statutory Invoicing</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-blue-600" />
            GST Tax Invoices & Billing Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Compliant Indian GST billing, HSN tax summary, cylinder exchange notes, and 1-click WhatsApp sharing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportInvoicesCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export GSTR-1 CSV</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Billed Revenue</span>
          <div className="text-xl font-bold text-slate-900 font-mono mt-1">
            {formatCurrency(invoices.reduce((sum, i) => sum + i.grandTotal, 0))}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Tax Collected (GST)</span>
          <div className="text-xl font-bold text-indigo-700 font-mono mt-1">
            {formatCurrency(invoices.reduce((sum, i) => sum + i.totalTax, 0))}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Collections Received</span>
          <div className="text-xl font-bold text-emerald-700 font-mono mt-1">
            {formatCurrency(invoices.reduce((sum, i) => sum + i.paidAmount, 0))}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Outstanding Receivables</span>
          <div className="text-xl font-bold text-rose-700 font-mono mt-1">
            {formatCurrency(invoices.reduce((sum, i) => sum + i.balanceAmount, 0))}
          </div>
        </div>
      </div>

      {/* Search & Status Filter */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search invoice number, party or GSTIN..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-700 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            <option value="ALL">All Payment Statuses</option>
            <option value="ISSUED">Unpaid / Issued</option>
            <option value="PARTIALLY_PAID">Partially Paid</option>
            <option value="PAID">Fully Paid</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Invoice # & Date</th>
                <th className="px-4 py-3">Party & GSTIN</th>
                <th className="px-4 py-3 text-right">Taxable</th>
                <th className="px-4 py-3 text-right">GST Tax</th>
                <th className="px-4 py-3 text-right">Grand Total</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map(inv => (
                <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono">
                    <div className="font-bold text-blue-700">{inv.invoiceNumber}</div>
                    <div className="text-[11px] text-slate-500 font-sans">{formatDate(inv.invoiceDate)}</div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="font-bold text-slate-900">{inv.partyName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {inv.partyGstin ? `GSTIN: ${inv.partyGstin}` : 'Unregistered'}
                    </div>
                  </td>

                  <td className="px-4 py-3 text-right font-mono text-slate-800">
                    {formatCurrency(inv.subtotal)}
                  </td>

                  <td className="px-4 py-3 text-right font-mono text-indigo-700">
                    {formatCurrency(inv.totalTax)}
                  </td>

                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    {formatCurrency(inv.grandTotal)}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-green-100 text-green-700'
                          : inv.status === 'PARTIALLY_PAID'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {inv.status}
                    </span>
                    {inv.balanceAmount > 0 && (
                      <div className="text-[10px] text-red-600 font-mono font-bold mt-0.5">
                        Due: {formatCurrency(inv.balanceAmount)}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
                        title="View Official GST Invoice"
                      >
                        <FileText className="w-3.5 h-3.5 text-blue-600" />
                      </button>

                      {inv.balanceAmount > 0 && (
                        <button
                          onClick={() => handleOpenPayment(inv)}
                          className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200"
                          title="Record Payment"
                        >
                          <DollarSign className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <a
                        href={generateWhatsAppLink({
                          phone: '9871000000',
                          partyName: inv.partyName,
                          agencyName: dealershipConfig.agencyName,
                          invoiceNumber: inv.invoiceNumber,
                          amount: inv.grandTotal,
                          type: 'INVOICE'
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-md bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200"
                        title="Send WhatsApp Invoice Link"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Indian GST Tax Invoice View & Print Modal */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-3xl max-h-[95vh] overflow-y-auto shadow-2xl p-6 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-bold text-slate-900">GST Tax Invoice Preview</h2>
              </div>
              <button
                onClick={() => setSelectedInvoice(null)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Printable Tax Invoice Container */}
            <div
              id="gst-invoice-print"
              className="p-6 bg-white text-slate-900 rounded-md my-4 text-xs space-y-4 border border-slate-200 shadow-xs"
            >
              {/* Header */}
              <div className="flex justify-between items-start border-b-2 border-slate-900 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">
                      <Flame className="w-4 h-4" />
                    </div>
                    <h2 className="text-base font-black text-slate-900 tracking-tight">
                      {dealershipConfig.agencyName}
                    </h2>
                  </div>
                  <p className="text-[11px] text-slate-700 font-semibold">{dealershipConfig.tagline}</p>
                  <p className="text-[11px] text-slate-600">{dealershipConfig.address}, {dealershipConfig.city}, {dealershipConfig.state} - {dealershipConfig.pincode}</p>
                  <div className="text-[11px] font-mono text-slate-800 font-semibold mt-1">
                    GSTIN: <strong>{dealershipConfig.gstin}</strong> | PAN: <strong>{dealershipConfig.pan}</strong> | SAP: <strong>{dealershipConfig.distributorSapCode}</strong>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-3 py-1 bg-slate-900 text-white font-bold text-xs uppercase tracking-widest inline-block mb-1">
                    TAX INVOICE
                  </span>
                  <div className="font-mono font-bold text-sm text-slate-900">{selectedInvoice.invoiceNumber}</div>
                  <div className="text-[11px] text-slate-600">Date: <strong>{formatDate(selectedInvoice.invoiceDate)}</strong></div>
                  <div className="text-[11px] text-slate-600">Due Date: <strong>{formatDate(selectedInvoice.dueDate)}</strong></div>
                </div>
              </div>

              {/* Billed To / Shipped To */}
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded border border-slate-200">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Details of Receiver (Billed To)</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{selectedInvoice.partyName}</div>
                  <p className="text-[11px] text-slate-700 mt-0.5">{selectedInvoice.partyAddress}</p>
                  <div className="text-[11px] font-mono mt-1">
                    GSTIN: <strong className="text-slate-900">{selectedInvoice.partyGstin || 'Unregistered Consumer'}</strong>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Dispatch & Supply Info</span>
                  <div className="text-[11px] text-slate-800 mt-1">
                    Place of Supply: <strong>{selectedInvoice.placeOfSupply}</strong>
                  </div>
                  <div className="text-[11px] text-slate-800">
                    Reverse Charge (RCM): <strong>{selectedInvoice.isReverseCharge ? 'Yes' : 'No'}</strong>
                  </div>
                  {selectedInvoice.vehicleNumber && (
                    <div className="text-[11px] text-slate-800">
                      Vehicle No: <strong>{selectedInvoice.vehicleNumber}</strong>
                    </div>
                  )}
                  <div className="text-[11px] text-slate-800">
                    Order Ref: <strong>{selectedInvoice.orderId}</strong>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full text-left text-xs border border-slate-300">
                <thead className="bg-slate-100 text-slate-800 font-bold border-b border-slate-300 text-[10px] uppercase">
                  <tr>
                    <th className="p-2 border-r border-slate-300">#</th>
                    <th className="p-2 border-r border-slate-300">Description of Goods</th>
                    <th className="p-2 border-r border-slate-300">HSN Code</th>
                    <th className="p-2 border-r border-slate-300 text-center">Qty</th>
                    <th className="p-2 border-r border-slate-300 text-right">Rate (₹)</th>
                    <th className="p-2 border-r border-slate-300 text-right">Taxable (₹)</th>
                    <th className="p-2 border-r border-slate-300 text-right">GST %</th>
                    <th className="p-2 text-right">Total (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedInvoice.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="p-2 border-r border-slate-200 text-slate-500">{idx + 1}</td>
                      <td className="p-2 border-r border-slate-200 font-semibold text-slate-900">{it.variantName}</td>
                      <td className="p-2 border-r border-slate-200 font-mono text-slate-700">27111200</td>
                      <td className="p-2 border-r border-slate-200 text-center font-mono font-bold">{it.quantity}</td>
                      <td className="p-2 border-r border-slate-200 text-right font-mono">{it.unitPrice.toFixed(2)}</td>
                      <td className="p-2 border-r border-slate-200 text-right font-mono">{it.taxableAmount.toFixed(2)}</td>
                      <td className="p-2 border-r border-slate-200 text-right font-mono">{it.gstRate}%</td>
                      <td className="p-2 text-right font-mono font-bold">{it.totalAmount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Tax Summary & Totals */}
              <div className="grid grid-cols-2 gap-4">
                {/* Cylinder Exchange Manifest */}
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-[11px] space-y-1">
                  <span className="font-bold text-slate-800 block text-[10px] uppercase">Cylinder Exchange Manifest</span>
                  {selectedInvoice.cylinderExchangeSummary.map((ces, idx) => (
                    <div key={idx} className="font-mono text-slate-700">
                      &bull; {ces.variantName}: Delivered <strong>{ces.deliveredFull} Full</strong> | Collected <strong>{ces.collectedEmpty} Empty</strong> | Net Party Balance: <strong>{ces.netOutstandingPartyBalance}</strong>
                    </div>
                  ))}
                </div>

                {/* Calculation Totals */}
                <div className="space-y-1 font-mono text-xs text-right">
                  <div className="flex justify-between py-0.5 border-b border-slate-200">
                    <span className="text-slate-600">Taxable Value:</span>
                    <strong className="text-slate-900">{formatCurrency(selectedInvoice.subtotal)}</strong>
                  </div>
                  {selectedInvoice.cgstTotal > 0 && (
                    <div className="flex justify-between py-0.5">
                      <span className="text-slate-600">CGST Amount:</span>
                      <span className="text-slate-800">{formatCurrency(selectedInvoice.cgstTotal)}</span>
                    </div>
                  )}
                  {selectedInvoice.sgstTotal > 0 && (
                    <div className="flex justify-between py-0.5">
                      <span className="text-slate-600">SGST Amount:</span>
                      <span className="text-slate-800">{formatCurrency(selectedInvoice.sgstTotal)}</span>
                    </div>
                  )}
                  {selectedInvoice.igstTotal > 0 && (
                    <div className="flex justify-between py-0.5">
                      <span className="text-slate-600">IGST Amount:</span>
                      <span className="text-slate-800">{formatCurrency(selectedInvoice.igstTotal)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1 border-t-2 border-slate-900 text-sm font-bold">
                    <span>Invoice Grand Total:</span>
                    <span>{formatCurrency(selectedInvoice.grandTotal)}</span>
                  </div>
                </div>
              </div>

              {/* Bank & Signatory Footer */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-300 text-[10px]">
                <div>
                  <span className="font-bold text-slate-800 block uppercase">Bank & Payment Details</span>
                  <p className="text-slate-700">Bank: <strong>{dealershipConfig.bankDetails.bankName}</strong></p>
                  <p className="text-slate-700">A/C No: <strong>{dealershipConfig.bankDetails.accountNumber}</strong></p>
                  <p className="text-slate-700">IFSC: <strong>{dealershipConfig.bankDetails.ifscCode}</strong></p>
                  <p className="text-slate-700">UPI VPA: <strong>{dealershipConfig.bankDetails.upiId}</strong></p>
                </div>

                <div className="text-right flex flex-col justify-between">
                  <span className="font-bold text-slate-800 uppercase">For {dealershipConfig.agencyName}</span>
                  <div className="h-10" />
                  <span className="text-slate-600 border-t border-slate-300 pt-1">Authorized Signatory / Seal</span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => triggerPrint('gst-invoice-print')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
              >
                <Printer className="w-4 h-4" />
                <span>Print Tax Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {paymentModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md shadow-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Record Invoice Payment</h2>
              <button
                onClick={() => setPaymentModalInvoice(null)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRecordPayment} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Payment Amount (₹) *</label>
                <input
                  type="number"
                  required
                  value={payAmount}
                  max={paymentModalInvoice.balanceAmount}
                  onChange={e => setPayAmount(Number(e.target.value))}
                  className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
                <span className="text-[10px] text-slate-400">
                  Current Due: {formatCurrency(paymentModalInvoice.balanceAmount)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Mode of Payment</label>
                  <select
                    value={payMode}
                    onChange={e => setPayMode(e.target.value as any)}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="UPI">UPI / QR Code</option>
                    <option value="CASH">Cash</option>
                    <option value="NEFT">Bank Transfer (NEFT/RTGS)</option>
                    <option value="CHEQUE">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Reference / Transaction ID</label>
                  <input
                    type="text"
                    value={payRef}
                    onChange={e => setPayRef(e.target.value)}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Remarks / Receipt Note</label>
                <input
                  type="text"
                  value={payNotes}
                  onChange={e => setPayNotes(e.target.value)}
                  className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentModalInvoice(null)}
                  className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs"
                >
                  Confirm & Update Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
