import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CylinderVariant, DealershipConfig, User } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import {
  Settings,
  Building,
  Flame,
  Users,
  Shield,
  RotateCcw,
  Plus,
  Edit2,
  Trash2,
  Save,
  CheckCircle,
  X
} from 'lucide-react';

export const DealershipSettingsView: React.FC = () => {
  const {
    dealershipConfig,
    variants,
    users,
    currentUser,
    updateDealershipConfig,
    updateVariant,
    resetToDefaultState,
    showToast
  } = useApp();

  const [activeTab, setActiveTab] = useState<'DEALERSHIP' | 'VARIANTS' | 'USERS'>('DEALERSHIP');

  // Config Form
  const [configForm, setConfigForm] = useState<DealershipConfig>({ ...dealershipConfig });

  // Variant editing state
  const [editingVariant, setEditingVariant] = useState<CylinderVariant | null>(null);
  const [variantForm, setVariantForm] = useState({
    name: '',
    code: '',
    capacityKg: 19,
    tareWeightKg: 18.5,
    gasType: 'COMMERCIAL_LPG' as CylinderVariant['gasType'],
    colorCode: '#ea580c',
    baseRefillPrice: 1750,
    gstRate: 18,
    securityDeposit: 2500
  });

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    updateDealershipConfig(configForm);
  };

  const handleOpenEditVariant = (v: CylinderVariant) => {
    setEditingVariant(v);
    setVariantForm({
      name: v.name,
      code: v.code,
      capacityKg: v.capacityKg,
      tareWeightKg: v.tareWeightKg,
      gasType: v.gasType,
      colorCode: v.colorCode,
      baseRefillPrice: v.baseRefillPrice,
      gstRate: v.gstRate,
      securityDeposit: v.securityDeposit
    });
  };

  const handleSaveVariant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVariant) return;

    updateVariant(editingVariant.id, {
      name: variantForm.name,
      code: variantForm.code.toUpperCase(),
      capacityKg: Number(variantForm.capacityKg),
      tareWeightKg: Number(variantForm.tareWeightKg),
      gasType: variantForm.gasType,
      colorCode: variantForm.colorCode,
      baseRefillPrice: Number(variantForm.baseRefillPrice),
      gstRate: Number(variantForm.gstRate),
      securityDeposit: Number(variantForm.securityDeposit)
    });

    setEditingVariant(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Administration Master
            </span>
            <span className="text-xs text-slate-500 font-medium">Agency & Regulatory Settings</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Settings className="w-6 h-6 text-blue-600" />
            Dealership Masters & User Management
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configure dealership details, Indian GST registration, cylinder product variants, and staff role permissions.
          </p>
        </div>

        {currentUser.role === 'ADMIN' && (
          <button
            onClick={() => {
              if (confirm('Are you sure you want to reset all mock data to defaults?')) {
                resetToDefaultState();
              }
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-slate-500" />
            <span>Reset Demo Data</span>
          </button>
        )}
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('DEALERSHIP')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            activeTab === 'DEALERSHIP'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Agency Profile & GST</span>
        </button>

        <button
          onClick={() => setActiveTab('VARIANTS')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            activeTab === 'VARIANTS'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Cylinder Variant Master</span>
        </button>

        <button
          onClick={() => setActiveTab('USERS')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
            activeTab === 'USERS'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Users & Role Permissions</span>
        </button>
      </div>

      {/* 1. Dealership Profile Tab */}
      {activeTab === 'DEALERSHIP' && (
        <form onSubmit={handleSaveConfig} className="bg-white border border-slate-200 rounded-lg p-6 shadow-xs space-y-5 text-xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building className="w-4 h-4 text-blue-600" />
            Distributorship Identification & Legal Registration
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 mb-1 font-semibold">Agency / Dealership Name *</label>
              <input
                type="text"
                required
                value={configForm.agencyName}
                onChange={e => setConfigForm({ ...configForm, agencyName: e.target.value })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-semibold focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">Tagline / Subheading</label>
              <input
                type="text"
                value={configForm.tagline}
                onChange={e => setConfigForm({ ...configForm, tagline: e.target.value })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-700 mb-1 font-semibold">Distributor SAP Code</label>
              <input
                type="text"
                value={configForm.distributorSapCode}
                onChange={e => setConfigForm({ ...configForm, distributorSapCode: e.target.value })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-blue-700 font-mono font-bold focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">GSTIN (15 Digits)</label>
              <input
                type="text"
                maxLength={15}
                value={configForm.gstin}
                onChange={e => setConfigForm({ ...configForm, gstin: e.target.value.toUpperCase() })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">PAN Number</label>
              <input
                type="text"
                maxLength={10}
                value={configForm.pan}
                onChange={e => setConfigForm({ ...configForm, pan: e.target.value.toUpperCase() })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-slate-700 mb-1 font-semibold">Godown / Office Street Address</label>
              <input
                type="text"
                value={configForm.address}
                onChange={e => setConfigForm({ ...configForm, address: e.target.value })}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">City & State</label>
              <input
                type="text"
                value={`${configForm.city}, ${configForm.state}`}
                onChange={e => {
                  const parts = e.target.value.split(',');
                  setConfigForm({
                    ...configForm,
                    city: parts[0]?.trim() || '',
                    state: parts[1]?.trim() || ''
                  });
                }}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1 font-semibold">State Code & Pincode</label>
              <input
                type="text"
                value={`${configForm.stateCode} - ${configForm.pincode}`}
                onChange={e => {
                  const parts = e.target.value.split('-');
                  setConfigForm({
                    ...configForm,
                    stateCode: parts[0]?.trim() || '',
                    pincode: parts[1]?.trim() || ''
                  });
                }}
                className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-3">
            <span className="font-bold text-slate-900 block">Bank Account & UPI Settlement Config</span>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-600 mb-1 font-medium">Bank Name</label>
                <input
                  type="text"
                  value={configForm.bankDetails.bankName}
                  onChange={e =>
                    setConfigForm({
                      ...configForm,
                      bankDetails: { ...configForm.bankDetails, bankName: e.target.value }
                    })
                  }
                  className="w-full p-2 rounded-md bg-white border border-slate-300 text-slate-900 text-xs focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">Account Number</label>
                <input
                  type="text"
                  value={configForm.bankDetails.accountNumber}
                  onChange={e =>
                    setConfigForm({
                      ...configForm,
                      bankDetails: { ...configForm.bankDetails, accountNumber: e.target.value }
                    })
                  }
                  className="w-full p-2 rounded-md bg-white border border-slate-300 text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">IFSC Code</label>
                <input
                  type="text"
                  value={configForm.bankDetails.ifscCode}
                  onChange={e =>
                    setConfigForm({
                      ...configForm,
                      bankDetails: { ...configForm.bankDetails, ifscCode: e.target.value.toUpperCase() }
                    })
                  }
                  className="w-full p-2 rounded-md bg-white border border-slate-300 text-slate-900 font-mono uppercase text-xs focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-slate-600 mb-1 font-medium">UPI ID (VPA)</label>
                <input
                  type="text"
                  value={configForm.bankDetails.upiId}
                  onChange={e =>
                    setConfigForm({
                      ...configForm,
                      bankDetails: { ...configForm.bankDetails, upiId: e.target.value }
                    })
                  }
                  className="w-full p-2 rounded-md bg-white border border-slate-300 text-slate-900 font-mono text-xs focus:ring-1 focus:ring-blue-600"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100">
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Save Distributorship Profile</span>
            </button>
          </div>
        </form>
      )}

      {/* 2. Cylinder Variant Master Tab */}
      {activeTab === 'VARIANTS' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Flame className="w-4 h-4 text-blue-600" />
                Authorized Cylinder Variants Master
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-700">
                <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">Variant Name & Code</th>
                    <th className="px-4 py-3">Capacity & Tare</th>
                    <th className="px-4 py-3 text-right">Base Refill Price</th>
                    <th className="px-4 py-3 text-right">GST Rate</th>
                    <th className="px-4 py-3 text-right">Security Deposit</th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {variants.map(v => (
                    <tr key={v.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: v.colorCode }} />
                          <span className="font-bold text-slate-900">{v.name}</span>
                        </div>
                        <span className="text-[11px] text-blue-700 font-mono font-bold">{v.code}</span>
                      </td>

                      <td className="px-4 py-3 font-mono">
                        <div>Net Gas: <strong className="text-slate-900">{v.capacityKg} KG</strong></div>
                        <div className="text-[11px] text-slate-400">Tare: {v.tareWeightKg} KG</div>
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-emerald-700">
                        {formatCurrency(v.baseRefillPrice)}
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-indigo-700">
                        {v.gstRate}%
                      </td>

                      <td className="px-4 py-3 text-right font-mono font-bold text-blue-700">
                        {formatCurrency(v.securityDeposit)}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleOpenEditVariant(v)}
                          className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                          title="Edit Pricing & Deposit"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-blue-600" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Edit Variant Modal */}
          {editingVariant && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
              <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md shadow-xl p-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h3 className="text-base font-bold text-slate-900">Edit Variant: {editingVariant.name}</h3>
                  <button
                    onClick={() => setEditingVariant(null)}
                    className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSaveVariant} className="space-y-4 mt-4 text-xs">
                  <div>
                    <label className="block text-slate-700 mb-1 font-semibold">Variant Name</label>
                    <input
                      type="text"
                      required
                      value={variantForm.name}
                      onChange={e => setVariantForm({ ...variantForm, name: e.target.value })}
                      className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:ring-1 focus:ring-blue-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 mb-1 font-semibold">Base Refill Price (₹)</label>
                      <input
                        type="number"
                        required
                        value={variantForm.baseRefillPrice}
                        onChange={e => setVariantForm({ ...variantForm, baseRefillPrice: Number(e.target.value) })}
                        className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono font-bold focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-semibold">Security Deposit (₹)</label>
                      <input
                        type="number"
                        required
                        value={variantForm.securityDeposit}
                        onChange={e => setVariantForm({ ...variantForm, securityDeposit: Number(e.target.value) })}
                        className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono font-bold focus:ring-1 focus:ring-blue-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 mb-1 font-semibold">GST Tax Rate (%)</label>
                      <input
                        type="number"
                        value={variantForm.gstRate}
                        onChange={e => setVariantForm({ ...variantForm, gstRate: Number(e.target.value) })}
                        className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:ring-1 focus:ring-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-700 mb-1 font-semibold">Gas Category</label>
                      <select
                        value={variantForm.gasType}
                        onChange={e => setVariantForm({ ...variantForm, gasType: e.target.value as any })}
                        className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:ring-1 focus:ring-blue-600"
                      >
                        <option value="COMMERCIAL_LPG">COMMERCIAL LPG (18% GST)</option>
                        <option value="DOMESTIC_LPG">DOMESTIC LPG (5% GST)</option>
                        <option value="INDUSTRIAL_PROPANE">INDUSTRIAL PROPANE (18% GST)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingVariant(null)}
                      className="px-4 py-2 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs"
                    >
                      Save Variant
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. User & Staff Management Tab */}
      {activeTab === 'USERS' && (
        <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                Staff Accounts & Role Permissions
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Role-based access security.</p>
            </div>
          </div>

          <div className="space-y-3">
            {users.map(u => (
              <div
                key={u.id}
                className="bg-slate-50 p-4 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-md bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center font-bold">
                    {u.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 flex items-center gap-2">
                      <span>{u.name}</span>
                      {u.id === currentUser.id && (
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                          (Current User)
                        </span>
                      )}
                    </div>
                    <div className="text-slate-500">{u.email} &bull; {u.phone}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      u.role === 'ADMIN'
                        ? 'bg-purple-50 text-purple-700 border border-purple-200'
                        : u.role === 'DISPATCHER'
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {u.role}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
