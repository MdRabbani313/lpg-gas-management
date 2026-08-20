import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Vehicle, VehicleStockItem } from '../../types';
import {
  Truck,
  Plus,
  ArrowRightLeft,
  Phone,
  MapPin,
  CheckCircle,
  Clock,
  AlertTriangle,
  X,
  Edit2
} from 'lucide-react';

interface VehicleFleetViewProps {
  onOpenTransferModal: () => void;
}

export const VehicleFleetView: React.FC<VehicleFleetViewProps> = ({ onOpenTransferModal }) => {
  const { vehicles, variants, dealershipConfig, updateVehicle, showToast } = useApp();

  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);

  const [formData, setFormData] = useState({
    regNumber: '',
    vehicleType: 'TATA_ACE' as Vehicle['vehicleType'],
    driverName: '',
    driverPhone: '',
    capacityCylinders: 45,
    assignedRoute: '',
    status: 'ACTIVE' as Vehicle['status']
  });

  const handleOpenEdit = (v: Vehicle) => {
    setEditingVehicle(v);
    setFormData({
      regNumber: v.regNumber,
      vehicleType: v.vehicleType,
      driverName: v.driverName,
      driverPhone: v.driverPhone,
      capacityCylinders: v.capacityCylinders,
      assignedRoute: v.assignedRoute,
      status: v.status
    });
    setIsAddEditModalOpen(true);
  };

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.regNumber || !formData.driverName) {
      showToast('Registration number and driver name are required', 'error');
      return;
    }

    if (editingVehicle) {
      updateVehicle(editingVehicle.id, {
        regNumber: formData.regNumber.toUpperCase(),
        vehicleType: formData.vehicleType,
        driverName: formData.driverName,
        driverPhone: formData.driverPhone,
        capacityCylinders: Number(formData.capacityCylinders),
        assignedRoute: formData.assignedRoute,
        status: formData.status
      });
    }

    setIsAddEditModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider">
              Logistics & Distribution
            </span>
            <span className="text-xs text-slate-500 font-medium">Mobile Inventory Tracking</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
            <Truck className="w-6 h-6 text-blue-600" />
            Delivery Vehicles & Fleet Tracking
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Real-time payload status, assigned delivery routes, drivers, and instant stock transfer loading.
          </p>
        </div>

        <button
          onClick={onOpenTransferModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-colors"
        >
          <ArrowRightLeft className="w-4 h-4" />
          <span>Vehicle Load / Unload Transfer</span>
        </button>
      </div>

      {/* Fleet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {vehicles.map(vehicle => {
          let totalFull = 0;
          let totalEmpty = 0;
          let totalDefective = 0;

          (Object.values(vehicle.currentStock) as VehicleStockItem[]).forEach(st => {
            totalFull += st.full;
            totalEmpty += st.empty;
            totalDefective += st.defective;
          });

          const totalLoaded = totalFull + totalEmpty + totalDefective;
          const utilization = Math.round((totalLoaded / vehicle.capacityCylinders) * 100);

          return (
            <div
              key={vehicle.id}
              className="bg-white border border-slate-200 rounded-lg p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                {/* Card Header */}
                <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-md bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center font-bold">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-base text-slate-900 font-mono">{vehicle.regNumber}</h3>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded ${
                            vehicle.status === 'ON_DELIVERY'
                              ? 'bg-blue-100 text-blue-700'
                              : vehicle.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {vehicle.status.replace('_', ' ')}
                        </span>
                      </div>
                      <span className="text-xs text-slate-500 font-medium">
                        {vehicle.vehicleType.replace('_', ' ')} &bull; Max Capacity: {vehicle.capacityCylinders} units
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenEdit(vehicle)}
                    className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200"
                    title="Edit Vehicle & Route"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Driver & Route */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-3 p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Assigned Driver</span>
                    <div className="font-semibold text-slate-900 mt-0.5">{vehicle.driverName}</div>
                    <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1 mt-0.5">
                      <Phone className="w-3 h-3 text-slate-400" />
                      {vehicle.driverPhone}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Delivery Route</span>
                    <div className="text-slate-700 font-medium line-clamp-2 mt-0.5">{vehicle.assignedRoute}</div>
                  </div>
                </div>

                {/* Live Stock Loaded breakdown */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-900">Current Payload Inventory</span>
                    <span className="font-mono text-slate-500">
                      Loaded: <strong className="text-slate-800">{totalLoaded}</strong>/{vehicle.capacityCylinders} ({utilization}%)
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden border border-slate-200 mb-3">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all"
                      style={{ width: `${Math.min(100, utilization)}%` }}
                    />
                  </div>

                  <div className="space-y-1.5">
                    {variants.map(v => {
                      const st = vehicle.currentStock[v.id];
                      if (!st || (st.full === 0 && st.empty === 0 && st.defective === 0)) return null;

                      return (
                        <div
                          key={v.id}
                          className="flex items-center justify-between text-xs py-1.5 px-3 rounded-md bg-slate-50 border border-slate-200"
                        >
                          <span className="text-slate-800 font-medium">{v.name}</span>
                          <div className="font-mono text-xs">
                            <span className="text-emerald-700 font-bold">{st.full} Full</span> /{' '}
                            <span className="text-amber-600 font-bold">{st.empty} Empty</span>
                            {st.defective > 0 && (
                              <span className="text-red-600 ml-1.5">({st.defective} Def)</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Updated: {vehicle.lastUpdated}</span>
                <button
                  onClick={onOpenTransferModal}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
                >
                  <ArrowRightLeft className="w-3.5 h-3.5 text-blue-600" />
                  <span>Transfer Stock</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Vehicle Modal */}
      {isAddEditModalOpen && editingVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-lg w-full max-w-md shadow-xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">Edit Vehicle & Route Assignment</h2>
              <button
                onClick={() => setIsAddEditModalOpen(false)}
                className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-4 mt-4 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Vehicle Registration No. *</label>
                <input
                  type="text"
                  required
                  value={formData.regNumber}
                  onChange={e => setFormData({ ...formData, regNumber: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono uppercase focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Driver Name</label>
                  <input
                    type="text"
                    required
                    value={formData.driverName}
                    onChange={e => setFormData({ ...formData, driverName: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Driver Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.driverPhone}
                    onChange={e => setFormData({ ...formData, driverPhone: e.target.value })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Cylinder Capacity</label>
                  <input
                    type="number"
                    value={formData.capacityCylinders}
                    onChange={e => setFormData({ ...formData, capacityCylinders: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 font-mono focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1 font-semibold">Operational Status</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData({ ...formData, status: e.target.value as Vehicle['status'] })}
                    className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="ON_DELIVERY">ON DELIVERY</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                    <option value="OFF_DUTY">OFF DUTY</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-semibold">Assigned Delivery Route Cluster</label>
                <textarea
                  rows={2}
                  value={formData.assignedRoute}
                  onChange={e => setFormData({ ...formData, assignedRoute: e.target.value })}
                  className="w-full p-2.5 rounded-md bg-slate-50 border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-600"
                />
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
                  Save Vehicle Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
