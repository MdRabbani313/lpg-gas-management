import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CylinderHoldingItem } from '../../types';
import { formatCurrency, formatNumber } from '../../utils/formatters';
import { exportToCSV, triggerPrint } from '../../utils/exportUtils';
import {
  BarChart3,
  Download,
  Printer,
  Calendar,
  FileSpreadsheet,
  Layers,
  ArrowRightLeft,
  Building,
  Factory,
  Clock,
  ShieldCheck,
  Flame,
  CheckCircle2
} from 'lucide-react';

export const ReportsView: React.FC = () => {
  const {
    inventory,
    variants,
    parties,
    invoices,
    transfers,
    plantContract,
    dealershipConfig,
    showToast
  } = useApp();

  const [activeReportTab, setActiveReportTab] = useState<
    'DAILY_RECON' | 'PARTY_AGING' | 'GSTR1_SUMMARY' | 'PLANT_AUDIT'
  >('DAILY_RECON');

  const handleExportCSV = () => {
    if (activeReportTab === 'DAILY_RECON') {
      const data = variants.map(v => {
        const gStock = inventory.godownStock[v.id] || { full: 0, empty: 0, defective: 0, inInspection: 0 };
        const pStock = inventory.plantStock[v.id] || { sentForRefill: 0 };
        return {
          'Variant Name': v.name,
          'Capacity (KG)': v.capacityKg,
          'Godown Full': gStock.full,
          'Godown Empty': gStock.empty,
          'Godown Defective': gStock.defective,
          'Sent to Plant': pStock.sentForRefill,
          'Total Physical Asset Count': gStock.full + gStock.empty + gStock.defective + pStock.sentForRefill
        };
      });
      exportToCSV(data, 'Daily_Reconciliation_Report');
    } else if (activeReportTab === 'PARTY_AGING') {
      const data: any[] = [];
      parties.forEach(p => {
        let totalPending = 0;
        (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).forEach(h => {
          totalPending += h.pendingEmpty;
        });
        if (totalPending > 0) {
          data.push({
            'Party Code': p.code,
            'Party Name': p.name,
            Category: p.category,
            Phone: p.phone,
            'Route Zone': p.deliveryAddress.routeZone,
            'Pending Empty Count': totalPending,
            'Security Deposit (INR)': p.securityDepositBalance,
            'Financial Dues (INR)': p.currentBalance
          });
        }
      });
      exportToCSV(data, 'Party_Empty_Aging_Report');
    } else if (activeReportTab === 'GSTR1_SUMMARY') {
      const data = invoices.map(i => ({
        'Invoice No': i.invoiceNumber,
        Date: i.invoiceDate,
        'Party Name': i.partyName,
        GSTIN: i.partyGstin || 'Unregistered',
        'Taxable (INR)': i.subtotal,
        'CGST (INR)': i.cgstTotal,
        'SGST (INR)': i.sgstTotal,
        'IGST (INR)': i.igstTotal,
        'Grand Total (INR)': i.grandTotal
      }));
      exportToCSV(data, 'GSTR1_Monthly_Sales_Summary');
    }
    showToast('Exported Report CSV', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Compliance & Auditing
            </span>
            <span className="text-xs text-slate-500 font-medium">Statutory Ledger Analysis</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Audit Reports & Compliance Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Daily physical godown stock sheet, customer cylinder aging, GSTR-1 sales tax register, and plant reconciliation.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 text-slate-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={() => triggerPrint('printable-report-area')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report Sheet</span>
          </button>
        </div>
      </div>

      {/* Report Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
        {[
          { id: 'DAILY_RECON', label: 'Daily Stock Reconciliation' },
          { id: 'PARTY_AGING', label: 'Party Empty Aging Matrix' },
          { id: 'GSTR1_SUMMARY', label: 'GSTR-1 Tax Sales Summary' },
          { id: 'PLANT_AUDIT', label: 'OMC Plant Quota Audit' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveReportTab(tab.id as any)}
            className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
              activeReportTab === tab.id
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Printable Report Sheet Content */}
      <div id="printable-report-area" className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-6">
        {/* Dealership Report Header */}
        <div className="flex items-start justify-between border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center text-white">
                <Flame className="w-3.5 h-3.5" />
              </div>
              <h2 className="text-base font-bold text-slate-900">{dealershipConfig.agencyName}</h2>
            </div>
            <p className="text-xs text-slate-500">{dealershipConfig.tagline}</p>
            <div className="text-[11px] text-slate-500 font-mono mt-1">
              GSTIN: {dealershipConfig.gstin} &bull; SAP Code: {dealershipConfig.distributorSapCode}
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs font-mono text-slate-500">Generated: {new Date().toLocaleDateString('en-IN')}</span>
            <div className="text-xs font-bold text-blue-700 mt-0.5">
              {activeReportTab.replace(/_/g, ' ')}
            </div>
          </div>
        </div>

        {/* 1. Daily Reconciliation View */}
        {activeReportTab === 'DAILY_RECON' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-600" />
              Variant-wise Physical Stock Balance Statement
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 border border-slate-200 rounded-lg">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Variant Specification</th>
                    <th className="p-3 text-center">Godown Full</th>
                    <th className="p-3 text-center">Godown Empty</th>
                    <th className="p-3 text-center">Godown Defective</th>
                    <th className="p-3 text-center">Plant Refill Transit</th>
                    <th className="p-3 text-right">Physical Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {variants.map(v => {
                    const gStock = inventory.godownStock[v.id] || { full: 0, empty: 0, defective: 0, inInspection: 0 };
                    const pStock = inventory.plantStock[v.id] || { sentForRefill: 0 };
                    const totalPhysical = gStock.full + gStock.empty + gStock.defective + pStock.sentForRefill;

                    return (
                      <tr key={v.id} className="hover:bg-slate-50/50">
                        <td className="p-3 font-semibold text-slate-900">
                          <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: v.colorCode }} />
                            <span>{v.name}</span>
                          </div>
                        </td>
                        <td className="p-3 text-center font-mono font-bold text-emerald-700">{gStock.full}</td>
                        <td className="p-3 text-center font-mono text-slate-700">{gStock.empty}</td>
                        <td className="p-3 text-center font-mono text-red-600">{gStock.defective}</td>
                        <td className="p-3 text-center font-mono text-indigo-700">{pStock.sentForRefill}</td>
                        <td className="p-3 text-right font-mono font-bold text-slate-900">{totalPhysical}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. Party Aging View */}
        {activeReportTab === 'PARTY_AGING' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              Party Cylinder Retention & Aging Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 border border-slate-200 rounded-lg">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Party Name</th>
                    <th className="p-3">Route Zone</th>
                    <th className="p-3 text-center">Unreturned Empties</th>
                    <th className="p-3 text-right">Security Deposit</th>
                    <th className="p-3 text-right">Receivable Dues</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {parties.map(p => {
                    let totalDue = 0;
                    (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).forEach(h => {
                      totalDue += h.pendingEmpty;
                    });

                    if (totalDue === 0 && p.currentBalance === 0) return null;

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="p-3">
                          <div className="font-bold text-slate-900">{p.name}</div>
                          <div className="text-[11px] text-slate-400">{p.phone}</div>
                        </td>
                        <td className="p-3 text-slate-600">{p.deliveryAddress.routeZone}</td>
                        <td className="p-3 text-center font-mono font-bold text-amber-700">{totalDue} units</td>
                        <td className="p-3 text-right font-mono font-bold text-blue-700">{formatCurrency(p.securityDepositBalance)}</td>
                        <td className="p-3 text-right font-mono font-bold text-red-600">{formatCurrency(p.currentBalance)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. GSTR-1 Summary View */}
        {activeReportTab === 'GSTR1_SUMMARY' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-blue-600" />
              GSTR-1 Monthly Tax Register
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 font-medium">Total Taxable Turnover</span>
                <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                  {formatCurrency(invoices.reduce((sum, i) => sum + i.subtotal, 0))}
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 font-medium">CGST (Intra-state)</span>
                <div className="text-base font-bold font-mono text-indigo-700 mt-0.5">
                  {formatCurrency(invoices.reduce((sum, i) => sum + i.cgstTotal, 0))}
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 font-medium">SGST (Intra-state)</span>
                <div className="text-base font-bold font-mono text-indigo-700 mt-0.5">
                  {formatCurrency(invoices.reduce((sum, i) => sum + i.sgstTotal, 0))}
                </div>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <span className="text-[11px] text-slate-500 font-medium">IGST (Inter-state)</span>
                <div className="text-base font-bold font-mono text-indigo-700 mt-0.5">
                  {formatCurrency(invoices.reduce((sum, i) => sum + i.igstTotal, 0))}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700 border border-slate-200 rounded-lg">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="p-3">Invoice #</th>
                    <th className="p-3">Party Name & GSTIN</th>
                    <th className="p-3 text-right">Taxable</th>
                    <th className="p-3 text-right">CGST</th>
                    <th className="p-3 text-right">SGST</th>
                    <th className="p-3 text-right">Grand Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {invoices.map(inv => (
                    <tr key={inv.id} className="hover:bg-slate-50/50">
                      <td className="p-3 font-mono font-bold text-blue-700">{inv.invoiceNumber}</td>
                      <td className="p-3">
                        <div className="font-semibold text-slate-900">{inv.partyName}</div>
                        <div className="text-[10px] font-mono text-slate-400">{inv.partyGstin || 'Unregistered'}</div>
                      </td>
                      <td className="p-3 text-right font-mono text-slate-800">{formatCurrency(inv.subtotal)}</td>
                      <td className="p-3 text-right font-mono text-indigo-700">{formatCurrency(inv.cgstTotal)}</td>
                      <td className="p-3 text-right font-mono text-indigo-700">{formatCurrency(inv.sgstTotal)}</td>
                      <td className="p-3 text-right font-mono font-bold text-slate-900">{formatCurrency(inv.grandTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 4. Plant Audit View */}
        {activeReportTab === 'PLANT_AUDIT' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Factory className="w-4 h-4 text-blue-600" />
              OMC Bottling Plant Sanctioned Quota Audit
            </h3>

            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <span className="text-slate-500 font-medium">Sanctioned Quota:</span>
                  <div className="text-base font-bold font-mono text-slate-900 mt-0.5">{plantContract.contractedCylinderQuota} units</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">In Market Circulation:</span>
                  <div className="text-base font-bold font-mono text-blue-700 mt-0.5">{plantContract.activeCylindersInCirculation} units</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Pending Refill at Plant:</span>
                  <div className="text-base font-bold font-mono text-indigo-700 mt-0.5">{plantContract.plantRefillPending} units</div>
                </div>
                <div>
                  <span className="text-slate-500 font-medium">Security Paid to Plant:</span>
                  <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">{formatCurrency(plantContract.totalSecurityPaidToPlant)}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
