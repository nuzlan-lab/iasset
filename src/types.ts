export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export interface MaintenanceSchedule {
  id: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  frequency: string;
  lastDoneDate: string;
  nextDueDate: string;
  assignedTechnician: string;
  status: string;
}

export type UserRole = 
  | 'SUPER ADMIN' 
  | 'ASSET ADMIN' 
  | 'OPERATION' 
  | 'MAINTENANCE / TEKNISI' 
  | 'QC / INSPECTOR' 
  | 'SUPERVISOR' 
  | 'MANAGEMENT';

export interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  password?: string;
  role: UserRole;
  department: string;
  division: string;
  phone: string;
  avatar?: string;
  status: 'ACTIVE' | 'INACTIVE';
  lastLogin?: string;
}

export type AssetStatus = 
  | 'ACTIVE' 
  | 'INACTIVE' 
  | 'UNDER MAINTENANCE' 
  | 'DAMAGED' 
  | 'LOST' 
  | 'RETIRED' 
  | 'DISPOSED' 
  | 'TRANSFERRED';

export type AssetCondition = 'GOOD' | 'FAIR' | 'POOR' | 'CRITICAL';

export type CriticalityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ZoneType = 
  | 'Terminal' 
  | 'Landside' 
  | 'Airside' 
  | 'Apron' 
  | 'Runway' 
  | 'Taxiway' 
  | 'Cargo' 
  | 'Parking' 
  | 'Office' 
  | 'Utility' 
  | 'IT Room' 
  | 'Security Area' 
  | 'Public Area' 
  | 'Restricted Area';

export interface LocationItem {
  id: string;
  airport: string; // Kualanamu International Airport (KNO)
  terminal: string; // e.g., Terminal Keberangkatan, Terminal Kedatangan, Terminal Perkantoran A, Kargo Lini 1
  building?: string;
  floor?: string;
  area?: string;
  room?: string;
  equipmentLocation?: string;
  zone: ZoneType;
  code: string;
}

export interface AssetCategory {
  id: string;
  name: string;
  code: string;
  description?: string;
  subCategories: string[];
}

export interface AssetDocument {
  id: string;
  title: string;
  type: 'Manual' | 'Warranty' | 'Invoice' | 'Certificate' | 'Maintenance SOP' | 'Photos' | 'Inspection Log';
  fileUrl: string;
  uploadedAt: string;
  uploadedBy: string;
  size?: string;
}

export interface AssetAssignment {
  id: string;
  assetId: string;
  assignedToUser: string;
  department: string;
  division: string;
  startDate: string;
  endDate?: string;
  notes?: string;
  status: 'ACTIVE' | 'COMPLETED';
}

export interface AssetTransfer {
  id: string;
  assetId: string;
  assetCode?: string;
  assetName: string;
  fromLocation: string;
  toLocation: string;
  fromDepartment: string;
  toDepartment: string;
  requestedBy: string;
  approvedBy?: string;
  transferDate: string;
  status: 'PENDING' | 'APPROVED' | 'IN_TRANSIT' | 'COMPLETED' | 'REJECTED';
  notes?: string;
  beritaAcaraPdfUrl?: string;
  beritaAcaraFileName?: string;
  transferType?: 'INTERNAL' | 'EXTERNAL_EXIT';
}

export interface AssetDisposal {
  id: string;
  assetId: string;
  assetName: string;
  reason: 'OBSOLETE' | 'IRREPARABLE_DAMAGE' | 'BEYOND_ECONOMIC_REPAIR' | 'EXPIRATION';
  disposalMethod: 'SCRAPPED' | 'AUCTION' | 'DONATED' | 'RECYCLED';
  disposalValue: number;
  requestedBy: string;
  approvedBy?: string;
  disposalDate: string;
  status: 'PROPOSED' | 'APPROVED' | 'DISPOSED';
  notes?: string;
}

export interface Asset {
  id: string;
  assetCode: string;
  qrCode: string;
  name: string;
  category: string;
  subCategory: string;
  brand: string;
  model: string;
  serialNumber: string;
  manufacturer: string;
  year: number;
  purchaseDate: string;
  purchasePrice: number;
  currentValue: number;
  warrantyYears: number;
  warrantyExpiry: string;
  vendorName: string;
  department: string;
  division: string;
  locationId: string;
  locationDetails: LocationItem;
  responsiblePerson: string;
  responsibleUserEmail?: string;
  status: AssetStatus;
  condition: AssetCondition;
  criticality: CriticalityLevel;
  operationalStatus: 'OPERATIONAL' | 'STANDBY' | 'DEGRADED' | 'OUT_OF_SERVICE';
  maintenanceScheduleType: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Semesterly' | 'Annually' | 'Running Hours';
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  photoUrl: string;
  notes?: string;
  documents?: AssetDocument[];
  beritaAcaraPdfUrl?: string;
  beritaAcaraFileName?: string;
  runningHours?: number;
  depreciationYears?: number;
  accumulatedDepreciation?: number;
}

export type WorkOrderPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export type WorkOrderStatus = 
  | 'NEW' 
  | 'APPROVED' 
  | 'ASSIGNED' 
  | 'IN PROGRESS' 
  | 'WAITING PART' 
  | 'COMPLETED' 
  | 'QC INSPECTION' 
  | 'VERIFIED' 
  | 'CLOSED';

export type SlaStatus = 'ON TIME' | 'WARNING' | 'OVERDUE';

export interface SparePartUsage {
  partId: string;
  partName: string;
  partCode: string;
  quantityUsed: number;
  unitPrice: number;
  totalPrice: number;
}

export interface WorkOrder {
  id: string;
  workOrderNumber: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  location: string;
  type?: 'CORRECTIVE' | 'PREVENTIVE' | 'INSPECTION' | 'EMERGENCY';
  requesterName?: string;
  problemDescription: string;
  priority: WorkOrderPriority;
  criticality: CriticalityLevel;
  technicianName?: string;
  supervisorName?: string;
  createdDate: string;
  startDate?: string;
  targetCompletion: string;
  actualCompletion?: string;
  slaStatus: SlaStatus;
  status: WorkOrderStatus;
  rootCause?: string;
  actionTaken?: string;
  sparePartsUsed?: SparePartUsage[];
  laborCost: number;
  materialCost: number;
  totalCost: number;
  beforePhotoUrl?: string;
  afterPhotoUrl?: string;
  technicianNotes?: string;
  supervisorVerification?: boolean;
  supervisorSignature?: string;
  qcVerification?: boolean;
  qcSignature?: string;
}

export interface MaintenancePlan {
  id: string;
  title: string;
  assetCategory: string;
  frequency: 'Daily' | 'Weekly' | 'Monthly' | 'Quarterly' | 'Semesterly' | 'Annually';
  checklistItems: string[];
  estimatedHours: number;
  assignedTeam: string;
  active: boolean;
}

export type InspectionResultStatus = 'PASS' | 'PASS WITH NOTE' | 'FAIL' | 'NOT APPLICABLE';

export interface InspectionCheckitem {
  id: string;
  itemText: string;
  result: InspectionResultStatus;
  notes?: string;
}

export interface InspectionFinding {
  id: string;
  description: string;
  riskLevel: CriticalityLevel;
  recommendation: string;
  correctiveActionRequired: string;
  correctiveStatus: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'VERIFIED';
}

export interface Inspection {
  id: string;
  inspectionNumber: string;
  assetId: string;
  assetCode: string;
  assetName: string;
  location: string;
  inspectorName: string;
  date: string;
  overallResult: InspectionResultStatus;
  riskLevel: CriticalityLevel;
  checklists: InspectionCheckitem[];
  findings: InspectionFinding[];
  recommendations?: string;
  photoEvidenceUrl?: string;
  inspectorSignature?: string;
  verificationBySupervisor?: string;
  status: 'SCHEDULED' | 'COMPLETED' | 'VERIFIED';
}

export interface SparePart {
  id: string;
  partCode: string;
  name: string;
  category: string;
  compatibleAssetCategories: string[];
  stockQuantity: number;
  minimumStock: number;
  maximumStock: number;
  reorderLevel: number;
  unit: string;
  unitPrice: number;
  warehouseLocation: string;
  supplierName: string;
  status: 'IN STOCK' | 'LOW STOCK' | 'OUT OF STOCK';
}

export interface InventoryMovement {
  id: string;
  partId: string;
  partName: string;
  type: 'STOCK_IN' | 'STOCK_OUT' | 'ADJUSTMENT';
  quantity: number;
  referenceDoc: string; // Work Order # or PO #
  performedBy: string;
  timestamp: string;
  notes?: string;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  category: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  rating: number; // 1-5
  status: 'ACTIVE' | 'INACTIVE';
  activeContractsCount: number;
  contractEnd?: string;
}

export interface AuditLog {
  id: string;
  user: string;
  userRole: string;
  action: 'LOGIN' | 'CREATE' | 'UPDATE' | 'DELETE' | 'TRANSFER' | 'MAINTENANCE' | 'INSPECTION' | 'APPROVAL' | 'VERIFICATION' | 'DISPOSAL' | 'ACCESS_DENIED' | 'UNAUTHORIZED_ACCESS';
  module: string;
  recordId: string;
  recordTitle: string;
  timestamp: string;
  ipAddress: string;
  oldValue?: string;
  newValue?: string;
  userName?: string;
  targetModule?: string;
  details?: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'MAINTENANCE_DUE' | 'WORK_ORDER_NEW' | 'ASSET_DAMAGED' | 'INSPECTION_FAILED' | 'LOW_STOCK' | 'WARRANTY_EXPIRING' | 'APPROVAL_PENDING';
  severity: 'INFO' | 'WARNING' | 'ALERT' | 'CRITICAL';
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface SystemSettings {
  appName: string;
  appShortName: string;
  logoUrl?: string;
  loginBgStyle: 'runway-twilight' | 'radar-pulse' | 'terminal-glow' | 'custom-image';
  customBgUrl?: string;
  allowSelfRegistration: boolean;
  maintenanceSlaHoursDefault: number;
  requireSupervisorSignature: boolean;
  popupEnabled?: boolean;
  popupTitle?: string;
  popupMessage?: string;
  popupImageUrl?: string;
  popupDisplayDelaySec?: number;
}

export interface KpiSummary {
  totalAssets: number;
  activeAssets: number;
  damagedAssets: number;
  underMaintenance: number;
  retiredAssets: number;
  totalAssetValue: number;
  maintenanceCostMonth: number;
  openWorkOrders: number;
  completedWorkOrdersMonth: number;
  overdueMaintenanceCount: number;
  failedInspectionsMonth: number;
  assetAvailabilityPct: number;
  pmCompliancePct: number;
  slaAchievementPct: number;
  mttrHours: number;
  mtbfHours: number;
}
