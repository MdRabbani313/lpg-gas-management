import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Party, CylinderHoldingItem } from '../../types';
import { formatCurrency, formatNumber, generateWhatsAppLink } from '../../utils/formatters';
import { exportToCSV } from '../../utils/exportUtils';
import {
  Users,
  Search,
  Plus,
  Filter,
  Download,
  Upload,
  Phone,
  Mail,
  MapPin,
  Building,
  ShieldCheck,
  ArrowRightLeft,
  DollarSign,
  Send,
  Edit2,
  Trash2,
  X,
  FileText,
  AlertTriangle,
  Flame
} from 'lucide-react';

export const PartyDirectoryView: React.FC = () => {
  const {
    parties,
    variants,
    vehicles,
    dealershipConfig,
    currentUser,
    ledger,
    addParty,
    updateParty,
    deleteParty,
    showToast
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedStage, setSelectedStage] = useState<string>('ALL');
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingParty, setEditingParty] = useState<Party | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    tradeName: '',
    category: 'COMMERCIAL' as Party['category'],
    stage: 'ACTIVE' as Party['stage'],
    contactPerson: '',
    phone: '',
    email: '',
    gstin: '',
    pan: '',
    billingLine1: '',
    billingCity: 'New Delhi',
    billingState: 'Delhi',
    billingPincode: '110020',
    billingStateCode: '07',
    deliveryLine1: '',
    deliveryCity: 'New Delhi',
    deliveryState: 'Delhi',
    deliveryPincode: '110020',
    deliveryRouteZone: 'South Delhi Commercial Cluster',
    assignedVehicleId: '',
    creditLimit: 50000,
    contractLimit: 20,
    notes: ''
  });

  const handleOpenAddModal = () => {
    setEditingParty(null);
    setFormData({
      name: '',
      tradeName: '',
      category: 'COMMERCIAL',
      stage: 'ACTIVE',
      contactPerson: '',
      phone: '',
      email: '',
      gstin: '',
      pan: '',
      billingLine1: '',
      billingCity: dealershipConfig.city,
      billingState: dealershipConfig.state,
      billingPincode: dealershipConfig.pincode,
      billingStateCode: dealershipConfig.stateCode,
      deliveryLine1: '',
      deliveryCity: dealershipConfig.city,
      deliveryState: dealershipConfig.state,
      deliveryPincode: dealershipConfig.pincode,
      deliveryRouteZone: 'South Delhi Commercial Cluster',
      assignedVehicleId: vehicles[0]?.id || '',
      creditLimit: 50000,
      contractLimit: 20,
      notes: ''
    });
    setIsAddEditModalOpen(true);
  };

  const handleOpenEditModal = (party: Party) => {
    setEditingParty(party);
    setFormData({
      name: party.name,
      tradeName: party.tradeName || '',
      category: party.category,
      stage: party.stage,
      contactPerson: party.contactPerson,
      phone: party.phone,
      email: party.email,
      gstin: party.gstin || '',
      pan: party.pan || '',
      billingLine1: party.billingAddress.line1,
      billingCity: party.billingAddress.city,
      billingState: party.billingAddress.state,
      billingPincode: party.billingAddress.pincode,
      billingStateCode: party.billingAddress.stateCode,
      deliveryLine1: party.deliveryAddress.line1,
      deliveryCity: party.deliveryAddress.city,
      deliveryState: party.deliveryAddress.state,
      deliveryPincode: party.deliveryAddress.pincode,
      deliveryRouteZone: party.deliveryAddress.routeZone,
      assignedVehicleId: party.assignedVehicleId || '',
      creditLimit: party.creditLimit,
      contractLimit: party.contractLimit,
      notes: party.notes || ''
    });
    setIsAddEditModalOpen(true);
  };

  const handleSaveParty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      showToast('Party Name and Phone are required', 'error');
      return;
    }

    const payload = {
      name: formData.name,
      tradeName: formData.tradeName || undefined,
      category: formData.category,
      stage: formData.stage,
      contactPerson: formData.contactPerson,
      phone: formData.phone,
      email: formData.email,
      gstin: formData.gstin ? formData.gstin.trim().toUpperCase() : undefined,
      pan: formData.pan ? formData.pan.trim().toUpperCase() : undefined,
      billingAddress: {
        line1: formData.billingLine1,
        city: formData.billingCity,
        state: formData.billingState,
        pincode: formData.billingPincode,
        stateCode: formData.billingStateCode
      },
      deliveryAddress: {
        line1: formData.deliveryLine1 || formData.billingLine1,
        city: formData.deliveryCity || formData.billingCity,
        state: formData.deliveryState || formData.billingState,
        pincode: formData.deliveryPincode || formData.billingPincode,
        routeZone: formData.deliveryRouteZone
      },
      assignedVehicleId: formData.assignedVehicleId || undefined,
      creditLimit: Number(formData.creditLimit) || 0,
      contractLimit: Number(formData.contractLimit) || 10,
      notes: formData.notes
    };

    if (editingParty) {
      updateParty(editingParty.id, payload);
    } else {
      addParty(payload);
    }

    setIsAddEditModalOpen(false);
  };

  const handleExportCSV = () => {
    const exportData = parties.map(p => {
      let totalDueEmpties = 0;
      (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).forEach(h => {
        totalDueEmpties += h.pendingEmpty;
      });

      return {
        'Party Code': p.code,
        'Party Name': p.name,
        'Trade Name': p.tradeName || '',
        Category: p.category,
        Stage: p.stage,
        'Contact Person': p.contactPerson,
        Phone: p.phone,
        Email: p.email,
        GSTIN: p.gstin || '',
        PAN: p.pan || '',
        'Billing City': p.billingAddress.city,
        'Billing State': p.billingAddress.state,
        'Route Zone': p.deliveryAddress.routeZone,
        'Outstanding Balance (INR)': p.currentBalance,
        'Security Deposit Held (INR)': p.securityDepositBalance,
        'Pending Empty Cylinders': totalDueEmpties,
        'Contract Limit': p.contractLimit,
        Created: p.createdAt
      };
    });

    exportToCSV(exportData, 'LPG_Parties_Master');
    showToast('Exported Parties CSV file', 'success');
  };

  // Filter parties
  const filteredParties = parties.filter(party => {
    const matchesSearch =
      party.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      party.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      party.phone.includes(searchTerm) ||
      (party.gstin && party.gstin.toLowerCase().includes(searchTerm.toLowerCase())) ||
      party.deliveryAddress.routeZone.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = selectedCategory === 'ALL' || party.category === selectedCategory;
    const matchesStage = selectedStage === 'ALL' || party.stage === selectedStage;

    return matchesSearch && matchesCategory && matchesStage;
  });

  return (
    <div className="space-y-6">
      {/* Header & Actions Bar */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Client & Account Registry
            </span>
            <span className="text-xs text-slate-500 font-medium">B2B & Commercial Master</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-blue-600" />
            Party & Client Master
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Commercial, industrial and institutional clients, GST details, live cylinder holdings & deposit accounts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Register New Party</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Registered Parties</span>
          <div className="text-2xl font-bold text-slate-900 font-mono mt-1">{parties.length}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Active Accounts</span>
          <div className="text-2xl font-bold text-emerald-700 font-mono mt-1">
            {parties.filter(p => p.stage === 'ACTIVE' || p.stage === 'VERIFIED').length}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Total Cylinder Deposits Held</span>
          <div className="text-2xl font-bold text-blue-700 font-mono mt-1">
            {formatCurrency(parties.reduce((sum, p) => sum + (p.securityDepositBalance || 0), 0))}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <span className="text-xs font-medium text-slate-500">Unreturned Empty Cylinders</span>
          <div className="text-2xl font-bold text-amber-600 font-mono mt-1">
            {parties.reduce((sum, p) => {
              const pDue = (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).reduce((acc, h) => acc + h.pendingEmpty, 0);
              return sum + pDue;
            }, 0)}{' '}
            <span className="text-xs font-normal text-slate-500">units</span>
          </div>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search party name, code, GSTIN, phone or zone..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto">
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            <option value="ALL">All Categories</option>
            <option value="COMMERCIAL">Commercial (Hotel/Resto)</option>
            <option value="INDUSTRIAL">Industrial / Foundries</option>
            <option value="INSTITUTIONAL">Institutional / Hospital</option>
            <option value="BULK_CONSUMER">Bulk Consumer</option>
            <option value="RETAIL_AGENT">Retail Agent</option>
          </select>

          <select
            value={selectedStage}
            onChange={e => setSelectedStage(e.target.value)}
            className="px-3 py-2 rounded-md bg-slate-50 border border-slate-300 text-slate-800 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-blue-600"
          >
            <option value="ALL">All Stages</option>
            <option value="ACTIVE">Active</option>
            <option value="VERIFIED">Verified</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="ONBOARDING">Onboarding</option>
          </select>
        </div>
      </div>

      {/* Parties Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-200 uppercase tracking-wider text-xs">
              <tr>
                <th className="p-3">Party Name & GSTIN</th>
                <th className="p-3">Category & Stage</th>
                <th className="p-3">Contact & Route</th>
                <th className="p-3 text-center">Empty Due</th>
                <th className="p-3 text-right">Balance Due</th>
                <th className="p-3 text-right">Security Held</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {filteredParties.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No parties match the search or filter criteria.
                  </td>
                </tr>
              ) : (
                filteredParties.map(party => {
                  let totalPendingEmpties = 0;
                  (Object.values(party.cylinderHoldings || {}) as CylinderHoldingItem[]).forEach(h => {
                    totalPendingEmpties += h.pendingEmpty;
                  });

                  return (
                    <tr
                      key={party.id}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                      onClick={() => setSelectedParty(party)}
                    >
                      <td className="p-3">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{party.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5 flex items-center gap-2">
                          <span className="text-blue-600 font-semibold">{party.code}</span>
                          {party.gstin ? (
                            <span>GSTIN: {party.gstin}</span>
                          ) : (
                            <span className="text-slate-400 italic">Unregistered GST</span>
                          )}
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="font-medium text-slate-900 text-xs block">{party.category}</span>
                        <span
                          className={`inline-block mt-0.5 px-2 py-0.5 rounded text-xs font-bold ${
                            party.stage === 'VERIFIED'
                              ? 'bg-green-100 text-green-700'
                              : party.stage === 'ACTIVE'
                              ? 'bg-blue-100 text-blue-700'
                              : party.stage === 'SUSPENDED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {party.stage}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="text-slate-900 font-medium text-xs">{party.contactPerson}</div>
                        <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {party.phone}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                          {party.deliveryAddress.routeZone}
                        </div>
                      </td>

                      <td className="p-3 text-center">
                        {totalPendingEmpties > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-100 text-amber-700">
                            <ArrowRightLeft className="w-3 h-3" />
                            {totalPendingEmpties} units
                          </span>
                        ) : (
                          <span className="text-xs text-green-700 font-mono font-semibold">0 (Reconciled)</span>
                        )}
                      </td>

                      <td className="p-3 text-right font-mono text-xs">
                        <span
                          className={`font-bold ${
                            party.currentBalance > 0 ? 'text-red-600' : 'text-green-700'
                          }`}
                        >
                          {formatCurrency(party.currentBalance)}
                        </span>
                        <div className="text-[10px] text-slate-400">Limit: {formatCurrency(party.creditLimit)}</div>
                      </td>

                      <td className="p-3 text-right font-mono font-semibold text-xs text-blue-700">
                        {formatCurrency(party.securityDepositBalance)}
                      </td>

                      <td className="p-3 text-center" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedParty(party)}
                            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200"
                            title="View Ledger & Holdings"
                          >
                            <FileText className="w-3.5 h-3.5 text-blue-600" />
                          </button>
                          <button
                            onClick={() => handleOpenEditModal(party)}
                            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200"
                            title="Edit Details"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {currentUser.role === 'ADMIN' && (
                            <button
                              onClick={() => {
                                if (confirm(`Are you sure you want to delete ${party.name}?`)) {
                                  deleteParty(party.id);
                                }
                              }}
                              className="p-1.5 rounded-md bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-600 border border-slate-200"
                              title="Delete Party"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Party Details & Cylinder Ledger Drawer Modal */}
      {selectedParty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-xl flex flex-col">
            {/* Drawer Header */}
            <div className="p-5 border-b border-slate-100 flex items-start justify-between bg-slate-50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 font-bold">
                    {selectedParty.code}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">{selectedParty.category}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 mt-1">{selectedParty.name}</h2>
                {selectedParty.tradeName && (
                  <p className="text-xs text-slate-500">Trade: {selectedParty.tradeName}</p>
                )}
              </div>
              <button
                onClick={() => setSelectedParty(null)}
                className="p-1.5 rounded-md hover:bg-slate-200 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-5">
              {/* Quick Actions & WhatsApp */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedParty.phone && (
                  <a
                    href={generateWhatsAppLink({
                      phone: selectedParty.phone,
                      partyName: selectedParty.name,
                      agencyName: dealershipConfig.agencyName,
                      emptyDue: (Object.values(selectedParty.cylinderHoldings || {}) as CylinderHoldingItem[]).reduce((sum, h) => sum + h.pendingEmpty, 0),
                      type: 'EMPTY_REMINDER'
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>WhatsApp Empty Reminder</span>
                  </a>
                )}

                {selectedParty.currentBalance > 0 && selectedParty.phone && (
                  <a
                    href={generateWhatsAppLink({
                      phone: selectedParty.phone,
                      partyName: selectedParty.name,
                      agencyName: dealershipConfig.agencyName,
                      amount: selectedParty.currentBalance,
                      type: 'PAYMENT_REMINDER'
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>WhatsApp Payment Due</span>
                  </a>
                )}
              </div>

              {/* Account Summary Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div>
                  <span className="text-[11px] font-medium text-slate-500">Current Dues (INR)</span>
                  <div className="text-base font-bold font-mono text-red-600 mt-0.5">
                    {formatCurrency(selectedParty.currentBalance)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-slate-500">Credit Limit</span>
                  <div className="text-base font-bold font-mono text-slate-900 mt-0.5">
                    {formatCurrency(selectedParty.creditLimit)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-slate-500">Security Deposit Held</span>
                  <div className="text-base font-bold font-mono text-blue-700 mt-0.5">
                    {formatCurrency(selectedParty.securityDepositBalance)}
                  </div>
                </div>
                <div>
                  <span className="text-[11px] font-medium text-slate-500">Contract Cap</span>
                  <div className="text-base font-bold font-mono text-amber-600 mt-0.5">
                    {selectedParty.contractLimit} units
                  </div>
                </div>
              </div>

              {/* Live Cylinder Holdings by Variant */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <Flame className="w-4 h-4 text-blue-600" />
                  Live Cylinder Possession & Outstanding Empty Ledger
                </h3>
                <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2">Variant</th>
                        <th className="px-3 py-2 text-center">In Possession (Full)</th>
                        <th className="px-3 py-2 text-center">Due Empties to Return</th>
                        <th className="px-3 py-2 text-right">Security Deposit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {variants.map(variant => {
                        const holding = selectedParty.cylinderHoldings[variant.id] || {
                          issuedFull: 0,
                          pendingEmpty: 0,
                          securityHeld: 0
                        };

                        if (holding.issuedFull === 0 && holding.pendingEmpty === 0 && holding.securityHeld === 0) {
                          return null;
                        }

                        return (
                          <tr key={variant.id}>
                            <td className="px-3 py-2.5 font-semibold text-slate-900">
                              {variant.name}
                            </td>
                            <td className="px-3 py-2.5 text-center font-mono font-bold text-emerald-700">
                              {holding.issuedFull}
                            </td>
                            <td className="px-3 py-2.5 text-center font-mono font-bold text-amber-600">
                              {holding.pendingEmpty}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-blue-700">
                              {formatCurrency(holding.securityHeld)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Party Contact & Address Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-1.5">Billing Address & GST</h4>
                  <p className="text-slate-600">{selectedParty.billingAddress.line1}</p>
                  <p className="text-slate-600">
                    {selectedParty.billingAddress.city}, {selectedParty.billingAddress.state} - {selectedParty.billingAddress.pincode}
                  </p>
                  <div className="mt-2 text-slate-700 font-mono">
                    GSTIN: <span className="font-bold text-blue-700">{selectedParty.gstin || 'N/A'}</span>
                  </div>
                </div>

                <div className="bg-slate-50 p-3.5 rounded-lg border border-slate-200">
                  <h4 className="font-bold text-slate-900 mb-1.5">Delivery Route & Contact</h4>
                  <p className="text-slate-600">{selectedParty.deliveryAddress.line1}</p>
                  <p className="text-slate-600">
                    Zone: <span className="text-slate-900 font-semibold">{selectedParty.deliveryAddress.routeZone}</span>
                  </p>
                  <div className="mt-2 text-slate-700">
                    Contact: <span className="font-semibold text-slate-900">{selectedParty.contactPerson}</span> ({selectedParty.phone})
                  </div>
                </div>
              </div>

              {/* Recent Movement History for this party */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 mb-2">Recent Cylinder Exchange Ledger History</h3>
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {ledger
                    .filter(l => l.partyId === selectedParty.id)
                    .map(entry => (
                      <div
                        key={entry.id}
                        className="bg-slate-50 p-2.5 rounded-md border border-slate-200 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{entry.variantName}</div>
                          <div className="text-[11px] text-slate-500">
                            {entry.date} &bull; Ref: <span className="font-mono text-blue-600">{entry.referenceId}</span>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-slate-800">
                            <span className="text-emerald-700 font-bold">+{entry.deliveredFull} Full</span> /{' '}
                            <span className="text-amber-600 font-bold">-{entry.receivedEmpty} Empty</span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Running Due: <strong>{entry.runningEmptyBalance} units</strong>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Party Modal */}
      {isAddEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900">
                {editingParty ? `Edit Party: ${editingParty.name}` : 'Register New Client / Party'}
              </h2>
              <button
                onClick={() => setIsAddEditModalOpen(false)}
                className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveParty} className="space-y-4 mt-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Party / Business Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Grand Palace Hotel"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Trade Name (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Grand Palace Hospitality Pvt Ltd"
                    value={formData.tradeName}
                    onChange={e => setFormData({ ...formData, tradeName: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value as Party['category'] })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="COMMERCIAL">Commercial (Hotel/Resto)</option>
                    <option value="INDUSTRIAL">Industrial</option>
                    <option value="INSTITUTIONAL">Institutional / Hospital</option>
                    <option value="BULK_CONSUMER">Bulk Consumer</option>
                    <option value="RETAIL_AGENT">Retail Agent</option>
                    <option value="DOMESTIC">Domestic</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Account Stage</label>
                  <select
                    value={formData.stage}
                    onChange={e => setFormData({ ...formData, stage: e.target.value as Party['stage'] })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="VERIFIED">Verified</option>
                    <option value="ONBOARDING">Onboarding</option>
                    <option value="SUSPENDED">Suspended</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Assigned Vehicle</label>
                  <select
                    value={formData.assignedVehicleId}
                    onChange={e => setFormData({ ...formData, assignedVehicleId: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="">-- No Default Vehicle --</option>
                    {vehicles.map(v => (
                      <option key={v.id} value={v.id}>
                        {v.regNumber} ({v.driverName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Contact Person</label>
                  <input
                    type="text"
                    placeholder="e.g. Alok Singhal"
                    value={formData.contactPerson}
                    onChange={e => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 98111 20011"
                    value={formData.phone}
                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. billing@hotel.com"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">GSTIN (15 Digits)</label>
                  <input
                    type="text"
                    placeholder="e.g. 07AAACG1928K1ZX"
                    maxLength={15}
                    value={formData.gstin}
                    onChange={e => setFormData({ ...formData, gstin: e.target.value.toUpperCase() })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 uppercase font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">PAN Number</label>
                  <input
                    type="text"
                    placeholder="e.g. AAACG1928K"
                    maxLength={10}
                    value={formData.pan}
                    onChange={e => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 uppercase font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
                <span className="font-bold text-slate-900 block">Billing & Delivery Address</span>
                <div>
                  <label className="block text-slate-700 mb-1 font-medium">Billing Address Line</label>
                  <input
                    type="text"
                    placeholder="Plot / Street / Area"
                    value={formData.billingLine1}
                    onChange={e => setFormData({ ...formData, billingLine1: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-white border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.billingCity}
                    onChange={e => setFormData({ ...formData, billingCity: e.target.value })}
                    className="p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={formData.billingState}
                    onChange={e => setFormData({ ...formData, billingState: e.target.value })}
                    className="p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={formData.billingPincode}
                    onChange={e => setFormData({ ...formData, billingPincode: e.target.value })}
                    className="p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="State Code (e.g. 07)"
                    value={formData.billingStateCode}
                    onChange={e => setFormData({ ...formData, billingStateCode: e.target.value })}
                    className="p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-medium">Delivery Route Zone</label>
                  <input
                    type="text"
                    placeholder="e.g. South Delhi Commercial Cluster / Connaught Place"
                    value={formData.deliveryRouteZone}
                    onChange={e => setFormData({ ...formData, deliveryRouteZone: e.target.value })}
                    className="w-full p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Credit Limit (₹)</label>
                  <input
                    type="number"
                    value={formData.creditLimit}
                    onChange={e => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Max Cylinder Holding Quota</label>
                  <input
                    type="number"
                    value={formData.contractLimit}
                    onChange={e => setFormData({ ...formData, contractLimit: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddEditModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                >
                  {editingParty ? 'Save Changes' : 'Register Party'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
