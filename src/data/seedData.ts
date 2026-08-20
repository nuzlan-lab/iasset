import { 
  Asset, AssetCategory, LocationItem, User, WorkOrder, 
  Inspection, SparePart, Vendor, AuditLog, SystemNotification, 
  SystemSettings, KpiSummary, MaintenancePlan, InventoryMovement 
} from '../types';

export const initialUsers: User[] = [
  {
    id: 'usr-admin-primary',
    name: 'Super Administrator',
    email: 'admin@administrator',
    username: 'admin@administrator',
    password: '@ramadhan!',
    role: 'SUPER ADMIN',
    department: 'Executive Board & IT Operations',
    division: 'Information Technology',
    phone: '+62 811-6000-001',
    status: 'ACTIVE',
    lastLogin: '2026-08-14 08:00'
  }
];

export const initialDepartments: string[] = [
  'Technical & Engineering',
  'Asset & Facilities Management',
  'Airport Operation Center (AOCC)',
  'Quality Assurance & Safety',
  'Executive Board & IT Operations',
  'Board of Directors',
  'Mechanical & Electrical Maintenance',
  'Aviation Safety & Compliance',
  'Aviation Security (AVSEC)',
  'Terminal & Airside Ops'
];

export const initialCategories: AssetCategory[] = [
  {
    id: 'cat-1',
    name: 'Baggage Handling System (BHS)',
    code: 'BHS',
    description: 'Sistem Konveyor Bagasi, Check-in Belt, Sorting Matrix, BHS In-Line X-Ray Carousel',
    subCategories: ['Check-in Conveyor', 'Sorting Carousel', 'Make-up Carousel', 'In-Line Scanner Belt', 'Baggage Feeder']
  },
  {
    id: 'cat-2',
    name: 'Passenger Boarding Bridge (PBB)',
    code: 'PBB',
    description: 'Garbarata / Aviobridge, GPU, PCA, Telescopic Tunnel, Cab Rotunda',
    subCategories: ['Aviobridge Tunnel', 'Hydraulic Lift System', 'PCA Unit', 'Ground Power Unit 90kVA', 'Operator Console']
  },
  {
    id: 'cat-3',
    name: 'Airfield Ground Lighting (AGL)',
    code: 'AGL',
    description: 'Lampu Runway, Taxiway Edge Lights, PAPI System, CCR Transformatro, Approach Light',
    subCategories: ['Runway Edge Light', 'Approach Lighting System', 'PAPI Light Box', 'CCR Constant Current Regulator', 'Taxiway Centerline']
  },
  {
    id: 'cat-4',
    name: 'HVAC & Climate Control',
    code: 'HVAC',
    description: 'Chiller Plant, Air Handling Unit (AHU), Fan Coil Unit, Cooling Tower, Ducting System',
    subCategories: ['Centrifugal Chiller', 'AHU Cleanroom', 'Primary Chilled Water Pump', 'Cooling Tower Fan', 'Precision AC']
  },
  {
    id: 'cat-5',
    name: 'Aviation Security Equipment',
    code: 'AVSEC',
    description: 'Dual View X-Ray Scanner, Walk Through Metal Detector (WTMD), Explosive Trace Detector (ETD), Body Scanner',
    subCategories: ['Baggage X-Ray Scanner', 'Cargo X-Ray High Energy', 'WTMD Portal', 'Body Scanner Millimeter Wave', 'Handheld Detector']
  },
  {
    id: 'cat-6',
    name: 'Vertical Transport & Escalators',
    code: 'VTE',
    description: 'Elevator Penumpang, Elevator Kargo, Escalator, Travelator / Moving Walkway',
    subCategories: ['Passenger Lift 2000kg', 'Moving Walkway 50m', 'Heavy Duty Escalator', 'Service Lift Cargo']
  },
  {
    id: 'cat-7',
    name: 'IT, Telecom & FIDS',
    code: 'ITEL',
    description: 'Flight Information Display System (FIDS), Master Clock, Public Address (PA), CCTV PTZ, Access Control',
    subCategories: ['FIDS Video Wall LED', 'PTZ IP Camera 4K', 'PA System Amplifier', 'Central Core Switch', 'Access Control Reader']
  },
  {
    id: 'cat-8',
    name: 'Air Navigation & CNS',
    code: 'CNS',
    description: 'Communication Navigation Surveillance, DVOR, DME, ILS Localizer, Glide Path, Weather Radar',
    subCategories: ['ILS Localizer Array', 'ILS Glide Path Antenna', 'DVOR Transmitter', 'VHF Radio Air-Ground', 'Automated Weather Station']
  },
  {
    id: 'cat-9',
    name: 'Ground Support Equipment (GSE)',
    code: 'GSE',
    description: 'Apron Passenger Bus, Aircraft Towing Tractor, Pushback Tug, Catering Truck, Water Service Vehicle',
    subCategories: ['Towbarless Pushback Tug', 'Apron Bus Cobus 3000', 'Baggage Tractor Electric', 'Aircraft Refueller Rig']
  },
  {
    id: 'cat-10',
    name: 'Power & Utility Substation',
    code: 'POW',
    description: 'Genset Emergency 2000kVA, Power Transformer 20kV, UPS Central 500kVA, Main Switchgear HV/LV',
    subCategories: ['Diesel Genset Caterpillar 2500kVA', 'UPS Modular 500kVA', 'Dry Type Transformer', 'Medium Voltage Switchgear']
  }
];

export const initialLocations: LocationItem[] = [
  {
    id: 'loc-1',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Terminal Keberangkatan',
    building: 'Main Terminal Building',
    floor: 'Lantai 2 (Departure Level)',
    area: 'Area Check-in Island A',
    room: 'Counter A01 - A15',
    equipmentLocation: 'Belt Conveyor Section A-01',
    zone: 'Landside',
    code: 'KNO-DEP-FL2-CHKA'
  },
  {
    id: 'loc-2',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Terminal Keberangkatan',
    building: 'Concourse Gate Airside',
    floor: 'Lantai 2',
    area: 'Gate 05 Boarding Concourse',
    room: 'Aviobridge Bay 05',
    equipmentLocation: 'PBB Bay 05 Tunnel & Rotunda',
    zone: 'Airside',
    code: 'KNO-DEP-GATE05-PBB'
  },
  {
    id: 'loc-3',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Terminal Kedatangan',
    building: 'Main Terminal Building',
    floor: 'Lantai 1 (Arrival Level)',
    area: 'Baggage Claim Hall',
    room: 'Baggage Carousel 03',
    equipmentLocation: 'Carousel Drive Motor Unit 3',
    zone: 'Restricted Area',
    code: 'KNO-ARR-BAG-C03'
  },
  {
    id: 'loc-4',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Airside & Field Operations',
    building: 'Runway 05/23',
    floor: 'Ground Level',
    area: 'Runway Touchdown Zone 05',
    room: 'PAPI Light Substation',
    equipmentLocation: 'PAPI Left Side Runway 05',
    zone: 'Runway',
    code: 'KNO-RWY-05-PAPI'
  },
  {
    id: 'loc-5',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Kargo Lini 1',
    building: 'Gedung Kargo Domestik & Internasional',
    floor: 'Lantai 1',
    area: 'Area Security Screening Kargo',
    room: 'Cargo X-Ray Bay 01',
    equipmentLocation: 'High Energy Dual View Scanner',
    zone: 'Cargo',
    code: 'KNO-CRG-SEC-XR01'
  },
  {
    id: 'loc-6',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Terminal Perkantoran A',
    building: 'Gedung Utility Central',
    floor: 'Lantai Ground / Basement',
    area: 'Chiller Plant Central',
    room: 'Ruang Chiller Utama B-02',
    equipmentLocation: 'Chiller Unit No. 2 (York 1200 TR)',
    zone: 'Utility',
    code: 'KNO-UTL-CHIL-02'
  },
  {
    id: 'loc-7',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Terminal Perkantoran B',
    building: 'Gedung AOCC & IT Center',
    floor: 'Lantai 3',
    area: 'Data Center & Server Room',
    room: 'Server Room Main Node A',
    equipmentLocation: 'Rack Row 04 - Core Switch AOCC',
    zone: 'IT Room',
    code: 'KNO-AOCC-SRV-R04'
  },
  {
    id: 'loc-8',
    airport: 'Kualanamu International Airport (KNO)',
    terminal: 'Airside & Field Operations',
    building: 'Apron Parkir Pesawat',
    floor: 'Ground Level',
    area: 'Apron Remote Stand 18',
    room: 'Service Pit 18',
    equipmentLocation: 'Ground Power Unit 90kVA Pit',
    zone: 'Apron',
    code: 'KNO-APR-ST18-GPU'
  }
];

export const initialVendors: Vendor[] = [
  {
    id: 'vnd-1',
    code: 'VND-SIEMENS-01',
    name: 'PT Siemens Indonesia (Aviation Logistics)',
    category: 'Baggage Handling & Airport Systems',
    contactPerson: 'Ir. Taufik Hidayat',
    phone: '+62 21-8370-9000',
    email: 'support.aviation@siemens.co.id',
    address: 'Menara Siemen, Jl. Jend. Gatot Subroto, Jakarta',
    rating: 4.9,
    status: 'ACTIVE',
    activeContractsCount: 4
  },
  {
    id: 'vnd-2',
    code: 'VND-SHINMAYWA-02',
    name: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk',
    category: 'Passenger Boarding Bridge & GSE',
    contactPerson: 'Budi Santoso, S.T.',
    phone: '+62 21-8230-1234',
    email: 'aviobridge.service@bukaka.com',
    address: 'Jl. Raya Narogong Km 19.5, Cileungsi, Bogor',
    rating: 4.8,
    status: 'ACTIVE',
    activeContractsCount: 6
  },
  {
    id: 'vnd-3',
    code: 'VND-YORK-TRANE-03',
    name: 'PT Johnson Controls Indonesia (York Chiller)',
    category: 'HVAC & Central Air Conditioning',
    contactPerson: 'Andi Pratama',
    phone: '+62 21-2995-5000',
    email: 'service.indonesia@jci.com',
    address: 'Wisma 46 Kota BNI Lt. 28, Jakarta',
    rating: 4.7,
    status: 'ACTIVE',
    activeContractsCount: 3
  },
  {
    id: 'vnd-4',
    code: 'VND-RAPISCAN-04',
    name: 'OSI Systems / Rapiscan Systems Indonesia',
    category: 'Avsec X-Ray & Screening Equipment',
    contactPerson: 'Marcus Vance',
    phone: '+62 21-5790-1122',
    email: 'avsec.tech@rapiscansystems.com',
    address: 'World Trade Centre 3, Jakarta',
    rating: 4.9,
    status: 'ACTIVE',
    activeContractsCount: 5
  },
  {
    id: 'vnd-5',
    code: 'VND-OTIS-05',
    name: 'PT Elevator OTIS Indonesia',
    category: 'Elevator, Escalator & Moving Walkways',
    contactPerson: 'Rudi Hermawan',
    phone: '+62 21-3983-8888',
    email: 'otis.service.kno@otis.com',
    address: 'Jalan Diponegoro No. 88, Medan',
    rating: 4.6,
    status: 'ACTIVE',
    activeContractsCount: 2
  }
];

export const initialSpareParts: SparePart[] = [
  {
    id: 'sp-1',
    partCode: 'SP-BHS-BLT-900',
    name: 'Heavy Duty PVC Conveyor Belt Width 900mm',
    category: 'Baggage Handling System',
    compatibleAssetCategories: ['Baggage Handling System (BHS)'],
    stockQuantity: 45,
    minimumStock: 15,
    maximumStock: 100,
    reorderLevel: 20,
    unit: 'Meters',
    unitPrice: 1250000,
    warehouseLocation: 'Gedung Logistik KNO - Rack B02',
    supplierName: 'PT Siemens Indonesia (Aviation Logistics)',
    status: 'IN STOCK'
  },
  {
    id: 'sp-2',
    partCode: 'SP-PBB-HYD-SEAL',
    name: 'High Pressure Hydraulic Seal Kit Aviobridge 200bar',
    category: 'Passenger Boarding Bridge',
    compatibleAssetCategories: ['Passenger Boarding Bridge (PBB)'],
    stockQuantity: 4,
    minimumStock: 8,
    maximumStock: 25,
    reorderLevel: 10,
    unit: 'Set',
    unitPrice: 4500000,
    warehouseLocation: 'Gedung Logistik KNO - Rack P01',
    supplierName: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk',
    status: 'LOW STOCK'
  },
  {
    id: 'sp-3',
    partCode: 'SP-AGL-HAL-200W',
    name: 'Halogen Inset Airfield Bulb 200W 6.6A PK30d',
    category: 'Airfield Ground Lighting',
    compatibleAssetCategories: ['Airfield Ground Lighting (AGL)'],
    stockQuantity: 0,
    minimumStock: 50,
    maximumStock: 300,
    reorderLevel: 60,
    unit: 'Pcs',
    unitPrice: 380000,
    warehouseLocation: 'Gedung Logistik KNO - Rack A05',
    supplierName: 'PT Signify Commercial Indonesia',
    status: 'OUT OF STOCK'
  },
  {
    id: 'sp-4',
    partCode: 'SP-HVAC-FLT-HEPA',
    name: 'HEPA Air Filter AHU Cleanroom 610x610x292mm',
    category: 'HVAC & Climate Control',
    compatibleAssetCategories: ['HVAC & Climate Control'],
    stockQuantity: 28,
    minimumStock: 10,
    maximumStock: 60,
    reorderLevel: 15,
    unit: 'Pcs',
    unitPrice: 1850000,
    warehouseLocation: 'Gedung Logistik KNO - Rack H03',
    supplierName: 'PT Johnson Controls Indonesia (York Chiller)',
    status: 'IN STOCK'
  },
  {
    id: 'sp-5',
    partCode: 'SP-AVS-GEN-XRAY',
    name: 'Dual View X-Ray Generator Tube 160kV Rapiscan',
    category: 'Aviation Security',
    compatibleAssetCategories: ['Aviation Security Equipment'],
    stockQuantity: 2,
    minimumStock: 2,
    maximumStock: 6,
    reorderLevel: 3,
    unit: 'Unit',
    unitPrice: 85000000,
    warehouseLocation: 'Gedung Logistik Secure Safe Vault 01',
    supplierName: 'OSI Systems / Rapiscan Systems Indonesia',
    status: 'LOW STOCK'
  }
];

// Generate 100+ Realistic Assets for Kualanamu Airport (KNO)
export const generateSeedAssets = (): Asset[] => {
  const assets: Asset[] = [];
  
  const categoryTemplates = [
    { cat: 'Baggage Handling System (BHS)', sub: 'Check-in Conveyor', name: 'BHS Check-in Island Conveyor Belt Unit', brand: 'Siemens Vatek', model: 'BHS-CX-2000', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 420000000 },
    { cat: 'Baggage Handling System (BHS)', sub: 'Sorting Carousel', name: 'BHS Departure Bag Sorting Matrix Carousel', brand: 'Vanderlande', model: 'TRIPLANAR-S', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 1250000000 },
    { cat: 'Baggage Handling System (BHS)', sub: 'In-Line Scanner Belt', name: 'BHS High-Speed Baggage Feeder & Weighing Scale', brand: 'Siemens', model: 'FEED-W90', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 180000000 },
    
    { cat: 'Passenger Boarding Bridge (PBB)', sub: 'Aviobridge Tunnel', name: 'Passenger Boarding Bridge Dual Tunnel Bay 05', brand: 'Bukaka ShinMaywa', model: 'PBB-2T- Apron45', vendor: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk', price: 3800000000 },
    { cat: 'Passenger Boarding Bridge (PBB)', sub: 'Ground Power Unit 90kVA', name: 'Solid State GPU 90kVA 400Hz Aviobridge Bay 08', brand: 'Hobart Ground Support', model: 'GPU-90KVA-400', vendor: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk', price: 650000000 },
    { cat: 'Passenger Boarding Bridge (PBB)', sub: 'PCA Unit', name: 'Pre-Conditioned Air Unit 30TR Aviobridge Bay 12', brand: 'JBT Aerotech', model: 'PCA-30TR-FL', vendor: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk', price: 820000000 },

    { cat: 'Airfield Ground Lighting (AGL)', sub: 'Runway Edge Light', name: 'Runway High Intensity Inset Edge Lighting System 05/23', brand: 'ADB SAFEGATE', model: 'REL-LED-6.6A', vendor: 'PT Signify Commercial Indonesia', price: 450000000 },
    { cat: 'Airfield Ground Lighting (AGL)', sub: 'PAPI Light Box', name: 'Precision Approach Path Indicator (PAPI) Unit RWY 05', brand: 'ADB SAFEGATE', model: 'PAPI-4BOX-LED', vendor: 'PT Signify Commercial Indonesia', price: 320000000 },
    { cat: 'Airfield Ground Lighting (AGL)', sub: 'CCR Constant Current Regulator', name: 'AGL Substation Constant Current Regulator 30kVA', brand: 'Safegate', model: 'CCR-MCR3-30', vendor: 'PT Signify Commercial Indonesia', price: 290000000 },

    { cat: 'HVAC & Climate Control', sub: 'Centrifugal Chiller', name: 'Centrifugal Water Chiller 1200 TR Main Terminal', brand: 'York / Johnson Controls', model: 'YK-1200TR-VFD', vendor: 'PT Johnson Controls Indonesia (York Chiller)', price: 2400000000 },
    { cat: 'HVAC & Climate Control', sub: 'AHU Cleanroom', name: 'Air Handling Unit 15.000 CFM Terminal Departure', brand: 'Trane Climate', model: 'AHU-CL-150', vendor: 'PT Johnson Controls Indonesia (York Chiller)', price: 38000000 },

    { cat: 'Aviation Security Equipment', sub: 'Baggage X-Ray Scanner', name: 'Dual View X-Ray Screening System Departure Security 1', brand: 'Rapiscan Systems', model: '620DV Dual View', vendor: 'OSI Systems / Rapiscan Systems Indonesia', price: 850000000 },
    { cat: 'Aviation Security Equipment', sub: 'WTMD Portal', name: 'Walk-Through Metal Detector Multi-Zone Gate 01-10', brand: 'CEIA', model: 'HI-PE Plus Multi-Zone', vendor: 'OSI Systems / Rapiscan Systems Indonesia', price: 120000000 },
    { cat: 'Aviation Security Equipment', sub: 'Cargo X-Ray High Energy', name: 'Pallet Cargo High Energy X-Ray Scanner Lini 1', brand: 'Rapiscan', model: '632XR Heavy Cargo', vendor: 'OSI Systems / Rapiscan Systems Indonesia', price: 1950000000 },

    { cat: 'Vertical Transport & Escalators', sub: 'Passenger Lift 2000kg', name: 'Passenger Elevator 2000kg Concourse Arrival A', brand: 'OTIS Elevator', model: 'GeN2-Regen 2000kg', vendor: 'PT Elevator OTIS Indonesia', price: 920000000 },
    { cat: 'Vertical Transport & Escalators', sub: 'Moving Walkway 50m', name: 'Moving Walkway / Travelator 50 Meter Concourse B', brand: 'OTIS', model: 'OTIS-510-MW-50M', vendor: 'PT Elevator OTIS Indonesia', price: 1600000000 },

    { cat: 'IT, Telecom & FIDS', sub: 'FIDS Video Wall LED', name: 'Flight Information Display System (FIDS) Ultra-HD 4x4 LED', brand: 'Samsung / Barco', model: 'FIDS-LED-98UHD', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 780000000 },
    { cat: 'IT, Telecom & FIDS', sub: 'PTZ IP Camera 4K', name: 'CCTV PTZ 4K Optical Zoom 40x Apron Surveillance', brand: 'Axis Communications', model: 'Q6078-E 4K PTZ', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 65000000 },

    { cat: 'Air Navigation & CNS', sub: 'ILS Localizer Array', name: 'Instrument Landing System (ILS) Localizer Antenna Array RWY 05', brand: 'Thales Group', model: 'ILS-LOC-420', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 4200000000 },
    { cat: 'Air Navigation & CNS', sub: 'VHF Radio Air-Ground', name: 'Air-Ground VHF Transceiver Main Tower Communication', brand: 'Rohde & Schwarz', model: 'R&S Series 4200', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 540000000 },

    { cat: 'Ground Support Equipment (GSE)', sub: 'Towbarless Pushback Tug', name: 'Towbarless Aircraft Pushback Tractor 45 Ton', brand: 'TTA / SCHOPF', model: 'F396E Towbarless', vendor: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk', price: 3400000000 },
    { cat: 'Ground Support Equipment (GSE)', sub: 'Apron Bus Cobus 3000', name: 'Passenger Apron Bus Low-Floor 110 Capacity', brand: 'Cobus', model: 'Cobus 3000 Executive', vendor: 'ShinMaywa Industries Ltd / PT Bukaka Teknik Utama Tbk', price: 2800000000 },

    { cat: 'Power & Utility Substation', sub: 'Diesel Genset Caterpillar 2500kVA', name: 'Emergency Diesel Generator Substation Main Terminal', brand: 'Caterpillar', model: 'CAT-3516B-2500kVA', vendor: 'PT Johnson Controls Indonesia (York Chiller)', price: 3100000000 },
    { cat: 'Power & Utility Substation', sub: 'UPS Modular 500kVA', name: 'Central Industrial Online UPS 500kVA AOCC Data Center', brand: 'Schneider Electric / APC', model: 'Galaxy VX 500kVA', vendor: 'PT Siemens Indonesia (Aviation Logistics)', price: 1450000000 }
  ];

  const statuses: Asset['status'][] = ['ACTIVE', 'ACTIVE', 'ACTIVE', 'ACTIVE', 'UNDER MAINTENANCE', 'DAMAGED', 'INACTIVE', 'TRANSFERRED'];
  const conditions: Asset['condition'][] = ['GOOD', 'GOOD', 'GOOD', 'FAIR', 'FAIR', 'POOR', 'CRITICAL'];
  const criticalities: Asset['criticality'][] = ['CRITICAL', 'HIGH', 'HIGH', 'MEDIUM', 'LOW'];
  const opStatuses: Asset['operationalStatus'][] = ['OPERATIONAL', 'OPERATIONAL', 'OPERATIONAL', 'STANDBY', 'DEGRADED', 'OUT_OF_SERVICE'];

  for (let i = 1; i <= 108; i++) {
    const tmpl = categoryTemplates[(i - 1) % categoryTemplates.length];
    const loc = initialLocations[(i - 1) % initialLocations.length];
    const status = statuses[i % statuses.length];
    const condition = status === 'DAMAGED' ? 'CRITICAL' : status === 'UNDER MAINTENANCE' ? 'POOR' : conditions[i % conditions.length];
    const criticality = criticalities[i % criticalities.length];
    const opStatus = status === 'ACTIVE' ? 'OPERATIONAL' : status === 'UNDER MAINTENANCE' ? 'STANDBY' : status === 'DAMAGED' ? 'OUT_OF_SERVICE' : opStatuses[i % opStatuses.length];

    const codeNum = String(i).padStart(4, '0');
    const assetCode = `KNO-${tmpl.cat.substring(0, 3).toUpperCase()}-${codeNum}`;
    const purchaseYear = 2018 + (i % 7);
    const purchasePrice = tmpl.price + (i * 2500000);
    const currentValue = Math.max(purchasePrice * 0.4, purchasePrice - ((2026 - purchaseYear) * (purchasePrice * 0.08)));

    assets.push({
      id: `ast-${i}`,
      assetCode: assetCode,
      qrCode: `QR-KNO-AST-${codeNum}`,
      name: `${tmpl.name} #${String((i % 18) + 1).padStart(2, '0')}`,
      category: tmpl.cat,
      subCategory: tmpl.sub,
      brand: tmpl.brand,
      model: `${tmpl.model}-V${(i % 3) + 1}`,
      serialNumber: `SN-KNO-${purchaseYear}-${String(i * 937).padStart(6, '0')}`,
      manufacturer: tmpl.brand,
      year: purchaseYear,
      purchaseDate: `${purchaseYear}-03-15`,
      purchasePrice: purchasePrice,
      currentValue: Math.round(currentValue),
      warrantyYears: 5,
      warrantyExpiry: `${purchaseYear + 5}-03-15`,
      vendorName: tmpl.vendor,
      department: 'Technical & Airport Operations',
      division: tmpl.cat.includes('AVSEC') ? 'Avsec Engineering' : tmpl.cat.includes('AGL') ? 'Airside Lighting' : 'Facility Maintenance',
      locationId: loc.id,
      locationDetails: loc,
      responsiblePerson: i % 2 === 0 ? 'Ahmad Fauzi (Teknisi Senior)' : 'Eng. Bambang Susilo (Supervisor)',
      responsibleUserEmail: i % 2 === 0 ? 'teknisi.fauzi@kualanamu.co.id' : 'spv.maintenance@kualanamu.co.id',
      status: status,
      condition: condition,
      criticality: criticality,
      operationalStatus: opStatus,
      maintenanceScheduleType: i % 4 === 0 ? 'Monthly' : i % 3 === 0 ? 'Quarterly' : 'Weekly',
      lastMaintenanceDate: `2026-07-${String((i % 25) + 1).padStart(2, '0')}`,
      nextMaintenanceDate: `2026-08-${String((i % 20) + 10).padStart(2, '0')}`,
      photoUrl: `https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80`,
      notes: `Aset operasional vital Bandara Internasional Kualanamu (KNO). Terkoneksi dengan sistem monitoring AOCC.`,
      runningHours: 12400 + (i * 120),
      depreciationYears: 10,
      accumulatedDepreciation: Math.round(purchasePrice - currentValue),
      documents: [
        {
          id: `doc-${i}-1`,
          title: `Manual Operasi & SOP ${tmpl.sub}`,
          type: 'Manual',
          fileUrl: '#',
          uploadedAt: `${purchaseYear}-04-01`,
          uploadedBy: 'Asset Admin'
        },
        {
          id: `doc-${i}-2`,
          title: `Sertifikat Kalibrasi & Sertifikat Layak Operasi DJPU`,
          type: 'Certificate',
          fileUrl: '#',
          uploadedAt: '2025-12-10',
          uploadedBy: 'Inspector QC'
        }
      ]
    });
  }

  return assets;
};

export const initialAssets = generateSeedAssets();

export const initialWorkOrders: WorkOrder[] = [
  {
    id: 'wo-101',
    workOrderNumber: 'WO-2026-08-001',
    assetId: 'ast-1',
    assetCode: 'KNO-BAG-0001',
    assetName: 'BHS Check-in Island Conveyor Belt Unit #01',
    location: 'Terminal Keberangkatan -> Area Check-in Island A',
    requesterName: 'Siti Nurhaliza (AOCC Duty)',
    problemDescription: 'Suara bising berlebih pada motor drive BHS Check-in Counter A-03 dan penurunan kecepatan conveyor 15%.',
    priority: 'HIGH',
    criticality: 'CRITICAL',
    technicianName: 'Ahmad Fauzi',
    supervisorName: 'Eng. Bambang Susilo',
    createdDate: '2026-08-11 08:30',
    startDate: '2026-08-11 09:15',
    targetCompletion: '2026-08-11 14:00',
    actualCompletion: '2026-08-11 13:20',
    slaStatus: 'ON TIME',
    status: 'VERIFIED',
    rootCause: 'Bearing drive motor Aus dan tegangan belt conveyor kendur.',
    actionTaken: 'Pengantian bearing SKF 6208 2RS, pengencangan tensioner belt PVC 900mm, dan pelumasan sintetis.',
    sparePartsUsed: [
      { partId: 'sp-1', partName: 'Heavy Duty PVC Conveyor Belt Width 900mm', partCode: 'SP-BHS-BLT-900', quantityUsed: 2, unitPrice: 1250000, totalPrice: 2500000 }
    ],
    laborCost: 450000,
    materialCost: 2500000,
    totalCost: 2950000,
    beforePhotoUrl: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80',
    afterPhotoUrl: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=800&auto=format&fit=crop&q=80',
    technicianNotes: 'Pengujian beban 100kg bagasi berjalan normal tanpa vibrasi abnormal.',
    supervisorVerification: true,
    supervisorSignature: 'Signed by Eng. Bambang Susilo - 2026-08-11 13:45',
    qcVerification: true,
    qcSignature: 'Signed by Dedi Kurniawan, S.T. - 2026-08-11 14:10'
  },
  {
    id: 'wo-102',
    workOrderNumber: 'WO-2026-08-002',
    assetId: 'ast-4',
    assetCode: 'KNO-PAS-0004',
    assetName: 'Passenger Boarding Bridge Dual Tunnel Bay 05 #04',
    location: 'Terminal Keberangkatan -> Aviobridge Bay 05',
    requesterName: 'Ahmad Fauzi',
    problemDescription: 'Tekanan sistem hidrolik angkat rotunda PBB melemah di bawah 140 bar saat dok ke pesawat A330.',
    priority: 'EMERGENCY',
    criticality: 'CRITICAL',
    technicianName: 'Ahmad Fauzi',
    supervisorName: 'Eng. Bambang Susilo',
    createdDate: '2026-08-12 06:10',
    startDate: '2026-08-12 06:30',
    targetCompletion: '2026-08-12 10:00',
    slaStatus: 'WARNING',
    status: 'IN PROGRESS',
    laborCost: 600000,
    materialCost: 4500000,
    totalCost: 5100000,
    technicianNotes: 'Sedang melakukan isolasi kebocoran pada seal hydraulic piston utama.',
    supervisorVerification: false
  },
  {
    id: 'wo-103',
    workOrderNumber: 'WO-2026-08-003',
    assetId: 'ast-7',
    assetCode: 'KNO-AIR-0007',
    assetName: 'Runway High Intensity Inset Edge Lighting System #07',
    location: 'Runway 05/23 -> Touchdown Zone 05',
    requesterName: 'AOCC Duty Officer',
    problemDescription: '3 unit lampu inset runway edge padam pada sektor Touchdown Zone 05.',
    priority: 'HIGH',
    criticality: 'CRITICAL',
    technicianName: 'Ahmad Fauzi',
    supervisorName: 'Eng. Bambang Susilo',
    createdDate: '2026-08-10 21:00',
    startDate: '2026-08-10 23:30',
    targetCompletion: '2026-08-11 04:00',
    actualCompletion: '2026-08-11 02:45',
    slaStatus: 'ON TIME',
    status: 'CLOSED',
    rootCause: 'Bohlam halogen 200W putus akibat lonjakan tegangan transient.',
    actionTaken: 'Pengantian 3 unit bohlam inset halogen PK30d dan perbaikan isolator konektor transformer CCR.',
    laborCost: 350000,
    materialCost: 1140000,
    totalCost: 1490000,
    supervisorVerification: true,
    qcVerification: true
  },
  {
    id: 'wo-104',
    workOrderNumber: 'WO-2026-08-004',
    assetId: 'ast-5',
    assetCode: 'KNO-PAS-0005',
    assetName: 'Solid State GPU 90kVA 400Hz Aviobridge Bay 08 #05',
    location: 'Apron -> Remote Stand 18',
    requesterName: 'Apron Ops',
    problemDescription: 'Intermittent power trip saat menyuplai daya listrik 400Hz ke pesawat Boeing 737-800.',
    priority: 'MEDIUM',
    criticality: 'HIGH',
    technicianName: 'Ahmad Fauzi',
    supervisorName: 'Eng. Bambang Susilo',
    createdDate: '2026-08-12 07:00',
    targetCompletion: '2026-08-12 15:00',
    slaStatus: 'ON TIME',
    status: 'APPROVED',
    laborCost: 300000,
    materialCost: 0,
    totalCost: 300000
  }
];

export const initialInspections: Inspection[] = [
  {
    id: 'insp-1',
    inspectionNumber: 'INSP-2026-08-01',
    assetId: 'ast-1',
    assetCode: 'KNO-BAG-0001',
    assetName: 'BHS Check-in Island Conveyor Belt Unit #01',
    location: 'Terminal Keberangkatan -> Island A',
    inspectorName: 'Dedi Kurniawan, S.T.',
    date: '2026-08-11 14:10',
    overallResult: 'PASS WITH NOTE',
    riskLevel: 'MEDIUM',
    checklists: [
      { id: 'ck-1', itemText: 'Kondisi Visual Belt & Alignment Rubber', result: 'PASS' },
      { id: 'ck-2', itemText: 'Pengukuran Level Kebisingan Motor Drive (<75dB)', result: 'PASS WITH NOTE', notes: 'Suara stabil 71dB setelah pergantian bearing.' },
      { id: 'ck-3', itemText: 'Fungsi Tombol Emergency Stop Counter', result: 'PASS' },
      { id: 'ck-4', itemText: 'Sensors Photocell Counting Bagasi', result: 'PASS' }
    ],
    findings: [
      {
        id: 'fnd-1',
        description: 'Terdapat sedikit sisa oli pelumas di bawah pelindung rantai transmisi motor.',
        riskLevel: 'LOW',
        recommendation: 'Lakukan pembersihan sisa oli agar tidak mengotori koper penumpang.',
        correctiveActionRequired: 'Pembersihan dengan degreaser industri.',
        correctiveStatus: 'RESOLVED'
      }
    ],
    recommendations: 'Aset dinyatakan LULUS INSPEKSI QC dan siap beroperasi penuh.',
    inspectorSignature: 'Signed by Dedi Kurniawan, S.T.',
    status: 'VERIFIED'
  },
  {
    id: 'insp-2',
    inspectionNumber: 'INSP-2026-08-02',
    assetId: 'ast-10',
    assetCode: 'KNO-HVA-0010',
    assetName: 'Centrifugal Water Chiller 1200 TR Main Terminal #10',
    location: 'Terminal Perkantoran A -> Ruang Chiller B-02',
    inspectorName: 'Dedi Kurniawan, S.T.',
    date: '2026-08-12 06:00',
    overallResult: 'FAIL',
    riskLevel: 'CRITICAL',
    checklists: [
      { id: 'ck-10', itemText: 'Pressure Refrigerant R134a Compressor', result: 'FAIL', notes: 'Pressure drop di bawah 3.2 bar (Indikasi kebocoran freon).' },
      { id: 'ck-11', itemText: 'Temperature Chilled Water Supply (6.5°C)', result: 'FAIL', notes: 'Suhu naik ke 11.2°C.' },
      { id: 'ck-12', itemText: 'Vibration Analysis Bearing Centrifugal', result: 'PASS WITH NOTE' }
    ],
    findings: [
      {
        id: 'fnd-2',
        description: 'Kebocoran mikro pada pipa kondensor sekunder Chiller #10.',
        riskLevel: 'CRITICAL',
        recommendation: 'Isolasi chiller unit #10, nyalakan Chiller cadangan #11, dan terbitkan Work Order Emergency.',
        correctiveActionRequired: 'Welding leak repair dan vacuum re-fill freon R134a.',
        correctiveStatus: 'OPEN'
      }
    ],
    recommendations: 'Gagalkan inspeksi! Perlu penanganan darurat sebelum memicu lonjakan suhu terminal.',
    status: 'COMPLETED'
  }
];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'log-sec-1',
    user: 'Ahmad Fauzi',
    userRole: 'MAINTENANCE / TEKNISI',
    action: 'ACCESS_DENIED',
    module: 'Administration',
    recordId: 'sec-admin-01',
    recordTitle: 'Percobaan Akses Halaman Administrator /admin/settings',
    timestamp: '2026-08-12 09:42:10',
    ipAddress: '10.120.8.99',
    oldValue: 'Percobaan Membuka: Pengaturan Sistem (System Settings)',
    newValue: 'STATUS: DITOLAK (Membutuhkan Level SUPER ADMIN)'
  },
  {
    id: 'log-sec-2',
    user: 'Ir. Hendra Wijaya',
    userRole: 'ASSET ADMIN',
    action: 'ACCESS_DENIED',
    module: 'Administration',
    recordId: 'sec-admin-02',
    recordTitle: 'Percobaan Akses Halaman Administrator /admin/users',
    timestamp: '2026-08-12 08:15:33',
    ipAddress: '10.120.4.22',
    oldValue: 'Percobaan Membuka: Manajemen User & Hak Akses',
    newValue: 'STATUS: DITOLAK (Membutuhkan Level SUPER ADMIN)'
  },
  {
    id: 'log-sec-3',
    user: 'Drs. Syaiful Anwar',
    userRole: 'AIRSIDE MANAGER',
    action: 'ACCESS_DENIED',
    module: 'Administration',
    recordId: 'sec-admin-03',
    recordTitle: 'Percobaan Akses Halaman Administrator /admin/audit-logs',
    timestamp: '2026-08-11 16:05:12',
    ipAddress: '10.120.2.14',
    oldValue: 'Percobaan Membuka: Audit Trail & Security Logs',
    newValue: 'STATUS: DITOLAK (Membutuhkan Level SUPER ADMIN)'
  },
  {
    id: 'log-sec-4',
    user: 'Rina Melati, S.E.',
    userRole: 'FINANCE & AUDIT',
    action: 'ACCESS_DENIED',
    module: 'Administration',
    recordId: 'sec-admin-04',
    recordTitle: 'Percobaan Akses Halaman Administrator /admin/settings',
    timestamp: '2026-08-11 11:30:45',
    ipAddress: '10.120.1.55',
    oldValue: 'Percobaan Membuka: Parameter Keamanan & Integrasi Sistem',
    newValue: 'STATUS: DITOLAK (Membutuhkan Level SUPER ADMIN)'
  },
  {
    id: 'log-1',
    user: 'Budi Raharjo, M.T.',
    userRole: 'SUPER ADMIN',
    action: 'LOGIN',
    module: 'Authentication',
    recordId: 'usr-1',
    recordTitle: 'System Login',
    timestamp: '2026-08-12 07:15:00',
    ipAddress: '10.120.4.15'
  },
  {
    id: 'log-2',
    user: 'Ir. Hendra Wijaya',
    userRole: 'ASSET ADMIN',
    action: 'CREATE',
    module: 'Asset Registry',
    recordId: 'ast-108',
    recordTitle: 'CAT-3516B Emergency Diesel Genset 2500kVA',
    timestamp: '2026-08-12 06:48:12',
    ipAddress: '10.120.4.22',
    newValue: 'Status: ACTIVE, Location: KNO-UTL-GEN-01'
  },
  {
    id: 'log-3',
    user: 'Ahmad Fauzi',
    userRole: 'MAINTENANCE / TEKNISI',
    action: 'UPDATE',
    module: 'Work Order',
    recordId: 'WO-2026-08-001',
    recordTitle: 'BHS Conveyor Motor Bearing Repair',
    timestamp: '2026-08-11 13:20:15',
    ipAddress: '10.120.8.99',
    oldValue: 'Status: IN PROGRESS',
    newValue: 'Status: QC INSPECTION'
  },
  {
    id: 'log-4',
    user: 'Eng. Bambang Susilo',
    userRole: 'SUPERVISOR',
    action: 'VERIFICATION',
    module: 'Work Order',
    recordId: 'WO-2026-08-001',
    recordTitle: 'Supervisor Signoff BHS Conveyor Repair',
    timestamp: '2026-08-11 13:45:30',
    ipAddress: '10.120.4.50'
  }
];

export const initialNotifications: SystemNotification[] = [
  {
    id: 'ntf-1',
    title: 'Peringatan Maintenance Overdue',
    message: 'Jadwal PM Chiller York 1200 TR (#10) telah melewati batas jatuh tempo 2 hari.',
    type: 'MAINTENANCE_DUE',
    severity: 'CRITICAL',
    timestamp: '2026-08-12 07:00',
    read: false,
    link: '/maintenance'
  },
  {
    id: 'ntf-2',
    title: 'Work Order Baru Diterbitkan',
    message: 'WO-2026-08-002 PBB Bay 05 perbaikan hidrolik darurat membutuhkan approval supervisor.',
    type: 'WORK_ORDER_NEW',
    severity: 'ALERT',
    timestamp: '2026-08-12 06:15',
    read: false,
    link: '/work-orders'
  },
  {
    id: 'ntf-3',
    title: 'Stok Spare Part Kritis (OUT OF STOCK)',
    message: 'Halogen Inset Airfield Bulb 200W (SP-AGL-HAL-200W) mencapai kuantitas 0 Pcs!',
    type: 'LOW_STOCK',
    severity: 'WARNING',
    timestamp: '2026-08-12 05:30',
    read: false,
    link: '/spare-parts'
  },
  {
    id: 'ntf-4',
    title: 'Inspeksi QC Gagal (FAIL)',
    message: 'Hasil inspeksi INSP-2026-08-02 Chiller Main Terminal dinyatakan FAIL oleh Inspector.',
    type: 'INSPECTION_FAILED',
    severity: 'CRITICAL',
    timestamp: '2026-08-12 06:05',
    read: true,
    link: '/inspections'
  }
];

export const initialSettings: SystemSettings = {
  appName: 'IASS KUALANAMU ASSET MANAGEMENT SYSTEM',
  appShortName: 'IASSET',
  logoUrl: '',
  loginBgStyle: 'runway-twilight',
  allowSelfRegistration: false,
  maintenanceSlaHoursDefault: 24,
  requireSupervisorSignature: true,
  popupEnabled: true,
  popupTitle: 'Pengumuman Operasional Bandara',
  popupMessage: 'Selamat datang di Sistem Manajemen Aset Kualanamu (IASSET KNO). Seluruh personil diimbau untuk selalu memeriksa jadwal pemeliharaan berkala dan mematuhi standar keselamatan kerja penerbangan.',
  popupImageUrl: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&auto=format&fit=crop&q=80',
  popupDisplayDelaySec: 3
};

export const initialKpiSummary: KpiSummary = {
  totalAssets: 108,
  activeAssets: 86,
  damagedAssets: 8,
  underMaintenance: 10,
  retiredAssets: 4,
  totalAssetValue: 148500000000, // IDR 148.5 Miliar
  maintenanceCostMonth: 84500000,
  openWorkOrders: 14,
  completedWorkOrdersMonth: 42,
  overdueMaintenanceCount: 3,
  failedInspectionsMonth: 2,
  assetAvailabilityPct: 92.6,
  pmCompliancePct: 95.2,
  slaAchievementPct: 96.8,
  mttrHours: 2.4,
  mtbfHours: 720.5
};
