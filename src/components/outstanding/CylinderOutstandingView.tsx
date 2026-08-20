import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CylinderHoldingItem } from '../../types';
import { formatCurrency, formatNumber, generateWhatsAppLink } from '../../utils/formatters';
import { exportToCSV } from '../../utils/exportUtils';
import {
  ArrowRightLeft,
  RotateCcw,
  Send,
  Download,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Building2,
  Factory,
  PlusCircle,
  FileText,
  Search,
  CheckCircle2,
  Flame
} from 'lucide-react';

interface CylinderOutstandingViewProps {
  onOpenExchangeModal: () => void;
}

export const CylinderOutstandingView: React.FC<CylinderOutstandingViewProps> = ({ onOpenExchangeModal }) => {
  const {
    parties,
    variants,
    ledger,
    plantContract,
    dealershipConfig,
    showToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedVariantFilter, setSelectedVariantFilter] = useState<string>('ALL');

  const handleExportOutstandingCSV = () => {
    const exportData: Record<string, unknown>[] = [];
    parties.forEach(p => {
      variants.forEach(v => {
        const h = p.cylinderHoldings?.[v.id];
        if (h && (h.issuedFull > 0 || h.pendingEmpty > 0 || h.securityHeld > 0)) {
          exportData.push({
            'Party Code': p.code,
            'Party Name': p.name,
            'Contact Phone': p.phone,
            'Route Zone': p.deliveryAddress.routeZone,
            'Cylinder Variant': v.name,
            'Full in Possession': h.issuedFull,
            'Due Empties to Return': h.pendingEmpty,
            'Security Deposit Held (INR)': h.securityHeld,
            'Monetary Balance (INR)': p.currentBalance
          });
        }
      });
    });

    exportToCSV(exportData, 'LPG_Party_Cylinder_Outstanding');
    showToast('Exported Cylinder Outstanding report', 'success');
  };

  // Filter parties that have any cylinder holdings
  const partiesWithHoldings = parties.filter(party => {
    const matchesSearch =
      party.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      party.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      party.phone.includes(searchTerm);

    const totalDue = (Object.values(party.cylinderHoldings || {}) as CylinderHoldingItem[]).reduce((acc, h) => acc + h.pendingEmpty, 0);
    return matchesSearch && totalDue > 0;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Asset Tracking
            </span>
            <span className="text-xs text-slate-500 font-medium">Cylinder Exchange Ledger</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <ArrowRightLeft className="w-6 h-6 text-blue-600" />
            Cylinder Outstanding & Exchange Ledger
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Track customer empty cylinder returns, security deposit balances, and OMC plant contract allocations.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportOutstandingCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export Aging Report</span>
          </button>
          <button
            onClick={onOpenExchangeModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Record Empty Return / Subscription</span>
          </button>
        </div>
      </div>

      {/* OMC Plant Contract Allocation Monitor */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-md bg-purple-50 text-purple-700 border border-purple-200">
              <Factory className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                OMC Plant Contract Quota Allocation ({plantContract.omcName.slice(0, 30)})
              </h3>
              <p className="text-xs text-slate-500">SAP Contract: {plantContract.sapContractNumber}</p>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200">
            Audit Compliant
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Total Dealership Quota</span>
            <div className="text-xl font-bold font-mono text-slate-900 mt-1">
              {formatNumber(plantContract.contractedCylinderQuota)} <span className="text-xs font-normal text-slate-500">units</span>
            </div>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Active Market Circulation</span>
            <div className="text-xl font-bold font-mono text-blue-700 mt-1">
              {formatNumber(plantContract.activeCylindersInCirculation)} <span className="text-xs font-normal text-slate-500">units</span>
            </div>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Pending at Bottling Plant</span>
            <div className="text-xl font-bold font-mono text-purple-700 mt-1">
              {formatNumber(plantContract.plantRefillPending)} <span className="text-xs font-normal text-slate-500">units</span>
            </div>
          </div>
          <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <span className="text-slate-500 font-medium">Buffer Allocation Available</span>
            <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
              {formatNumber(plantContract.contractedCylinderQuota - (plantContract.activeCylindersInCirculation + plantContract.plantRefillPending))} <span className="text-xs font-normal text-slate-500">units</span>
            </div>
          </div>
        </div>
      </div>

      {/* Party Outstanding Empties Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter party name or phone..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:outline-none focus:ring-1 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>

          <div className="text-xs text-slate-600 font-medium">
            Showing <strong className="text-amber-700">{partiesWithHoldings.length}</strong> clients with pending empty cylinders
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Client / Party</th>
                <th className="px-4 py-3">Variant Breakdown (Due Empties)</th>
                <th className="px-4 py-3 text-center">Total Due Empties</th>
                <th className="px-4 py-3 text-right">Security Deposit Held</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {partiesWithHoldings.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-400">
                    No parties currently have unreturned empty cylinders!
                  </td>
                </tr>
              ) : (
                partiesWithHoldings.map(party => {
                  let totalPendingEmpties = 0;
                  const holdingDetails: { variantName: string; pending: number; full: number }[] = [];

                  variants.forEach(v => {
                    const h = party.cylinderHoldings?.[v.id];
                    if (h && h.pendingEmpty > 0) {
                      totalPendingEmpties += h.pendingEmpty;
                      holdingDetails.push({
                        variantName: v.name,
                        pending: h.pendingEmpty,
                        full: h.issuedFull
                      });
                    }
                  });

                  return (
                    <tr key={party.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{party.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-2 mt-0.5">
                          <span className="text-blue-700 font-bold">{party.code}</span>
                          <span>&bull; {party.phone}</span>
                        </div>
                        <div className="text-[11px] text-slate-400">{party.deliveryAddress.routeZone}</div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="space-y-1">
                          {holdingDetails.map((hd, idx) => (
                            <div key={idx} className="font-mono text-slate-700">
                              <span className="font-bold text-amber-700">{hd.pending} due</span> &bull; {hd.variantName}
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <ArrowRightLeft className="w-3.5 h-3.5" />
                          {totalPendingEmpties} units
                        </span>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-blue-700">
                        {formatCurrency(party.securityDepositBalance)}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <a
                          href={generateWhatsAppLink({
                            phone: party.phone,
                            partyName: party.name,
                            agencyName: dealershipConfig.agencyName,
                            emptyDue: totalPendingEmpties,
                            type: 'EMPTY_REMINDER'
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
                        >
                          <Send className="w-3 h-3" />
                          <span>WhatsApp Reminder</span>
                        </a>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Historical Movement Ledger */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" />
              Full Cylinder Exchange & Subscription Ledger Log
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Chronological audit log of all delivered fulls and collected empties.</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Date & Ref</th>
                <th className="px-4 py-3">Party Name</th>
                <th className="px-4 py-3">Variant</th>
                <th className="px-4 py-3 text-center">Delivered Full</th>
                <th className="px-4 py-3 text-center">Collected Empty</th>
                <th className="px-4 py-3 text-right">Net Party Due</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ledger.map(entry => (
                <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono">
                    <div className="text-slate-900">{entry.date}</div>
                    <div className="text-[10px] text-blue-700 font-bold">{entry.referenceId}</div>
                  </td>

                  <td className="px-4 py-3 font-semibold text-slate-900">{entry.partyName}</td>
                  <td className="px-4 py-3 text-slate-700">{entry.variantName}</td>

                  <td className="px-4 py-3 text-center font-mono font-bold text-emerald-700">
                    {entry.deliveredFull > 0 ? `+${entry.deliveredFull}` : '-'}
                  </td>

                  <td className="px-4 py-3 text-center font-mono font-bold text-amber-700">
                    {entry.receivedEmpty > 0 ? `-${entry.receivedEmpty}` : '-'}
                  </td>

                  <td className="px-4 py-3 text-right font-mono font-bold text-slate-900">
                    {entry.runningEmptyBalance} units
                  </td>

                  <td className="px-4 py-3 text-[11px] text-slate-500 max-w-xs truncate">
                    {entry.notes || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
