export type UserRole = 'ADMIN' | 'STAFF';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  designation: string;
  status: 'ACTIVE' | 'INACTIVE';
  avatar?: string;
  lastLogin?: string;
}

export interface CylinderHoldingItem {
  issuedFull: number; // Total currently in possession
  pendingEmpty: number; // Empties they owe back to agency
  securityHeld: number; // Security deposit recorded for this variant
}

export interface VehicleStockItem {
  full: number;
  empty: number;
  defective: number;
}

export interface GodownStockItem {
  full: number;
  empty: number;
  defective: number;
  inInspection: number;
}

export interface PlantStockItem {
  sentForRefill: number;
  receivedPendingVerification?: number;
}

export interface CylinderVariant {
  id: string;
  code: string;
  name: string; // e.g. 14.2kg Domestic, 19kg Commercial Red
  gasType: 'LPG' | 'COMMERCIAL_LPG' | 'DOMESTIC_LPG' | 'INDUSTRIAL_PROPANE';
  category: 'DOMESTIC' | 'COMMERCIAL' | 'INDUSTRIAL';
  capacityKg: number;
  tareWeightKg: number;
  grossWeightKg?: number;
  hsnCode: string;
  gstRatePercent: number; // 5% for domestic/small, 18% for commercial/industrial
  gstRate: number; // Alias for UI
  securityDeposit: number; // Deposit per cylinder
  refillPrice: number; // Base selling price excluding tax
  baseRefillPrice: number; // Alias for UI
  colorCode: string;
  valveType: string;
  active: boolean;
}

export interface Party {
  id: string;
  code: string; // e.g. PTY-1001
  name: string;
  tradeName?: string;
  category: 'COMMERCIAL' | 'INDUSTRIAL' | 'BULK_CONSUMER' | 'INSTITUTIONAL' | 'RETAIL_AGENT' | 'DOMESTIC';
  stage: 'ACTIVE' | 'ONBOARDING' | 'VERIFIED' | 'SUSPENDED';
  contactPerson: string;
  phone: string;
  email: string;
  gstin?: string;
  pan?: string;
  billingAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
    stateCode: string; // e.g. "07" for Delhi, "27" for Maharashtra
  };
  deliveryAddress: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
    routeZone: string;
  };
  assignedVehicleId?: string;
  creditLimit: number;
  currentBalance: number; // positive means party owes money, negative means advance
  securityDepositBalance: number; // Total security deposit held with dealership
  cylinderHoldings: Record<string, CylinderHoldingItem>;
  contractLimit: number; // Max cylinders party is allowed to hold
  notes?: string;
  createdAt: string;
}

export interface Vehicle {
  id: string;
  regNumber: string; // e.g. DL-01-AB-4567
  vehicleType: 'TATA_ACE' | 'BOLERO_MAX' | 'EICHER_PRO' | 'AUTO_RICKSHAW';
  driverName: string;
  driverPhone: string;
  capacityCylinders: number;
  assignedRoute: string;
  status: 'ACTIVE' | 'ON_DELIVERY' | 'MAINTENANCE' | 'OFF_DUTY';
  currentStock: Record<string, VehicleStockItem>;
  lastUpdated: string;
}

export interface InventoryLocationStock {
  godownStock: Record<string, GodownStockItem>;
  plantStock: Record<string, PlantStockItem>;
}

export type TransferType =
  | 'GODOWN_TO_VEHICLE' // Loading delivery vehicle
  | 'VEHICLE_TO_GODOWN' // Unloading empties/returns at end of day
  | 'GODOWN_TO_PLANT'   // Sending empty batch to OMC bottling plant
  | 'PLANT_TO_GODOWN'   // Inward filled batch from OMC plant
  | 'DEFECTIVE_QUARANTINE'; // Marking damaged cylinder

export interface StockTransfer {
  id: string;
  transferNumber: string; // e.g. TRF-2026-0042
  type: TransferType;
  date: string;
  fromLocation: string;
  toLocation: string;
  vehicleId?: string;
  driverName?: string;
  items: {
    variantId: string;
    variantName: string;
    count: number;
    condition: 'FULL' | 'EMPTY' | 'DEFECTIVE';
  }[];
  challanNumber?: string;
  notes?: string;
  status: 'COMPLETED' | 'PENDING_APPROVAL' | 'CANCELLED';
  createdBy: string;
}

export type OrderStatus = 'PENDING' | 'ASSIGNED' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem {
  variantId: string;
  variantName: string;
  quantity: number;
  unitPrice: number;
  gstRate: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. ORD-2026-0812
  partyId: string;
  partyName: string;
  partyGstin?: string;
  partyPhone: string;
  partyAddress: string;
  orderDate: string;
  expectedDeliveryDate: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  totalTax: number;
  discount: number;
  deliveryCharge: number;
  grandTotal: number;
  assignedVehicleId?: string;
  assignedDriverName?: string;
  invoiceId?: string;
  paymentStatus: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID';
  paymentMode?: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE' | 'CREDIT';
  paidAmount: number;
  deliveryExecution?: {
    deliveredAt: string;
    deliveredBy: string;
    fullDelivered: Record<string, number>;
    emptyCollected: Record<string, number>;
    defectiveCollected: Record<string, number>;
    recipientName: string;
    recipientSignatureNote?: string;
  };
  notes?: string;
  createdBy: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string; // e.g. INV-2026-1045
  orderId: string;
  partyId: string;
  partyName: string;
  partyGstin?: string;
  partyAddress: string;
  partyStateCode: string;
  invoiceDate: string;
  dueDate: string;
  placeOfSupply: string;
  isReverseCharge: boolean;
  vehicleNumber?: string;
  items: OrderItem[];
  subtotal: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
  status: 'ISSUED' | 'PAID' | 'PARTIALLY_PAID' | 'CANCELLED';
  paidAmount: number;
  balanceAmount: number;
  paymentHistory: {
    date: string;
    amount: number;
    mode: 'CASH' | 'UPI' | 'NEFT' | 'CHEQUE';
    referenceNo?: string;
    notes?: string;
  }[];
  cylinderExchangeSummary: {
    variantName: string;
    deliveredFull: number;
    collectedEmpty: number;
    netOutstandingPartyBalance: number;
  }[];
  createdBy: string;
}

export interface CylinderLedgerEntry {
  id: string;
  date: string;
  partyId: string;
  partyName: string;
  referenceType: 'ORDER_DELIVERY' | 'EMPTY_RETURN_VOUCHER' | 'NEW_CONNECTION_ALLOTMENT' | 'SECURITY_REFUND' | 'AUDIT_ADJUSTMENT';
  referenceId: string; // Order ID or Voucher ID
  variantId: string;
  variantName: string;
  deliveredFull: number;
  receivedEmpty: number;
  netChange: number; // positive means customer holds more empties, negative means returned
  runningEmptyBalance: number;
  securityDepositChange: number;
  notes?: string;
}

export interface PlantContract {
  omcName: string; // e.g. Indian Oil Corporation Limited (IOCL - Indane)
  distributorshipCode: string;
  contractedCylinderQuota: number; // Total cylinders dealership is authorized to circulate
  activeCylindersInCirculation: number;
  plantRefillPending: number;
  securityDepositPerUnit: number;
  totalSecurityPaidToPlant: number;
  bottlingPlantLocation: string;
  sapContractNumber: string;
  lastAuditDate: string;
}

export interface DealershipConfig {
  agencyName: string;
  tagline: string;
  omcBrand: 'INDANE' | 'BHARAT_GAS' | 'HP_GAS' | 'SUPER_GAS' | 'TOTAL_ENERGIES';
  distributorSapCode: string;
  gstin: string;
  pan: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  stateCode: string;
  bankDetails: {
    bankName: string;
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    branch: string;
    upiId: string;
  };
  termsAndConditions: string[];
}
