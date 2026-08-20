import {
  CylinderVariant,
  DealershipConfig,
  InventoryLocationStock,
  Invoice,
  Order,
  Party,
  PlantContract,
  StockTransfer,
  User,
  Vehicle,
  CylinderLedgerEntry
} from '../types';

export const initialDealershipConfig: DealershipConfig = {
  agencyName: 'Apex Indane LPG Energy Distribution',
  tagline: 'Authorized Commercial & Domestic LPG Dealership',
  omcBrand: 'INDANE',
  distributorSapCode: 'IND-DL-784920',
  gstin: '07AAACA4928P1Z8',
  pan: 'AAACA4928P',
  phone: '+91 98712 34567',
  email: 'operations@apexindanelpg.in',
  address: 'Plot No. 48-B, Okhla Industrial Area Phase-II',
  city: 'New Delhi',
  state: 'Delhi',
  pincode: '110020',
  stateCode: '07',
  bankDetails: {
    bankName: 'HDFC Bank Ltd',
    accountName: 'APEX INDANE LPG DISTRIBUTION',
    accountNumber: '50200084928412',
    ifscCode: 'HDFC0001208',
    branch: 'Okhla Phase-II, New Delhi',
    upiId: 'apexdealership@hdfcbank'
  },
  termsAndConditions: [
    'Empty cylinders must be returned in sound condition with cap intact.',
    'Security deposit is refundable upon surrender of original subscription voucher.',
    'Interest @18% p.a. will be levied on bills unpaid past 15 days credit period.',
    'Goods once supplied cannot be taken back except standard empty cylinder exchange.',
    'Subject to Delhi Jurisdiction only.'
  ]
};

export const initialUsers: User[] = [
  {
    id: 'USR-01',
    name: 'Rajesh Sharma',
    email: 'admin@apexindane.com',
    role: 'ADMIN',
    phone: '+91 98110 99887',
    designation: 'Managing Director / Dealership Owner',
    status: 'ACTIVE',
    lastLogin: '2026-08-19 09:30 AM'
  },
  {
    id: 'USR-02',
    name: 'Pooja Verma',
    email: 'pooja.billing@apexindane.com',
    role: 'STAFF',
    phone: '+91 98711 22334',
    designation: 'Senior Billing & GST Operator',
    status: 'ACTIVE',
    lastLogin: '2026-08-19 08:45 AM'
  },
  {
    id: 'USR-03',
    name: 'Amit Kumar',
    email: 'amit.dispatch@apexindane.com',
    role: 'STAFF',
    phone: '+91 99100 44556',
    designation: 'Fleet Dispatch & Godown Supervisor',
    status: 'ACTIVE',
    lastLogin: '2026-08-19 08:15 AM'
  }
];

export const initialVariants: CylinderVariant[] = [
  {
    id: 'VAR-19KG-COMM',
    code: '19KG-COMM',
    name: '19 kg Commercial LPG (Red)',
    gasType: 'COMMERCIAL_LPG',
    category: 'COMMERCIAL',
    capacityKg: 19.0,
    tareWeightKg: 17.5,
    grossWeightKg: 36.5,
    hsnCode: '27111200',
    gstRatePercent: 18,
    gstRate: 18,
    securityDeposit: 3500,
    refillPrice: 1780,
    baseRefillPrice: 1780,
    colorCode: '#E53E3E',
    valveType: 'SC Valve 25.6mm',
    active: true
  },
  {
    id: 'VAR-47KG-IND',
    code: '47.5KG-IND',
    name: '47.5 kg Industrial Bulk (Jumbo)',
    gasType: 'INDUSTRIAL_PROPANE',
    category: 'INDUSTRIAL',
    capacityKg: 47.5,
    tareWeightKg: 38.0,
    grossWeightKg: 85.5,
    hsnCode: '27111200',
    gstRatePercent: 18,
    gstRate: 18,
    securityDeposit: 7500,
    refillPrice: 4450,
    baseRefillPrice: 4450,
    colorCode: '#2B6CB0',
    valveType: 'LOT Valve (Liquid Off-Take)',
    active: true
  },
  {
    id: 'VAR-19KG-NANO',
    code: '19KG-NANO',
    name: '19 kg Nanocut High-Temp Cutting Gas',
    gasType: 'INDUSTRIAL_PROPANE',
    category: 'INDUSTRIAL',
    capacityKg: 19.0,
    tareWeightKg: 17.8,
    grossWeightKg: 36.8,
    hsnCode: '27111200',
    gstRatePercent: 18,
    gstRate: 18,
    securityDeposit: 4000,
    refillPrice: 1980,
    baseRefillPrice: 1980,
    colorCode: '#DD6B20',
    valveType: 'Compact Regulated Valve',
    active: true
  },
  {
    id: 'VAR-14KG-DOM',
    code: '14.2KG-DOM',
    name: '14.2 kg Subsidized Domestic',
    gasType: 'DOMESTIC_LPG',
    category: 'DOMESTIC',
    capacityKg: 14.2,
    tareWeightKg: 15.3,
    grossWeightKg: 29.5,
    hsnCode: '27111200',
    gstRatePercent: 5,
    gstRate: 5,
    securityDeposit: 2200,
    refillPrice: 850,
    baseRefillPrice: 850,
    colorCode: '#C53030',
    valveType: 'Self-Closing Pin Valve',
    active: true
  },
  {
    id: 'VAR-5KG-FTL',
    code: '5KG-COMM',
    name: '5 kg Commercial FTL / Mini',
    gasType: 'COMMERCIAL_LPG',
    category: 'COMMERCIAL',
    capacityKg: 5.0,
    tareWeightKg: 6.2,
    grossWeightKg: 11.2,
    hsnCode: '27111200',
    gstRatePercent: 5,
    gstRate: 5,
    securityDeposit: 1400,
    refillPrice: 360,
    baseRefillPrice: 360,
    colorCode: '#319795',
    valveType: 'Standard 20mm',
    active: true
  }
];

export const initialVehicles: Vehicle[] = [
  {
    id: 'VEH-01',
    regNumber: 'DL-01-EA-8812',
    vehicleType: 'TATA_ACE',
    driverName: 'Suresh Yadav',
    driverPhone: '+91 98733 11223',
    capacityCylinders: 45,
    assignedRoute: 'South Delhi Commercial Cluster (Okhla / Nehru Place)',
    status: 'ON_DELIVERY',
    currentStock: {
      'VAR-19KG-COMM': { full: 18, empty: 8, defective: 0 },
      'VAR-47KG-IND': { full: 2, empty: 1, defective: 0 },
      'VAR-19KG-NANO': { full: 4, empty: 0, defective: 0 },
      'VAR-14KG-DOM': { full: 0, empty: 0, defective: 0 },
      'VAR-5KG-FTL': { full: 5, empty: 2, defective: 0 }
    },
    lastUpdated: '2026-08-19 09:15 AM'
  },
  {
    id: 'VEH-02',
    regNumber: 'DL-04-CB-3390',
    vehicleType: 'BOLERO_MAX',
    driverName: 'Mahesh Pal',
    driverPhone: '+91 98114 55667',
    capacityCylinders: 60,
    assignedRoute: 'Connaught Place & Central Hotel Belt',
    status: 'ON_DELIVERY',
    currentStock: {
      'VAR-19KG-COMM': { full: 26, empty: 14, defective: 1 },
      'VAR-47KG-IND': { full: 4, empty: 2, defective: 0 },
      'VAR-19KG-NANO': { full: 0, empty: 0, defective: 0 },
      'VAR-14KG-DOM': { full: 0, empty: 0, defective: 0 },
      'VAR-5KG-FTL': { full: 4, empty: 1, defective: 0 }
    },
    lastUpdated: '2026-08-19 08:50 AM'
  },
  {
    id: 'VEH-03',
    regNumber: 'DL-01-TC-9102',
    vehicleType: 'EICHER_PRO',
    driverName: 'Rameshwar Singh',
    driverPhone: '+91 97188 77889',
    capacityCylinders: 120,
    assignedRoute: 'Faridabad Industrial Corridor & Bulk Foundries',
    status: 'ACTIVE',
    currentStock: {
      'VAR-19KG-COMM': { full: 10, empty: 5, defective: 0 },
      'VAR-47KG-IND': { full: 22, empty: 12, defective: 0 },
      'VAR-19KG-NANO': { full: 15, empty: 4, defective: 0 },
      'VAR-14KG-DOM': { full: 0, empty: 0, defective: 0 },
      'VAR-5KG-FTL': { full: 0, empty: 0, defective: 0 }
    },
    lastUpdated: '2026-08-19 07:30 AM'
  },
  {
    id: 'VEH-04',
    regNumber: 'DL-07-AR-5541',
    vehicleType: 'AUTO_RICKSHAW',
    driverName: 'Manoj Gupta',
    driverPhone: '+91 98990 12349',
    capacityCylinders: 25,
    assignedRoute: 'Lajpat Nagar & Defence Colony Food Hub',
    status: 'ACTIVE',
    currentStock: {
      'VAR-19KG-COMM': { full: 12, empty: 4, defective: 0 },
      'VAR-47KG-IND': { full: 0, empty: 0, defective: 0 },
      'VAR-19KG-NANO': { full: 0, empty: 0, defective: 0 },
      'VAR-14KG-DOM': { full: 0, empty: 0, defective: 0 },
      'VAR-5KG-FTL': { full: 8, empty: 3, defective: 0 }
    },
    lastUpdated: '2026-08-19 10:00 AM'
  }
];

export const initialParties: Party[] = [
  {
    id: 'PTY-1001',
    code: 'PTY-1001',
    name: 'The Grand Palace Hotel & Convention',
    tradeName: 'Grand Palace Hospitality Pvt Ltd',
    category: 'COMMERCIAL',
    stage: 'VERIFIED',
    contactPerson: 'Mr. Alok Singhal (F&B Director)',
    phone: '+91 98111 20011',
    email: 'purchase@grandpalacedelhi.com',
    gstin: '07AAACG1928K1ZX',
    pan: 'AAACG1928K',
    billingAddress: {
      line1: 'Barakhamba Road, Connaught Place',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      stateCode: '07'
    },
    deliveryAddress: {
      line1: 'Service Gate 3, Grand Palace, Barakhamba Road',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110001',
      routeZone: 'Central Hotel Belt'
    },
    assignedVehicleId: 'VEH-02',
    creditLimit: 150000,
    currentBalance: 42800,
    securityDepositBalance: 105000,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 28, pendingEmpty: 16, securityHeld: 98000 },
      'VAR-47KG-IND': { issuedFull: 2, pendingEmpty: 1, securityHeld: 15000 },
      'VAR-19KG-NANO': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 }
    },
    contractLimit: 35,
    notes: 'Premium 5-star hotel client. Requires early morning deliveries before 8:00 AM.',
    createdAt: '2025-11-10'
  },
  {
    id: 'PTY-1002',
    code: 'PTY-1002',
    name: 'Spice Symphony Gourmet Kitchens',
    tradeName: 'Spice Symphony Resto Pvt Ltd',
    category: 'COMMERCIAL',
    stage: 'ACTIVE',
    contactPerson: 'Chef Vikas Chawla',
    phone: '+91 98710 44551',
    email: 'kitchen@spicesymphony.in',
    gstin: '07AABCS3389J1ZQ',
    pan: 'AABCS3389J',
    billingAddress: {
      line1: 'M-Block Market, Greater Kailash-II',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110048',
      stateCode: '07'
    },
    deliveryAddress: {
      line1: 'Kitchen Rear Entry, M-14, GK-II',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110048',
      routeZone: 'South Delhi Commercial Cluster'
    },
    assignedVehicleId: 'VEH-01',
    creditLimit: 60000,
    currentBalance: 18450,
    securityDepositBalance: 42000,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 12, pendingEmpty: 6, securityHeld: 42000 },
      'VAR-47KG-IND': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-19KG-NANO': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 2, pendingEmpty: 1, securityHeld: 2800 }
    },
    contractLimit: 15,
    notes: 'High turnover restaurant. Re-orders every 3 days.',
    createdAt: '2025-12-04'
  },
  {
    id: 'PTY-1003',
    code: 'PTY-1003',
    name: 'Apex Metal Alloys & Forgings',
    tradeName: 'Apex Alloys Manufacturing LLP',
    category: 'INDUSTRIAL',
    stage: 'VERIFIED',
    contactPerson: 'Sanjay Deshmukh (Works Manager)',
    phone: '+91 99112 88990',
    email: 'procurement@apexalloys.com',
    gstin: '06AACFA8821N1ZM', // Haryana GST (IGST case)
    pan: 'AACFA8821N',
    billingAddress: {
      line1: 'Sector 24, Industrial Area',
      city: 'Faridabad',
      state: 'Haryana',
      pincode: '121005',
      stateCode: '06'
    },
    deliveryAddress: {
      line1: 'Plant Shed 4, Sector 24',
      city: 'Faridabad',
      state: 'Haryana',
      pincode: '121005',
      routeZone: 'Faridabad Industrial Corridor'
    },
    assignedVehicleId: 'VEH-03',
    creditLimit: 250000,
    currentBalance: 88500,
    securityDepositBalance: 187500,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-47KG-IND': { issuedFull: 20, pendingEmpty: 14, securityHeld: 150000 },
      'VAR-19KG-NANO': { issuedFull: 10, pendingEmpty: 5, securityHeld: 40000 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 }
    },
    contractLimit: 35,
    notes: 'Uses 47.5kg LOT cylinders for furnace heating & Nanocut for plasma torch cutting.',
    createdAt: '2025-09-18'
  },
  {
    id: 'PTY-1004',
    code: 'PTY-1004',
    name: 'Horizon Multi-Specialty Hospital',
    tradeName: 'Horizon Healthcare Society',
    category: 'INSTITUTIONAL',
    stage: 'ACTIVE',
    contactPerson: 'Dr. Neeraj Mathur (Admin Head)',
    phone: '+91 98103 44112',
    email: 'admin@horizonhospital.org',
    gstin: '07AAABH7781R1ZL',
    pan: 'AAABH7781R',
    billingAddress: {
      line1: 'Institutional Area, Saket',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110017',
      stateCode: '07'
    },
    deliveryAddress: {
      line1: 'Canteen & Central Sterilization Unit, Basement-2',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110017',
      routeZone: 'South Delhi Commercial Cluster'
    },
    assignedVehicleId: 'VEH-01',
    creditLimit: 100000,
    currentBalance: 0,
    securityDepositBalance: 52500,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 15, pendingEmpty: 4, securityHeld: 52500 },
      'VAR-47KG-IND': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-19KG-NANO': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 }
    },
    contractLimit: 20,
    notes: 'Zero-delay priority hospital account. Immediate cylinder swap required.',
    createdAt: '2025-10-15'
  },
  {
    id: 'PTY-1005',
    code: 'PTY-1005',
    name: 'Royal Star Caterers & Event Banquets',
    tradeName: 'Royal Star Hospitality',
    category: 'COMMERCIAL',
    stage: 'ACTIVE',
    contactPerson: 'Karan Mehra',
    phone: '+91 98715 66778',
    email: 'events@royalstarcaterers.com',
    gstin: '07AABCR9912D1ZW',
    pan: 'AABCR9912D',
    billingAddress: {
      line1: 'Main Ring Road, Lajpat Nagar-IV',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110024',
      stateCode: '07'
    },
    deliveryAddress: {
      line1: 'Godown & Prep Kitchen, Lajpat Nagar-IV',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110024',
      routeZone: 'Lajpat Nagar & Defence Colony Food Hub'
    },
    assignedVehicleId: 'VEH-04',
    creditLimit: 80000,
    currentBalance: 24500,
    securityDepositBalance: 63000,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 16, pendingEmpty: 8, securityHeld: 56000 },
      'VAR-47KG-IND': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-19KG-NANO': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 6, pendingEmpty: 3, securityHeld: 8400 }
    },
    contractLimit: 25,
    notes: 'Weekend surge demand. Delivers 5kg mini cylinders for outdoor live barbecue counters.',
    createdAt: '2026-01-12'
  },
  {
    id: 'PTY-1006',
    code: 'PTY-1006',
    name: 'Sunrise Artisan Bakery & Confectionery',
    tradeName: 'Sunrise Foods',
    category: 'COMMERCIAL',
    stage: 'ACTIVE',
    contactPerson: 'Sunita Rawat',
    phone: '+91 98118 77665',
    email: 'orders@sunrisebakery.com',
    gstin: '07AACFS4412M1ZT',
    pan: 'AACFS4412M',
    billingAddress: {
      line1: 'Shop 18, Defence Colony Flyover Market',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110024',
      stateCode: '07'
    },
    deliveryAddress: {
      line1: 'Bakehouse unit, Shop 18-Rear',
      city: 'New Delhi',
      state: 'Delhi',
      pincode: '110024',
      routeZone: 'Lajpat Nagar & Defence Colony Food Hub'
    },
    assignedVehicleId: 'VEH-04',
    creditLimit: 40000,
    currentBalance: 6500,
    securityDepositBalance: 28000,
    cylinderHoldings: {
      'VAR-19KG-COMM': { issuedFull: 8, pendingEmpty: 3, securityHeld: 28000 },
      'VAR-47KG-IND': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-19KG-NANO': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-14KG-DOM': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 },
      'VAR-5KG-FTL': { issuedFull: 0, pendingEmpty: 0, securityHeld: 0 }
    },
    contractLimit: 10,
    notes: 'Operates two rotary deck ovens on 19kg commercial LPG.',
    createdAt: '2026-02-01'
  }
];

export const initialInventoryStock: InventoryLocationStock = {
  godownStock: {
    'VAR-19KG-COMM': { full: 185, empty: 92, defective: 4, inInspection: 8 },
    'VAR-47KG-IND': { full: 48, empty: 26, defective: 1, inInspection: 3 },
    'VAR-19KG-NANO': { full: 35, empty: 14, defective: 0, inInspection: 2 },
    'VAR-14KG-DOM': { full: 420, empty: 180, defective: 6, inInspection: 12 },
    'VAR-5KG-FTL': { full: 90, empty: 35, defective: 2, inInspection: 4 }
  },
  plantStock: {
    'VAR-19KG-COMM': { sentForRefill: 110, receivedPendingVerification: 0 },
    'VAR-47KG-IND': { sentForRefill: 30, receivedPendingVerification: 0 },
    'VAR-19KG-NANO': { sentForRefill: 15, receivedPendingVerification: 0 },
    'VAR-14KG-DOM': { sentForRefill: 250, receivedPendingVerification: 0 },
    'VAR-5KG-FTL': { sentForRefill: 40, receivedPendingVerification: 0 }
  }
};

export const initialPlantContract: PlantContract = {
  omcName: 'Indian Oil Corporation Limited (IOCL - Indane)',
  distributorshipCode: 'IND-DL-784920',
  contractedCylinderQuota: 2500, // Total sanctioned cylinder fleet
  activeCylindersInCirculation: 1980,
  plantRefillPending: 445,
  securityDepositPerUnit: 2500,
  totalSecurityPaidToPlant: 6250000,
  bottlingPlantLocation: 'IOCL LPG Bottling Plant, Tikrikalan, New Delhi',
  sapContractNumber: 'IOCL-SAP-2024-88419',
  lastAuditDate: '2026-08-01'
};

export const initialOrders: Order[] = [
  {
    id: 'ORD-2026-0810',
    orderNumber: 'ORD-2026-0810',
    partyId: 'PTY-1001',
    partyName: 'The Grand Palace Hotel & Convention',
    partyGstin: '07AAACG1928K1ZX',
    partyPhone: '+91 98111 20011',
    partyAddress: 'Barakhamba Road, Connaught Place, New Delhi',
    orderDate: '2026-08-19 08:30 AM',
    expectedDeliveryDate: '2026-08-19',
    status: 'OUT_FOR_DELIVERY',
    items: [
      {
        variantId: 'VAR-19KG-COMM',
        variantName: '19 kg Commercial LPG (Red)',
        quantity: 10,
        unitPrice: 1780,
        gstRate: 18,
        taxableAmount: 17800,
        cgstAmount: 1602,
        sgstAmount: 1602,
        igstAmount: 0,
        totalAmount: 21004
      },
      {
        variantId: 'VAR-47KG-IND',
        variantName: '47.5 kg Industrial Bulk (Jumbo)',
        quantity: 2,
        unitPrice: 4450,
        gstRate: 18,
        taxableAmount: 8900,
        cgstAmount: 801,
        sgstAmount: 801,
        igstAmount: 0,
        totalAmount: 10502
      }
    ],
    subtotal: 26700,
    totalTax: 4806,
    discount: 0,
    deliveryCharge: 0,
    grandTotal: 31506,
    assignedVehicleId: 'VEH-02',
    assignedDriverName: 'Mahesh Pal (DL-04-CB-3390)',
    paymentStatus: 'UNPAID',
    paidAmount: 0,
    notes: 'Urgent banquet order. Check valve seal caps before delivery.',
    createdBy: 'Pooja Verma'
  },
  {
    id: 'ORD-2026-0809',
    orderNumber: 'ORD-2026-0809',
    partyId: 'PTY-1002',
    partyName: 'Spice Symphony Gourmet Kitchens',
    partyGstin: '07AABCS3389J1ZQ',
    partyPhone: '+91 98710 44551',
    partyAddress: 'M-Block Market, Greater Kailash-II, New Delhi',
    orderDate: '2026-08-19 09:00 AM',
    expectedDeliveryDate: '2026-08-19',
    status: 'OUT_FOR_DELIVERY',
    items: [
      {
        variantId: 'VAR-19KG-COMM',
        variantName: '19 kg Commercial LPG (Red)',
        quantity: 6,
        unitPrice: 1780,
        gstRate: 18,
        taxableAmount: 10680,
        cgstAmount: 961.2,
        sgstAmount: 961.2,
        igstAmount: 0,
        totalAmount: 12602.4
      }
    ],
    subtotal: 10680,
    totalTax: 1922.4,
    discount: 0,
    deliveryCharge: 0,
    grandTotal: 12602,
    assignedVehicleId: 'VEH-01',
    assignedDriverName: 'Suresh Yadav (DL-01-EA-8812)',
    paymentStatus: 'UNPAID',
    paidAmount: 0,
    notes: 'Regular replenishment. Expect 6 empty cylinders exchange.',
    createdBy: 'Pooja Verma'
  },
  {
    id: 'ORD-2026-0808',
    orderNumber: 'ORD-2026-0808',
    partyId: 'PTY-1004',
    partyName: 'Horizon Multi-Specialty Hospital',
    partyGstin: '07AAABH7781R1ZL',
    partyPhone: '+91 98103 44112',
    partyAddress: 'Institutional Area, Saket, New Delhi',
    orderDate: '2026-08-18 10:30 AM',
    expectedDeliveryDate: '2026-08-18',
    status: 'DELIVERED',
    items: [
      {
        variantId: 'VAR-19KG-COMM',
        variantName: '19 kg Commercial LPG (Red)',
        quantity: 5,
        unitPrice: 1780,
        gstRate: 18,
        taxableAmount: 8900,
        cgstAmount: 801,
        sgstAmount: 801,
        igstAmount: 0,
        totalAmount: 10502
      }
    ],
    subtotal: 8900,
    totalTax: 1602,
    discount: 0,
    deliveryCharge: 0,
    grandTotal: 10502,
    assignedVehicleId: 'VEH-01',
    assignedDriverName: 'Suresh Yadav',
    invoiceId: 'INV-2026-1044',
    paymentStatus: 'PAID',
    paymentMode: 'NEFT',
    paidAmount: 10502,
    deliveryExecution: {
      deliveredAt: '2026-08-18 02:45 PM',
      deliveredBy: 'Suresh Yadav',
      fullDelivered: { 'VAR-19KG-COMM': 5 },
      emptyCollected: { 'VAR-19KG-COMM': 5 },
      defectiveCollected: { 'VAR-19KG-COMM': 0 },
      recipientName: 'Mr. Ramesh Chand (Store Officer)',
      recipientSignatureNote: 'Signed on paper delivery challan #8819'
    },
    notes: 'Delivered and paid via hospital direct bank transfer.',
    createdBy: 'Amit Kumar'
  },
  {
    id: 'ORD-2026-0807',
    orderNumber: 'ORD-2026-0807',
    partyId: 'PTY-1003',
    partyName: 'Apex Metal Alloys & Forgings',
    partyGstin: '06AACFA8821N1ZM',
    partyPhone: '+91 99112 88990',
    partyAddress: 'Sector 24, Industrial Area, Faridabad',
    orderDate: '2026-08-17 02:15 PM',
    expectedDeliveryDate: '2026-08-18',
    status: 'DELIVERED',
    items: [
      {
        variantId: 'VAR-47KG-IND',
        variantName: '47.5 kg Industrial Bulk (Jumbo)',
        quantity: 8,
        unitPrice: 4450,
        gstRate: 18,
        taxableAmount: 35600,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 6408, // Interstate supply to Haryana
        totalAmount: 42008
      },
      {
        variantId: 'VAR-19KG-NANO',
        variantName: '19 kg Nanocut High-Temp Cutting Gas',
        quantity: 4,
        unitPrice: 1980,
        gstRate: 18,
        taxableAmount: 7920,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 1425.6,
        totalAmount: 9345.6
      }
    ],
    subtotal: 43520,
    totalTax: 7833.6,
    discount: 0,
    deliveryCharge: 0,
    grandTotal: 51354,
    assignedVehicleId: 'VEH-03',
    assignedDriverName: 'Rameshwar Singh',
    invoiceId: 'INV-2026-1043',
    paymentStatus: 'PARTIALLY_PAID',
    paymentMode: 'UPI',
    paidAmount: 25000,
    deliveryExecution: {
      deliveredAt: '2026-08-18 11:30 AM',
      deliveredBy: 'Rameshwar Singh',
      fullDelivered: { 'VAR-47KG-IND': 8, 'VAR-19KG-NANO': 4 },
      emptyCollected: { 'VAR-47KG-IND': 6, 'VAR-19KG-NANO': 3 }, // 2 and 1 empty pending
      defectiveCollected: { 'VAR-47KG-IND': 0, 'VAR-19KG-NANO': 0 },
      recipientName: 'Sanjay Deshmukh',
      recipientSignatureNote: 'Industrial gate pass #GP-449'
    },
    notes: 'Interstate IGST billed. Party promised remaining balance by Friday.',
    createdBy: 'Pooja Verma'
  }
];

export const initialInvoices: Invoice[] = [
  {
    id: 'INV-2026-1044',
    invoiceNumber: 'INV-2026-1044',
    orderId: 'ORD-2026-0808',
    partyId: 'PTY-1004',
    partyName: 'Horizon Multi-Specialty Hospital',
    partyGstin: '07AAABH7781R1ZL',
    partyAddress: 'Institutional Area, Saket, New Delhi - 110017',
    partyStateCode: '07',
    invoiceDate: '2026-08-18',
    dueDate: '2026-09-02',
    placeOfSupply: 'Delhi (07)',
    isReverseCharge: false,
    vehicleNumber: 'DL-01-EA-8812',
    items: [
      {
        variantId: 'VAR-19KG-COMM',
        variantName: '19 kg Commercial LPG (Red)',
        quantity: 5,
        unitPrice: 1780,
        gstRate: 18,
        taxableAmount: 8900,
        cgstAmount: 801,
        sgstAmount: 801,
        igstAmount: 0,
        totalAmount: 10502
      }
    ],
    subtotal: 8900,
    cgstTotal: 801,
    sgstTotal: 801,
    igstTotal: 0,
    totalTax: 1602,
    roundOff: 0,
    grandTotal: 10502,
    status: 'PAID',
    paidAmount: 10502,
    balanceAmount: 0,
    paymentHistory: [
      {
        date: '2026-08-18',
        amount: 10502,
        mode: 'NEFT',
        referenceNo: 'HDFC-N99281048',
        notes: 'Full payment received'
      }
    ],
    cylinderExchangeSummary: [
      {
        variantName: '19 kg Commercial LPG (Red)',
        deliveredFull: 5,
        collectedEmpty: 5,
        netOutstandingPartyBalance: 4
      }
    ],
    createdBy: 'Pooja Verma'
  },
  {
    id: 'INV-2026-1043',
    invoiceNumber: 'INV-2026-1043',
    orderId: 'ORD-2026-0807',
    partyId: 'PTY-1003',
    partyName: 'Apex Metal Alloys & Forgings',
    partyGstin: '06AACFA8821N1ZM',
    partyAddress: 'Sector 24, Industrial Area, Faridabad, Haryana - 121005',
    partyStateCode: '06',
    invoiceDate: '2026-08-18',
    dueDate: '2026-09-02',
    placeOfSupply: 'Haryana (06)',
    isReverseCharge: false,
    vehicleNumber: 'DL-01-TC-9102',
    items: [
      {
        variantId: 'VAR-47KG-IND',
        variantName: '47.5 kg Industrial Bulk (Jumbo)',
        quantity: 8,
        unitPrice: 4450,
        gstRate: 18,
        taxableAmount: 35600,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 6408,
        totalAmount: 42008
      },
      {
        variantId: 'VAR-19KG-NANO',
        variantName: '19 kg Nanocut High-Temp Cutting Gas',
        quantity: 4,
        unitPrice: 1980,
        gstRate: 18,
        taxableAmount: 7920,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 1425.6,
        totalAmount: 9345.6
      }
    ],
    subtotal: 43520,
    cgstTotal: 0,
    sgstTotal: 0,
    igstTotal: 7833.6,
    totalTax: 7833.6,
    roundOff: 0.4,
    grandTotal: 51354,
    status: 'PARTIALLY_PAID',
    paidAmount: 25000,
    balanceAmount: 26354,
    paymentHistory: [
      {
        date: '2026-08-18',
        amount: 25000,
        mode: 'UPI',
        referenceNo: 'UPI-REF-9920194',
        notes: 'Initial advance paid on delivery'
      }
    ],
    cylinderExchangeSummary: [
      {
        variantName: '47.5 kg Industrial Bulk (Jumbo)',
        deliveredFull: 8,
        collectedEmpty: 6,
        netOutstandingPartyBalance: 14
      },
      {
        variantName: '19 kg Nanocut High-Temp Cutting Gas',
        deliveredFull: 4,
        collectedEmpty: 3,
        netOutstandingPartyBalance: 5
      }
    ],
    createdBy: 'Pooja Verma'
  }
];

export const initialTransfers: StockTransfer[] = [
  {
    id: 'TRF-2026-0091',
    transferNumber: 'TRF-2026-0091',
    type: 'GODOWN_TO_VEHICLE',
    date: '2026-08-19 07:15 AM',
    fromLocation: 'Central Godown Okhla',
    toLocation: 'Vehicle DL-01-EA-8812 (Suresh Yadav)',
    vehicleId: 'VEH-01',
    driverName: 'Suresh Yadav',
    items: [
      { variantId: 'VAR-19KG-COMM', variantName: '19 kg Commercial LPG (Red)', count: 24, condition: 'FULL' },
      { variantId: 'VAR-47KG-IND', variantName: '47.5 kg Industrial Bulk (Jumbo)', count: 2, condition: 'FULL' },
      { variantId: 'VAR-19KG-NANO', variantName: '19 kg Nanocut High-Temp Cutting Gas', count: 4, condition: 'FULL' },
      { variantId: 'VAR-5KG-FTL', variantName: '5 kg Commercial FTL / Mini', count: 5, condition: 'FULL' }
    ],
    challanNumber: 'LD-2026-441',
    notes: 'Morning morning route dispatch for South Delhi cluster.',
    status: 'COMPLETED',
    createdBy: 'Amit Kumar'
  },
  {
    id: 'TRF-2026-0090',
    transferNumber: 'TRF-2026-0090',
    type: 'GODOWN_TO_VEHICLE',
    date: '2026-08-19 07:45 AM',
    fromLocation: 'Central Godown Okhla',
    toLocation: 'Vehicle DL-04-CB-3390 (Mahesh Pal)',
    vehicleId: 'VEH-02',
    driverName: 'Mahesh Pal',
    items: [
      { variantId: 'VAR-19KG-COMM', variantName: '19 kg Commercial LPG (Red)', count: 36, condition: 'FULL' },
      { variantId: 'VAR-47KG-IND', variantName: '47.5 kg Industrial Bulk (Jumbo)', count: 4, condition: 'FULL' },
      { variantId: 'VAR-5KG-FTL', variantName: '5 kg Commercial FTL / Mini', count: 4, condition: 'FULL' }
    ],
    challanNumber: 'LD-2026-442',
    notes: 'Central Delhi hotel route loading.',
    status: 'COMPLETED',
    createdBy: 'Amit Kumar'
  },
  {
    id: 'TRF-2026-0089',
    transferNumber: 'TRF-2026-0089',
    type: 'GODOWN_TO_PLANT',
    date: '2026-08-18 03:30 PM',
    fromLocation: 'Central Godown Okhla',
    toLocation: 'IOCL LPG Bottling Plant, Tikrikalan',
    items: [
      { variantId: 'VAR-19KG-COMM', variantName: '19 kg Commercial LPG (Red)', count: 110, condition: 'EMPTY' },
      { variantId: 'VAR-47KG-IND', variantName: '47.5 kg Industrial Bulk (Jumbo)', count: 30, condition: 'EMPTY' },
      { variantId: 'VAR-14KG-DOM', variantName: '14.2 kg Subsidized Domestic', count: 250, condition: 'EMPTY' }
    ],
    challanNumber: 'PLT-OUT-8812',
    notes: 'OMC tanker truck shipment for refill.',
    status: 'COMPLETED',
    createdBy: 'Amit Kumar'
  }
];

export const initialLedgerEntries: CylinderLedgerEntry[] = [
  {
    id: 'LED-001',
    date: '2026-08-18 02:45 PM',
    partyId: 'PTY-1004',
    partyName: 'Horizon Multi-Specialty Hospital',
    referenceType: 'ORDER_DELIVERY',
    referenceId: 'ORD-2026-0808',
    variantId: 'VAR-19KG-COMM',
    variantName: '19 kg Commercial LPG (Red)',
    deliveredFull: 5,
    receivedEmpty: 5,
    netChange: 0,
    runningEmptyBalance: 4,
    securityDepositChange: 0,
    notes: '1-to-1 swap completed. Net empty balance remained 4.'
  },
  {
    id: 'LED-002',
    date: '2026-08-18 11:30 AM',
    partyId: 'PTY-1003',
    partyName: 'Apex Metal Alloys & Forgings',
    referenceType: 'ORDER_DELIVERY',
    referenceId: 'ORD-2026-0807',
    variantId: 'VAR-47KG-IND',
    variantName: '47.5 kg Industrial Bulk (Jumbo)',
    deliveredFull: 8,
    receivedEmpty: 6,
    netChange: 2,
    runningEmptyBalance: 14,
    securityDepositChange: 0,
    notes: 'Delivered 8, collected 6 empties (+2 to pending balance).'
  },
  {
    id: 'LED-003',
    date: '2026-08-18 11:30 AM',
    partyId: 'PTY-1003',
    partyName: 'Apex Metal Alloys & Forgings',
    referenceType: 'ORDER_DELIVERY',
    referenceId: 'ORD-2026-0807',
    variantId: 'VAR-19KG-NANO',
    variantName: '19 kg Nanocut High-Temp Cutting Gas',
    deliveredFull: 4,
    receivedEmpty: 3,
    netChange: 1,
    runningEmptyBalance: 5,
    securityDepositChange: 0,
    notes: 'Delivered 4, collected 3 empties (+1 to pending balance).'
  }
];
