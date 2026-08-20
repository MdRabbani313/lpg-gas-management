import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  CylinderLedgerEntry,
  CylinderVariant,
  DealershipConfig,
  InventoryLocationStock,
  Invoice,
  Order,
  Party,
  PlantContract,
  StockTransfer,
  User,
  UserRole,
  Vehicle,
  CylinderHoldingItem,
  GodownStockItem,
  VehicleStockItem,
  PlantStockItem
} from '../types';
import {
  initialDealershipConfig,
  initialInventoryStock,
  initialInvoices,
  initialLedgerEntries,
  initialOrders,
  initialParties,
  initialPlantContract,
  initialTransfers,
  initialUsers,
  initialVariants,
  initialVehicles
} from '../data/initialData';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface AppContextType {
  currentUser: User;
  users: User[];
  dealershipConfig: DealershipConfig;
  variants: CylinderVariant[];
  vehicles: Vehicle[];
  parties: Party[];
  inventory: InventoryLocationStock;
  transfers: StockTransfer[];
  orders: Order[];
  invoices: Invoice[];
  ledger: CylinderLedgerEntry[];
  plantContract: PlantContract;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  toasts: Toast[];
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;
  
  // User & Role Actions
  switchUser: (userId: string) => void;
  switchRole: (role: UserRole) => void;
  addUser: (user: Omit<User, 'id'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Config & Masters
  updateDealershipConfig: (config: Partial<DealershipConfig>) => void;
  addVariant: (variant: Omit<CylinderVariant, 'id'>) => void;
  updateVariant: (id: string, variant: Partial<CylinderVariant>) => void;

  // Party Management
  addParty: (party: Omit<Party, 'id' | 'code' | 'createdAt' | 'currentBalance' | 'securityDepositBalance' | 'cylinderHoldings'>) => void;
  updateParty: (id: string, party: Partial<Party>) => void;
  deleteParty: (id: string) => void;

  // Inventory & Vehicle Transfer Actions
  createStockTransfer: (transfer: Omit<StockTransfer, 'id' | 'transferNumber' | 'status' | 'createdBy' | 'date'>) => void;
  updateVehicle: (id: string, updates: Partial<Vehicle>) => void;

  // Order & Billing Actions
  createOrder: (orderData: {
    partyId: string;
    expectedDeliveryDate: string;
    items: { variantId: string; quantity: number; unitPrice?: number }[];
    assignedVehicleId?: string;
    deliveryCharge?: number;
    discount?: number;
    notes?: string;
  }) => Order;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  executeDelivery: (deliveryData: {
    orderId: string;
    deliveredFull: Record<string, number>;
    emptyCollected: Record<string, number>;
    defectiveCollected: Record<string, number>;
    recipientName: string;
    recipientSignatureNote?: string;
    paymentCollected: number;
    paymentMode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE' | 'CREDIT';
    generateInvoiceImmediate: boolean;
  }) => void;

  // Invoices & Collections
  generateInvoice: (orderId: string) => Invoice | null;
  recordInvoicePayment: (invoiceId: string, payment: {
    amount: number;
    mode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE';
    referenceNo?: string;
    notes?: string;
  }) => void;

  // Cylinder Exchanges & Returns
  recordCylinderReturnVoucher: (data: {
    partyId: string;
    variantId: string;
    returnedEmptyCount: number;
    refundDepositPerUnit?: number;
    notes?: string;
  }) => void;
  recordNewConnectionAllotment: (data: {
    partyId: string;
    variantId: string;
    allottedCount: number;
    securityDepositPerUnit: number;
    notes?: string;
  }) => void;

  // Contract & Admin Actions
  updatePlantContract: (updates: Partial<PlantContract>) => void;
  resetAllData: () => void;
  
  // Aggregate Stats Computations
  getAggregates: () => {
    totalGodownFull: number;
    totalGodownEmpty: number;
    totalVehicleFull: number;
    totalVehicleEmpty: number;
    totalPlantRefill: number;
    totalPartyOutstandingEmpty: number;
    totalCirculatingCylinders: number;
    totalPendingOrders: number;
    totalDeliveredToday: number;
    totalUnpaidAmount: number;
    monthlyRevenue: number;
  };
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'LPG_DEALERSHIP_STATE_V1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage or initial defaults
  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.currentUser) return parsed.currentUser;
      } catch (e) {
        console.error(e);
      }
    }
    return initialUsers[0];
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.users) return parsed.users;
      } catch (e) {
        console.error(e);
      }
    }
    return initialUsers;
  });

  const [dealershipConfig, setDealershipConfig] = useState<DealershipConfig>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.dealershipConfig) return parsed.dealershipConfig;
      } catch (e) {
        console.error(e);
      }
    }
    return initialDealershipConfig;
  });

  const [variants, setVariants] = useState<CylinderVariant[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.variants) return parsed.variants;
      } catch (e) {
        console.error(e);
      }
    }
    return initialVariants;
  });

  const [vehicles, setVehicles] = useState<Vehicle[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.vehicles) return parsed.vehicles;
      } catch (e) {
        console.error(e);
      }
    }
    return initialVehicles;
  });

  const [parties, setParties] = useState<Party[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.parties) return parsed.parties;
      } catch (e) {
        console.error(e);
      }
    }
    return initialParties;
  });

  const [inventory, setInventory] = useState<InventoryLocationStock>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.inventory) return parsed.inventory;
      } catch (e) {
        console.error(e);
      }
    }
    return initialInventoryStock;
  });

  const [transfers, setTransfers] = useState<StockTransfer[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.transfers) return parsed.transfers;
      } catch (e) {
        console.error(e);
      }
    }
    return initialTransfers;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.orders) return parsed.orders;
      } catch (e) {
        console.error(e);
      }
    }
    return initialOrders;
  });

  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.invoices) return parsed.invoices;
      } catch (e) {
        console.error(e);
      }
    }
    return initialInvoices;
  });

  const [ledger, setLedger] = useState<CylinderLedgerEntry[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.ledger) return parsed.ledger;
      } catch (e) {
        console.error(e);
      }
    }
    return initialLedgerEntries;
  });

  const [plantContract, setPlantContract] = useState<PlantContract>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.plantContract) return parsed.plantContract;
      } catch (e) {
        console.error(e);
      }
    }
    return initialPlantContract;
  });

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Persist on change
  useEffect(() => {
    try {
      localStorage.setItem(
        LOCAL_STORAGE_KEY,
        JSON.stringify({
          currentUser,
          users,
          dealershipConfig,
          variants,
          vehicles,
          parties,
          inventory,
          transfers,
          orders,
          invoices,
          ledger,
          plantContract
        })
      );
    } catch (e) {
      console.error('Failed to save to localStorage', e);
    }
  }, [
    currentUser,
    users,
    dealershipConfig,
    variants,
    vehicles,
    parties,
    inventory,
    transfers,
    orders,
    invoices,
    ledger,
    plantContract
  ]);

  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'info') => {
    const id = Date.now().toString() + Math.random().toString().slice(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const switchUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      showToast(`Switched user to ${user.name} (${user.role})`, 'info');
    }
  };

  const switchRole = (role: UserRole) => {
    const matched = users.find(u => u.role === role);
    if (matched) {
      setCurrentUser(matched);
      showToast(`Switched active role mode to ${role}`, 'info');
    } else {
      setCurrentUser(prev => ({ ...prev, role }));
      showToast(`Switched role to ${role}`, 'info');
    }
  };

  const addUser = (userData: Omit<User, 'id'>) => {
    const newId = `USR-${(users.length + 1).toString().padStart(2, '0')}`;
    const newUser: User = { ...userData, id: newId, lastLogin: 'Just now' };
    setUsers(prev => [...prev, newUser]);
    showToast(`User ${newUser.name} created successfully`, 'success');
  };

  const updateUser = (id: string, updates: Partial<User>) => {
    setUsers(prev => prev.map(u => (u.id === id ? { ...u, ...updates } : u)));
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...updates }));
    }
    showToast('User updated successfully', 'success');
  };

  const deleteUser = (id: string) => {
    if (id === currentUser.id) {
      showToast('Cannot delete the currently logged in user', 'error');
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    showToast('User removed', 'info');
  };

  const updateDealershipConfig = (config: Partial<DealershipConfig>) => {
    setDealershipConfig(prev => ({ ...prev, ...config }));
    showToast('Dealership settings saved', 'success');
  };

  const addVariant = (variantData: Omit<CylinderVariant, 'id'>) => {
    const id = `VAR-${variantData.code.toUpperCase()}`;
    const newVar: CylinderVariant = { ...variantData, id };
    setVariants(prev => [...prev, newVar]);
    showToast(`Variant ${newVar.name} added`, 'success');
  };

  const updateVariant = (id: string, updates: Partial<CylinderVariant>) => {
    setVariants(prev => prev.map(v => (v.id === id ? { ...v, ...updates } : v)));
    showToast('Cylinder variant updated', 'success');
  };

  const addParty = (partyData: Omit<Party, 'id' | 'code' | 'createdAt' | 'currentBalance' | 'securityDepositBalance' | 'cylinderHoldings'>) => {
    const code = `PTY-${(parties.length + 1001).toString()}`;
    const newParty: Party = {
      ...partyData,
      id: code,
      code,
      currentBalance: 0,
      securityDepositBalance: 0,
      cylinderHoldings: {},
      createdAt: new Date().toISOString().slice(0, 10)
    };
    setParties(prev => [newParty, ...prev]);
    showToast(`Party ${newParty.name} registered successfully`, 'success');
  };

  const updateParty = (id: string, updates: Partial<Party>) => {
    setParties(prev => prev.map(p => (p.id === id ? { ...p, ...updates } : p)));
    showToast('Party details updated', 'success');
  };

  const deleteParty = (id: string) => {
    const party = parties.find(p => p.id === id);
    if (party && (Object.values(party.cylinderHoldings || {}) as CylinderHoldingItem[]).some(h => h.pendingEmpty > 0)) {
      showToast(`Cannot delete party: Outstanding empty cylinders remain with client!`, 'error');
      return;
    }
    setParties(prev => prev.filter(p => p.id !== id));
    showToast('Party removed', 'info');
  };

  const createStockTransfer = (transferData: Omit<StockTransfer, 'id' | 'transferNumber' | 'status' | 'createdBy' | 'date'>) => {
    const trfNum = `TRF-${new Date().getFullYear()}-${(transfers.length + 101).toString().padStart(4, '0')}`;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    const newTransfer: StockTransfer = {
      ...transferData,
      id: trfNum,
      transferNumber: trfNum,
      date: now,
      status: 'COMPLETED',
      createdBy: currentUser.name
    };

    // Apply inventory balance adjustments
    setInventory(prev => {
      const nextGodown = { ...prev.godownStock };
      const nextPlant = { ...prev.plantStock };

      transferData.items.forEach(item => {
        const vId = item.variantId;
        if (!nextGodown[vId]) {
          nextGodown[vId] = { full: 0, empty: 0, defective: 0, inInspection: 0 };
        }
        if (!nextPlant[vId]) {
          nextPlant[vId] = { sentForRefill: 0, receivedPendingVerification: 0 };
        }

        if (transferData.type === 'GODOWN_TO_VEHICLE') {
          if (item.condition === 'FULL') {
            nextGodown[vId].full = Math.max(0, nextGodown[vId].full - item.count);
          } else {
            nextGodown[vId].empty = Math.max(0, nextGodown[vId].empty - item.count);
          }
        } else if (transferData.type === 'VEHICLE_TO_GODOWN') {
          if (item.condition === 'FULL') {
            nextGodown[vId].full += item.count;
          } else if (item.condition === 'EMPTY') {
            nextGodown[vId].empty += item.count;
          } else {
            nextGodown[vId].defective += item.count;
          }
        } else if (transferData.type === 'GODOWN_TO_PLANT') {
          // Sending empty cylinders to plant
          nextGodown[vId].empty = Math.max(0, nextGodown[vId].empty - item.count);
          nextPlant[vId].sentForRefill += item.count;
        } else if (transferData.type === 'PLANT_TO_GODOWN') {
          // Inward received refilled cylinders from plant
          nextPlant[vId].sentForRefill = Math.max(0, nextPlant[vId].sentForRefill - item.count);
          nextGodown[vId].full += item.count;
        } else if (transferData.type === 'DEFECTIVE_QUARANTINE') {
          nextGodown[vId].empty = Math.max(0, nextGodown[vId].empty - item.count);
          nextGodown[vId].defective += item.count;
        }
      });

      return {
        godownStock: nextGodown,
        plantStock: nextPlant
      };
    });

    // If vehicle is involved, update vehicle stock
    if (transferData.vehicleId) {
      setVehicles(prev =>
        prev.map(veh => {
          if (veh.id !== transferData.vehicleId) return veh;
          const updatedStock = { ...veh.currentStock };

          transferData.items.forEach(item => {
            const vId = item.variantId;
            if (!updatedStock[vId]) {
              updatedStock[vId] = { full: 0, empty: 0, defective: 0 };
            }

            if (transferData.type === 'GODOWN_TO_VEHICLE') {
              if (item.condition === 'FULL') updatedStock[vId].full += item.count;
              else updatedStock[vId].empty += item.count;
            } else if (transferData.type === 'VEHICLE_TO_GODOWN') {
              if (item.condition === 'FULL') updatedStock[vId].full = Math.max(0, updatedStock[vId].full - item.count);
              else if (item.condition === 'EMPTY') updatedStock[vId].empty = Math.max(0, updatedStock[vId].empty - item.count);
              else updatedStock[vId].defective = Math.max(0, updatedStock[vId].defective - item.count);
            }
          });

          return {
            ...veh,
            currentStock: updatedStock,
            lastUpdated: now
          };
        })
      );
    }

    setTransfers(prev => [newTransfer, ...prev]);
    showToast(`Transfer ${trfNum} recorded successfully`, 'success');
  };

  const updateVehicle = (id: string, updates: Partial<Vehicle>) => {
    setVehicles(prev => prev.map(v => (v.id === id ? { ...v, ...updates } : v)));
    showToast('Vehicle updated', 'success');
  };

  const createOrder = (orderData: {
    partyId: string;
    expectedDeliveryDate: string;
    items: { variantId: string; quantity: number; unitPrice?: number }[];
    assignedVehicleId?: string;
    deliveryCharge?: number;
    discount?: number;
    notes?: string;
  }): Order => {
    const party = parties.find(p => p.id === orderData.partyId);
    if (!party) throw new Error('Party not found');

    const orderNum = `ORD-${new Date().getFullYear()}-${(orders.length + 811).toString().padStart(4, '0')}`;
    const isInterstate = party.billingAddress.stateCode !== dealershipConfig.stateCode;

    let subtotal = 0;
    let totalTax = 0;

    const orderItems = orderData.items.map(item => {
      const variant = variants.find(v => v.id === item.variantId);
      const variantName = variant ? variant.name : item.variantId;
      const unitPrice = item.unitPrice !== undefined ? item.unitPrice : (variant ? variant.refillPrice : 0);
      const gstRate = variant ? variant.gstRatePercent : 18;
      const taxable = unitPrice * item.quantity;
      const taxAmount = (taxable * gstRate) / 100;

      let cgst = 0;
      let sgst = 0;
      let igst = 0;

      if (isInterstate) {
        igst = taxAmount;
      } else {
        cgst = taxAmount / 2;
        sgst = taxAmount / 2;
      }

      subtotal += taxable;
      totalTax += taxAmount;

      return {
        variantId: item.variantId,
        variantName,
        quantity: item.quantity,
        unitPrice,
        gstRate,
        taxableAmount: taxable,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: igst,
        totalAmount: taxable + taxAmount
      };
    });

    const deliveryCharge = orderData.deliveryCharge || 0;
    const discount = orderData.discount || 0;
    const grandTotal = Math.round(subtotal + totalTax + deliveryCharge - discount);

    const vehicle = vehicles.find(v => v.id === orderData.assignedVehicleId);

    const newOrder: Order = {
      id: orderNum,
      orderNumber: orderNum,
      partyId: party.id,
      partyName: party.name,
      partyGstin: party.gstin,
      partyPhone: party.phone,
      partyAddress: `${party.deliveryAddress.line1}, ${party.deliveryAddress.city}`,
      orderDate: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      expectedDeliveryDate: orderData.expectedDeliveryDate,
      status: orderData.assignedVehicleId ? 'OUT_FOR_DELIVERY' : 'PENDING',
      items: orderItems,
      subtotal,
      totalTax,
      discount,
      deliveryCharge,
      grandTotal,
      assignedVehicleId: orderData.assignedVehicleId,
      assignedDriverName: vehicle ? `${vehicle.driverName} (${vehicle.regNumber})` : undefined,
      paymentStatus: 'UNPAID',
      paidAmount: 0,
      notes: orderData.notes,
      createdBy: currentUser.name
    };

    setOrders(prev => [newOrder, ...prev]);
    showToast(`Order ${orderNum} created for ${party.name}`, 'success');
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order status updated to ${status}`, 'info');
  };

  const generateInvoice = (orderId: string): Invoice | null => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return null;

    const party = parties.find(p => p.id === order.partyId);
    if (!party) return null;

    const invNumber = `INV-${new Date().getFullYear()}-${(invoices.length + 1045).toString().padStart(4, '0')}`;
    const isInterstate = party.billingAddress.stateCode !== dealershipConfig.stateCode;

    let cgstSum = 0;
    let sgstSum = 0;
    let igstSum = 0;

    order.items.forEach(it => {
      cgstSum += it.cgstAmount;
      sgstSum += it.sgstAmount;
      igstSum += it.igstAmount;
    });

    const cylinderExchangeSummary = order.items.map(it => {
      const deliveredCount = order.deliveryExecution?.fullDelivered[it.variantId] || it.quantity;
      const collectedEmpty = order.deliveryExecution?.emptyCollected[it.variantId] || 0;
      const partyHolding = party.cylinderHoldings[it.variantId]?.pendingEmpty || 0;

      return {
        variantName: it.variantName,
        deliveredFull: deliveredCount,
        collectedEmpty,
        netOutstandingPartyBalance: partyHolding
      };
    });

    const newInvoice: Invoice = {
      id: invNumber,
      invoiceNumber: invNumber,
      orderId: order.id,
      partyId: party.id,
      partyName: party.name,
      partyGstin: party.gstin,
      partyAddress: `${party.billingAddress.line1}, ${party.billingAddress.city}, ${party.billingAddress.state} - ${party.billingAddress.pincode}`,
      partyStateCode: party.billingAddress.stateCode,
      invoiceDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      placeOfSupply: `${party.billingAddress.state} (${party.billingAddress.stateCode})`,
      isReverseCharge: false,
      vehicleNumber: order.assignedVehicleId ? vehicles.find(v => v.id === order.assignedVehicleId)?.regNumber : undefined,
      items: order.items,
      subtotal: order.subtotal,
      cgstTotal: cgstSum,
      sgstTotal: sgstSum,
      igstTotal: igstSum,
      totalTax: order.totalTax,
      roundOff: order.grandTotal - (order.subtotal + order.totalTax),
      grandTotal: order.grandTotal,
      status: order.paidAmount >= order.grandTotal ? 'PAID' : (order.paidAmount > 0 ? 'PARTIALLY_PAID' : 'ISSUED'),
      paidAmount: order.paidAmount,
      balanceAmount: order.grandTotal - order.paidAmount,
      paymentHistory: order.paidAmount > 0 ? [
        {
          date: new Date().toISOString().slice(0, 10),
          amount: order.paidAmount,
          mode: order.paymentMode || 'CASH',
          notes: 'Settled upon delivery'
        }
      ] : [],
      cylinderExchangeSummary,
      createdBy: currentUser.name
    };

    setInvoices(prev => [newInvoice, ...prev]);
    setOrders(prev => prev.map(o => (o.id === orderId ? { ...o, invoiceId: invNumber } : o)));
    
    // Update party balance
    setParties(prev => prev.map(p => {
      if (p.id !== party.id) return p;
      return {
        ...p,
        currentBalance: p.currentBalance + (order.grandTotal - order.paidAmount)
      };
    }));

    showToast(`GST Tax Invoice ${invNumber} generated!`, 'success');
    return newInvoice;
  };

  const executeDelivery = (deliveryData: {
    orderId: string;
    deliveredFull: Record<string, number>;
    emptyCollected: Record<string, number>;
    defectiveCollected: Record<string, number>;
    recipientName: string;
    recipientSignatureNote?: string;
    paymentCollected: number;
    paymentMode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE' | 'CREDIT';
    generateInvoiceImmediate: boolean;
  }) => {
    const order = orders.find(o => o.id === deliveryData.orderId);
    if (!order) return;

    const party = parties.find(p => p.id === order.partyId);
    if (!party) return;

    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

    // 1. Update Vehicle stock if assigned
    if (order.assignedVehicleId) {
      setVehicles(prev => prev.map(veh => {
        if (veh.id !== order.assignedVehicleId) return veh;
        const newStock = { ...veh.currentStock };
        
        Object.entries(deliveryData.deliveredFull).forEach(([vId, count]) => {
          if (!newStock[vId]) newStock[vId] = { full: 0, empty: 0, defective: 0 };
          newStock[vId].full = Math.max(0, newStock[vId].full - count);
        });

        Object.entries(deliveryData.emptyCollected).forEach(([vId, count]) => {
          if (!newStock[vId]) newStock[vId] = { full: 0, empty: 0, defective: 0 };
          newStock[vId].empty += count;
        });

        Object.entries(deliveryData.defectiveCollected).forEach(([vId, count]) => {
          if (!newStock[vId]) newStock[vId] = { full: 0, empty: 0, defective: 0 };
          newStock[vId].defective += count;
        });

        return { ...veh, currentStock: newStock, lastUpdated: now };
      }));
    }

    // 2. Update Party Cylinder Holdings & Ledger
    const updatedHoldings = { ...party.cylinderHoldings };
    const newLedgerEntries: CylinderLedgerEntry[] = [];

    // Process each variant delivered
    Object.entries(deliveryData.deliveredFull).forEach(([vId, delCount]) => {
      const empCount = deliveryData.emptyCollected[vId] || 0;
      const variant = variants.find(v => v.id === vId);
      const vName = variant ? variant.name : vId;

      if (!updatedHoldings[vId]) {
        updatedHoldings[vId] = { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 };
      }

      const prevPending = updatedHoldings[vId].pendingEmpty;
      const netChange = delCount - empCount; // Delivered 10, got 8 => +2 pending empties
      const runningEmpty = Math.max(0, prevPending + netChange);

      updatedHoldings[vId].issuedFull += delCount;
      updatedHoldings[vId].pendingEmpty = runningEmpty;

      newLedgerEntries.push({
        id: `LED-${Date.now()}-${Math.random().toString().slice(2, 5)}`,
        date: now,
        partyId: party.id,
        partyName: party.name,
        referenceType: 'ORDER_DELIVERY',
        referenceId: order.orderNumber,
        variantId: vId,
        variantName: vName,
        deliveredFull: delCount,
        receivedEmpty: empCount,
        netChange,
        runningEmptyBalance: runningEmpty,
        securityDepositChange: 0,
        notes: `Delivery completed by ${order.assignedDriverName || currentUser.name}. Recipient: ${deliveryData.recipientName}`
      });
    });

    setLedger(prev => [...newLedgerEntries, ...prev]);

    // Update Party state
    setParties(prev => prev.map(p => {
      if (p.id !== party.id) return p;
      return {
        ...p,
        cylinderHoldings: updatedHoldings
      };
    }));

    // 3. Update Order record
    const updatedOrder: Order = {
      ...order,
      status: 'DELIVERED',
      paymentStatus: deliveryData.paymentCollected >= order.grandTotal ? 'PAID' : (deliveryData.paymentCollected > 0 ? 'PARTIALLY_PAID' : 'UNPAID'),
      paymentMode: deliveryData.paymentMode,
      paidAmount: deliveryData.paymentCollected,
      deliveryExecution: {
        deliveredAt: now,
        deliveredBy: order.assignedDriverName || currentUser.name,
        fullDelivered: deliveryData.deliveredFull,
        emptyCollected: deliveryData.emptyCollected,
        defectiveCollected: deliveryData.defectiveCollected,
        recipientName: deliveryData.recipientName,
        recipientSignatureNote: deliveryData.recipientSignatureNote
      }
    };

    setOrders(prev => prev.map(o => (o.id === order.id ? updatedOrder : o)));

    showToast(`Order ${order.orderNumber} delivered & cylinder exchange logged!`, 'success');

    if (deliveryData.generateInvoiceImmediate) {
      setTimeout(() => {
        generateInvoice(order.id);
      }, 200);
    }
  };

  const recordInvoicePayment = (invoiceId: string, payment: {
    amount: number;
    mode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE';
    referenceNo?: string;
    notes?: string;
  }) => {
    const inv = invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    const newPaid = inv.paidAmount + payment.amount;
    const newBal = Math.max(0, inv.grandTotal - newPaid);
    const newStatus = newBal === 0 ? 'PAID' : 'PARTIALLY_PAID';

    const historyEntry = {
      date: new Date().toISOString().slice(0, 10),
      amount: payment.amount,
      mode: payment.mode,
      referenceNo: payment.referenceNo,
      notes: payment.notes
    };

    setInvoices(prev => prev.map(i => {
      if (i.id !== invoiceId) return i;
      return {
        ...i,
        paidAmount: newPaid,
        balanceAmount: newBal,
        status: newStatus,
        paymentHistory: [...i.paymentHistory, historyEntry]
      };
    }));

    // Update Party monetary balance
    setParties(prev => prev.map(p => {
      if (p.id !== inv.partyId) return p;
      return {
        ...p,
        currentBalance: Math.max(0, p.currentBalance - payment.amount)
      };
    }));

    showToast(`Payment of ₹${payment.amount} recorded for ${inv.invoiceNumber}`, 'success');
  };

  const recordCylinderReturnVoucher = (data: {
    partyId: string;
    variantId: string;
    returnedEmptyCount: number;
    refundDepositPerUnit?: number;
    notes?: string;
  }) => {
    const party = parties.find(p => p.id === data.partyId);
    if (!party) return;

    const variant = variants.find(v => v.id === data.variantId);
    const vName = variant ? variant.name : data.variantId;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const voucherNum = `VCH-RET-${Date.now().toString().slice(-4)}`;

    const currentHoldings = party.cylinderHoldings[data.variantId] || { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 };
    const newPendingEmpty = Math.max(0, currentHoldings.pendingEmpty - data.returnedEmptyCount);
    const refundPerUnit = data.refundDepositPerUnit || 0;
    const totalRefund = refundPerUnit * data.returnedEmptyCount;

    // Update Party
    setParties(prev => prev.map(p => {
      if (p.id !== data.partyId) return p;
      return {
        ...p,
        securityDepositBalance: Math.max(0, p.securityDepositBalance - totalRefund),
        cylinderHoldings: {
          ...p.cylinderHoldings,
          [data.variantId]: {
            ...currentHoldings,
            pendingEmpty: newPendingEmpty,
            securityHeld: Math.max(0, currentHoldings.securityHeld - totalRefund)
          }
        }
      };
    }));

    // Inward empty into Godown
    setInventory(prev => {
      const gStock = { ...prev.godownStock };
      if (!gStock[data.variantId]) {
        gStock[data.variantId] = { full: 0, empty: 0, defective: 0, inInspection: 0 };
      }
      gStock[data.variantId].empty += data.returnedEmptyCount;
      return { ...prev, godownStock: gStock };
    });

    // Add Ledger Entry
    const ledgerEntry: CylinderLedgerEntry = {
      id: `LED-${Date.now()}`,
      date: now,
      partyId: party.id,
      partyName: party.name,
      referenceType: 'EMPTY_RETURN_VOUCHER',
      referenceId: voucherNum,
      variantId: data.variantId,
      variantName: vName,
      deliveredFull: 0,
      receivedEmpty: data.returnedEmptyCount,
      netChange: -data.returnedEmptyCount,
      runningEmptyBalance: newPendingEmpty,
      securityDepositChange: -totalRefund,
      notes: data.notes || `Direct empty return voucher. Returned: ${data.returnedEmptyCount} cylinders.`
    };

    setLedger(prev => [ledgerEntry, ...prev]);
    showToast(`Empty Return Voucher ${voucherNum} recorded for ${party.name}`, 'success');
  };

  const recordNewConnectionAllotment = (data: {
    partyId: string;
    variantId: string;
    allottedCount: number;
    securityDepositPerUnit: number;
    notes?: string;
  }) => {
    const party = parties.find(p => p.id === data.partyId);
    if (!party) return;

    const variant = variants.find(v => v.id === data.variantId);
    const vName = variant ? variant.name : data.variantId;
    const now = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
    const voucherNum = `SV-CONN-${Date.now().toString().slice(-4)}`;
    const totalDeposit = data.securityDepositPerUnit * data.allottedCount;

    const currentHoldings = party.cylinderHoldings[data.variantId] || { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 };
    const newIssuedFull = currentHoldings.issuedFull + data.allottedCount;
    const newPendingEmpty = currentHoldings.pendingEmpty + data.allottedCount;

    // Deduct full from Godown
    setInventory(prev => {
      const gStock = { ...prev.godownStock };
      if (!gStock[data.variantId]) {
        gStock[data.variantId] = { full: 0, empty: 0, defective: 0, inInspection: 0 };
      }
      gStock[data.variantId].full = Math.max(0, gStock[data.variantId].full - data.allottedCount);
      return { ...prev, godownStock: gStock };
    });

    // Update Party
    setParties(prev => prev.map(p => {
      if (p.id !== data.partyId) return p;
      return {
        ...p,
        securityDepositBalance: p.securityDepositBalance + totalDeposit,
        cylinderHoldings: {
          ...p.cylinderHoldings,
          [data.variantId]: {
            issuedFull: newIssuedFull,
            pendingEmpty: newPendingEmpty,
            securityHeld: currentHoldings.securityHeld + totalDeposit
          }
        }
      };
    }));

    // Add Ledger Entry
    const ledgerEntry: CylinderLedgerEntry = {
      id: `LED-${Date.now()}`,
      date: now,
      partyId: party.id,
      partyName: party.name,
      referenceType: 'NEW_CONNECTION_ALLOTMENT',
      referenceId: voucherNum,
      variantId: data.variantId,
      variantName: vName,
      deliveredFull: data.allottedCount,
      receivedEmpty: 0,
      netChange: data.allottedCount,
      runningEmptyBalance: newPendingEmpty,
      securityDepositChange: totalDeposit,
      notes: data.notes || `Subscription voucher #SV-${party.code}. Security collected: ₹${totalDeposit}`
    };

    setLedger(prev => [ledgerEntry, ...prev]);
    showToast(`New Connection Subscription ${voucherNum} generated!`, 'success');
  };

  const updatePlantContract = (updates: Partial<PlantContract>) => {
    setPlantContract(prev => ({ ...prev, ...updates }));
    showToast('Plant contract allocation details updated', 'success');
  };

  const resetAllData = () => {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
    setCurrentUser(initialUsers[0]);
    setUsers(initialUsers);
    setDealershipConfig(initialDealershipConfig);
    setVariants(initialVariants);
    setVehicles(initialVehicles);
    setParties(initialParties);
    setInventory(initialInventoryStock);
    setTransfers(initialTransfers);
    setOrders(initialOrders);
    setInvoices(initialInvoices);
    setLedger(initialLedgerEntries);
    setPlantContract(initialPlantContract);
    showToast('System reset to demo dealership data', 'info');
  };

  const getAggregates = () => {
    let totalGodownFull = 0;
    let totalGodownEmpty = 0;
    (Object.values(inventory.godownStock) as GodownStockItem[]).forEach(s => {
      totalGodownFull += s.full;
      totalGodownEmpty += s.empty;
    });

    let totalVehicleFull = 0;
    let totalVehicleEmpty = 0;
    vehicles.forEach(v => {
      (Object.values(v.currentStock) as VehicleStockItem[]).forEach(s => {
        totalVehicleFull += s.full;
        totalVehicleEmpty += s.empty;
      });
    });

    let totalPlantRefill = 0;
    (Object.values(inventory.plantStock) as PlantStockItem[]).forEach(s => {
      totalPlantRefill += s.sentForRefill;
    });

    let totalPartyOutstandingEmpty = 0;
    parties.forEach(p => {
      (Object.values(p.cylinderHoldings || {}) as CylinderHoldingItem[]).forEach(h => {
        totalPartyOutstandingEmpty += h.pendingEmpty;
      });
    });

    const totalCirculatingCylinders =
      totalGodownFull +
      totalGodownEmpty +
      totalVehicleFull +
      totalVehicleEmpty +
      totalPlantRefill +
      totalPartyOutstandingEmpty;

    const totalPendingOrders = orders.filter(o => o.status === 'PENDING' || o.status === 'OUT_FOR_DELIVERY').length;
    const totalDeliveredToday = orders.filter(o => o.status === 'DELIVERED').length;

    const totalUnpaidAmount = invoices.reduce((sum, inv) => sum + inv.balanceAmount, 0);
    const monthlyRevenue = invoices.reduce((sum, inv) => sum + inv.grandTotal, 0);

    return {
      totalGodownFull,
      totalGodownEmpty,
      totalVehicleFull,
      totalVehicleEmpty,
      totalPlantRefill,
      totalPartyOutstandingEmpty,
      totalCirculatingCylinders,
      totalPendingOrders,
      totalDeliveredToday,
      totalUnpaidAmount,
      monthlyRevenue
    };
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        dealershipConfig,
        variants,
        vehicles,
        parties,
        inventory,
        transfers,
        orders,
        invoices,
        ledger,
        plantContract,
        activeTab,
        setActiveTab,
        toasts,
        showToast,
        removeToast,
        switchUser,
        switchRole,
        addUser,
        updateUser,
        deleteUser,
        updateDealershipConfig,
        addVariant,
        updateVariant,
        addParty,
        updateParty,
        deleteParty,
        createStockTransfer,
        updateVehicle,
        createOrder,
        updateOrderStatus,
        executeDelivery,
        generateInvoice,
        recordInvoicePayment,
        recordCylinderReturnVoucher,
        recordNewConnectionAllotment,
        updatePlantContract,
        resetAllData,
        getAggregates
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
