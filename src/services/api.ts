import { 
  Asset, AssetCategory, LocationItem, User, WorkOrder, WorkOrderStatus,
  Inspection, SparePart, Vendor, AuditLog, SystemNotification, 
  SystemSettings, KpiSummary, AssetTransfer, AssetDisposal 
} from '../types';
import { 
  initialAssets, initialCategories, initialLocations, initialUsers, 
  initialWorkOrders, initialInspections, initialSpareParts, initialVendors, 
  initialAuditLogs, initialNotifications, initialSettings, initialKpiSummary,
  initialDepartments 
} from '../data/seedData';
import { getWIBTimestamp, formatToWIB } from '../utils/dateUtils';

// LocalStorage Persistence Keys
const STORAGE_KEYS = {
  ASSETS: 'iasset_kno_assets_v1',
  CATEGORIES: 'iasset_kno_categories_v1',
  LOCATIONS: 'iasset_kno_locations_v1',
  USERS: 'iasset_kno_users_v2',
  WORK_ORDERS: 'iasset_kno_work_orders_v1',
  INSPECTIONS: 'iasset_kno_inspections_v1',
  SPARE_PARTS: 'iasset_kno_spare_parts_v1',
  VENDORS: 'iasset_kno_vendors_v1',
  AUDIT_LOGS: 'iasset_kno_audit_logs_v1',
  NOTIFICATIONS: 'iasset_kno_notifications_v1',
  SETTINGS: 'iasset_kno_settings_v1',
  TRANSFERS: 'iasset_kno_transfers_v1',
  DISPOSALS: 'iasset_kno_disposals_v1',
  DEPARTMENTS: 'iasset_kno_departments_v1'
};

const getStored = <T>(key: string, fallback: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.warn(`Failed reading localStorage key ${key}`, e);
    return fallback;
  }
};

const setStored = <T>(key: string, value: T): void => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn(`Failed writing localStorage key ${key}`, e);
  }
};

class ApiService {
  // --- ASSETS ---
  getAssets(): Asset[] {
    return getStored<Asset[]>(STORAGE_KEYS.ASSETS, initialAssets);
  }

  getAssetById(id: string): Asset | undefined {
    const assets = this.getAssets();
    return assets.find(a => a.id === id || a.assetCode === id || a.qrCode === id);
  }

  saveAsset(assetData: Partial<Asset>): Asset {
    const assets = this.getAssets();
    let saved: Asset;

    if (assetData.id) {
      const idx = assets.findIndex(a => a.id === assetData.id);
      if (idx !== -1) {
        saved = { ...assets[idx], ...assetData } as Asset;
        assets[idx] = saved;
      } else {
        saved = assetData as Asset;
        assets.unshift(saved);
      }
    } else {
      const newId = `ast-${Date.now()}`;
      const codeNum = String(assets.length + 1).padStart(4, '0');
      const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kualanamu-iasset.app';
      saved = {
        id: newId,
        assetCode: assetData.assetCode || `KNO-AST-${codeNum}`,
        qrCode: assetData.qrCode || `${origin}/assets?id=${newId}`,
        name: assetData.name || 'Aset Baru',
        category: assetData.category || 'Uncategorized',
        subCategory: assetData.subCategory || 'General',
        brand: assetData.brand || 'Generic',
        model: assetData.model || 'Standard',
        serialNumber: assetData.serialNumber || `SN-${Date.now()}`,
        manufacturer: assetData.manufacturer || 'N/A',
        year: assetData.year || new Date().getFullYear(),
        purchaseDate: assetData.purchaseDate || new Date().toISOString().split('T')[0],
        purchasePrice: assetData.purchasePrice || 0,
        currentValue: assetData.currentValue || assetData.purchasePrice || 0,
        warrantyYears: assetData.warrantyYears || 3,
        warrantyExpiry: assetData.warrantyExpiry || new Date().toISOString().split('T')[0],
        vendorName: assetData.vendorName || 'PT Vendor KNO',
        department: assetData.department || 'Airport Operations',
        division: assetData.division || 'Technical',
        locationId: assetData.locationId || initialLocations[0].id,
        locationDetails: assetData.locationDetails || initialLocations[0],
        responsiblePerson: assetData.responsiblePerson || 'Petugas Asset',
        status: assetData.status || 'ACTIVE',
        condition: assetData.condition || 'GOOD',
        criticality: assetData.criticality || 'MEDIUM',
        operationalStatus: assetData.operationalStatus || 'OPERATIONAL',
        maintenanceScheduleType: assetData.maintenanceScheduleType || 'Monthly',
        lastMaintenanceDate: assetData.lastMaintenanceDate || new Date().toISOString().split('T')[0],
        nextMaintenanceDate: assetData.nextMaintenanceDate || new Date().toISOString().split('T')[0],
        photoUrl: assetData.photoUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?w=800&auto=format&fit=crop&q=80',
        notes: assetData.notes || '',
        beritaAcaraPdfUrl: assetData.beritaAcaraPdfUrl || '',
        beritaAcaraFileName: assetData.beritaAcaraFileName || '',
        runningHours: assetData.runningHours || 0
      };
      assets.unshift(saved);
    }

    setStored(STORAGE_KEYS.ASSETS, assets);
    this.addAuditLog('ASSET ADMIN', assetData.id ? 'UPDATE' : 'CREATE', 'Asset Registry', saved.id, saved.name, '', JSON.stringify(saved.status));
    return saved;
  }

  deleteAsset(id: string): boolean {
    const assets = this.getAssets();
    const filtered = assets.filter(a => a.id !== id);
    setStored(STORAGE_KEYS.ASSETS, filtered);
    this.addAuditLog('ASSET ADMIN', 'DELETE', 'Asset Registry', id, 'Deleted Asset', '', '');
    return true;
  }

  // --- TRANSFERS ---
  getTransfers(): AssetTransfer[] {
    return getStored<AssetTransfer[]>(STORAGE_KEYS.TRANSFERS, []);
  }

  createTransfer(transferData: Omit<AssetTransfer, 'id'>): AssetTransfer {
    const transfers = this.getTransfers();
    const newTransfer: AssetTransfer = {
      ...transferData,
      id: `trf-${Date.now()}`
    };
    transfers.unshift(newTransfer);
    setStored(STORAGE_KEYS.TRANSFERS, transfers);

    // Update asset location status if approved
    if (newTransfer.status === 'COMPLETED' || newTransfer.status === 'APPROVED') {
      const asset = this.getAssetById(newTransfer.assetId);
      if (asset) {
        if (newTransfer.transferType === 'EXTERNAL_EXIT') {
          this.deleteAsset(asset.id);
        } else {
          this.saveAsset({
            ...asset,
            status: 'TRANSFERRED',
            notes: `Dipindahkan dari ${newTransfer.fromLocation} ke ${newTransfer.toLocation}`
          });
        }
      }
    }

    this.addAuditLog('ASSET ADMIN', 'TRANSFER', 'Asset Transfer', newTransfer.id, newTransfer.assetName, newTransfer.fromLocation, newTransfer.toLocation);
    return newTransfer;
  }

  approveTransfer(transferId: string, approverName: string): AssetTransfer | undefined {
    const transfers = this.getTransfers();
    const idx = transfers.findIndex(t => t.id === transferId);
    if (idx === -1) return undefined;

    const trf = transfers[idx];
    trf.status = 'APPROVED';
    trf.approvedBy = approverName;
    transfers[idx] = trf;
    setStored(STORAGE_KEYS.TRANSFERS, transfers);

    const asset = this.getAssetById(trf.assetId);
    if (asset) {
      if (trf.transferType === 'EXTERNAL_EXIT') {
        // Mutasi Keluar Bandara Kualanamu -> Hapus dari database aset
        this.deleteAsset(asset.id);
        this.addNotification({
          title: 'Mutasi Keluar Disetujui & Aset Dihapus',
          message: `Aset ${trf.assetCode || asset.assetCode} (${asset.name}) disetujui untuk Mutasi Keluar Bandara Kualanamu oleh ${approverName} dan telah dihapus dari database aset aktif.`,
          type: 'APPROVAL_PENDING',
          severity: 'INFO',
          link: '/assets/transfers'
        });
      } else {
        // Mutasi Internal
        this.saveAsset({
          ...asset,
          status: 'TRANSFERRED',
          notes: `Mutasi disetujui oleh ${approverName}. Dipindahkan dari ${trf.fromLocation} ke ${trf.toLocation}`
        });
        this.addNotification({
          title: 'Mutasi Aset Disetujui',
          message: `Mutasi aset ${trf.assetCode || asset.assetCode} (${asset.name}) ke ${trf.toLocation} disetujui oleh ${approverName}.`,
          type: 'APPROVAL_PENDING',
          severity: 'INFO',
          link: '/assets/transfers'
        });
      }
    }

    this.addAuditLog('MANAGEMENT', 'APPROVAL', 'Asset Transfer', trf.id, trf.assetName, 'PENDING', 'APPROVED', approverName);
    return trf;
  }

  rejectTransfer(transferId: string, approverName: string, reason?: string): AssetTransfer | undefined {
    const transfers = this.getTransfers();
    const idx = transfers.findIndex(t => t.id === transferId);
    if (idx === -1) return undefined;

    const trf = transfers[idx];
    trf.status = 'REJECTED';
    trf.approvedBy = approverName;
    if (reason) trf.notes = `${trf.notes ? trf.notes + ' | ' : ''}Ditolak: ${reason}`;
    transfers[idx] = trf;
    setStored(STORAGE_KEYS.TRANSFERS, transfers);

    this.addNotification({
      title: 'Mutasi Aset Ditolak',
      message: `Pengajuan mutasi aset ${trf.assetName} ditolak oleh ${approverName}.`,
      type: 'APPROVAL_PENDING',
      severity: 'WARNING',
      link: '/assets/transfers'
    });

    this.addAuditLog('MANAGEMENT', 'APPROVAL', 'Asset Transfer', trf.id, trf.assetName, 'PENDING', 'REJECTED', approverName);
    return trf;
  }

  // --- DISPOSALS ---
  getDisposals(): AssetDisposal[] {
    return getStored<AssetDisposal[]>(STORAGE_KEYS.DISPOSALS, []);
  }

  createDisposal(disposalData: Omit<AssetDisposal, 'id'>): AssetDisposal {
    const disposals = this.getDisposals();
    const newDisposal: AssetDisposal = {
      ...disposalData,
      id: `dsp-${Date.now()}`
    };
    disposals.unshift(newDisposal);
    setStored(STORAGE_KEYS.DISPOSALS, disposals);

    const asset = this.getAssetById(newDisposal.assetId);
    if (asset) {
      this.saveAsset({
        ...asset,
        status: 'DISPOSED',
        notes: `Penghapusan Aset (${newDisposal.disposalMethod}) - Nilai: IDR ${newDisposal.disposalValue.toLocaleString()}`
      });
    }

    this.addAuditLog('ASSET ADMIN', 'DISPOSAL', 'Asset Disposal', newDisposal.id, newDisposal.assetName, '', newDisposal.disposalMethod);
    return newDisposal;
  }

  // --- WORK ORDERS ---
  getWorkOrders(): WorkOrder[] {
    return getStored<WorkOrder[]>(STORAGE_KEYS.WORK_ORDERS, initialWorkOrders);
  }

  createWorkOrder(woData: Partial<WorkOrder>): WorkOrder {
    return this.saveWorkOrder(woData);
  }

  updateWorkOrderStatus(id: string, status: WorkOrderStatus, technicianName?: string, technicianNotes?: string, signature?: string): WorkOrder {
    const wo = this.getWorkOrders().find(w => w.id === id);
    if (!wo) throw new Error('Work Order not found');

    const updated: Partial<WorkOrder> = {
      ...wo,
      status,
      technicianName: technicianName || wo.technicianName,
      technicianNotes: technicianNotes || wo.technicianNotes,
      qcSignature: signature || wo.qcSignature
    };

    if (status === 'COMPLETED' || status === 'VERIFIED') {
      updated.actualCompletion = getWIBTimestamp(false, true);
      updated.qcVerification = true;
    }

    return this.saveWorkOrder(updated);
  }

  // --- SCHEDULES ---
  getSchedules(): any[] {
    const assets = this.getAssets();
    return assets.map((a, idx) => ({
      id: `sch-${a.id}`,
      assetId: a.id,
      assetCode: a.assetCode,
      assetName: a.name,
      frequency: a.maintenanceScheduleType || 'Monthly',
      lastDoneDate: a.lastMaintenanceDate || '2026-07-15',
      nextDueDate: a.nextMaintenanceDate || '2026-08-20',
      assignedTechnician: a.responsiblePerson || 'Tim Pemeliharaan KNO',
      status: 'SCHEDULED'
    }));
  }

  saveWorkOrder(woData: Partial<WorkOrder>): WorkOrder {
    const wos = this.getWorkOrders();
    let saved: WorkOrder;

    if (woData.id) {
      const idx = wos.findIndex(w => w.id === woData.id);
      if (idx !== -1) {
        saved = { ...wos[idx], ...woData } as WorkOrder;
        wos[idx] = saved;
      } else {
        saved = woData as WorkOrder;
        wos.unshift(saved);
      }
    } else {
      const woNum = `WO-2026-08-${String(wos.length + 1).padStart(3, '0')}`;
      saved = {
        id: `wo-${Date.now()}`,
        workOrderNumber: woNum,
        assetId: woData.assetId || 'ast-1',
        assetCode: woData.assetCode || 'KNO-AST-0001',
        assetName: woData.assetName || 'Aset Bandara',
        location: woData.location || 'Kualanamu International Airport',
        requesterName: woData.requesterName || 'AOCC Staff',
        problemDescription: woData.problemDescription || 'Kerusakan Operasional',
        priority: woData.priority || 'MEDIUM',
        criticality: woData.criticality || 'MEDIUM',
        technicianName: woData.technicianName || 'Ahmad Fauzi',
        supervisorName: woData.supervisorName || 'Eng. Bambang Susilo',
        createdDate: getWIBTimestamp(false, true),
        targetCompletion: woData.targetCompletion || formatToWIB(new Date(Date.now() + 86400000), false, true),
        slaStatus: 'ON TIME',
        status: woData.status || 'NEW',
        laborCost: woData.laborCost || 250000,
        materialCost: woData.materialCost || 0,
        totalCost: woData.totalCost || 250000,
        supervisorVerification: false,
        qcVerification: false
      };
      wos.unshift(saved);
    }

    setStored(STORAGE_KEYS.WORK_ORDERS, wos);

    // Update asset status if damaged or under maintenance
    if (saved.status === 'IN PROGRESS') {
      const asset = this.getAssetById(saved.assetId);
      if (asset && asset.status !== 'UNDER MAINTENANCE') {
        this.saveAsset({ ...asset, status: 'UNDER MAINTENANCE' });
      }
    } else if (saved.status === 'VERIFIED' || saved.status === 'CLOSED') {
      const asset = this.getAssetById(saved.assetId);
      if (asset && (asset.status === 'UNDER MAINTENANCE' || asset.status === 'DAMAGED')) {
        this.saveAsset({ ...asset, status: 'ACTIVE', condition: 'GOOD', lastMaintenanceDate: new Date().toISOString().split('T')[0] });
      }
    }

    this.addAuditLog('MAINTENANCE / TEKNISI', woData.id ? 'UPDATE' : 'CREATE', 'Work Order', saved.id, saved.workOrderNumber, '', saved.status);
    return saved;
  }

  // --- INSPECTIONS ---
  getInspections(): Inspection[] {
    return getStored<Inspection[]>(STORAGE_KEYS.INSPECTIONS, initialInspections);
  }

  saveInspection(inspData: Partial<Inspection>): Inspection {
    const insps = this.getInspections();
    let saved: Inspection;

    if (inspData.id) {
      const idx = insps.findIndex(i => i.id === inspData.id);
      if (idx !== -1) {
        saved = { ...insps[idx], ...inspData } as Inspection;
        insps[idx] = saved;
      } else {
        saved = inspData as Inspection;
        insps.unshift(saved);
      }
    } else {
      const inspNum = `INSP-2026-08-${String(insps.length + 1).padStart(2, '0')}`;
      saved = {
        id: `insp-${Date.now()}`,
        inspectionNumber: inspNum,
        assetId: inspData.assetId || 'ast-1',
        assetCode: inspData.assetCode || 'KNO-AST-0001',
        assetName: inspData.assetName || 'Aset KNO',
        location: inspData.location || 'Terminal KNO',
        inspectorName: inspData.inspectorName || 'Dedi Kurniawan, S.T.',
        date: getWIBTimestamp(false, true),
        overallResult: inspData.overallResult || 'PASS',
        riskLevel: inspData.riskLevel || 'LOW',
        checklists: inspData.checklists || [],
        findings: inspData.findings || [],
        recommendations: inspData.recommendations || 'Hasil inspeksi layak operasional.',
        status: inspData.status || 'COMPLETED'
      };
      insps.unshift(saved);
    }

    setStored(STORAGE_KEYS.INSPECTIONS, insps);

    // If inspection FAIL, trigger asset status DAMAGED and create notification
    if (saved.overallResult === 'FAIL') {
      const asset = this.getAssetById(saved.assetId);
      if (asset) {
        this.saveAsset({ ...asset, status: 'DAMAGED', condition: 'CRITICAL' });
      }
      this.addNotification({
        title: 'Inspeksi QC FAIL!',
        message: `Inspeksi ${saved.inspectionNumber} pada aset ${saved.assetName} dinyatakan GAGAL. Mohon buatkan Work Order segara.`,
        type: 'INSPECTION_FAILED',
        severity: 'CRITICAL',
        link: '/inspections'
      });
    }

    this.addAuditLog('QC / INSPECTOR', inspData.id ? 'UPDATE' : 'INSPECTION', 'Inspection QC', saved.id, saved.inspectionNumber, '', saved.overallResult);
    return saved;
  }

  // --- SPARE PARTS & INVENTORY ---
  getSpareParts(): SparePart[] {
    return getStored<SparePart[]>(STORAGE_KEYS.SPARE_PARTS, initialSpareParts);
  }

  saveSparePart(partData: Partial<SparePart>): SparePart {
    const parts = this.getSpareParts();
    let saved: SparePart;

    if (partData.id) {
      const idx = parts.findIndex(p => p.id === partData.id);
      if (idx !== -1) {
        saved = { ...parts[idx], ...partData } as SparePart;
        parts[idx] = saved;
      } else {
        saved = partData as SparePart;
        parts.unshift(saved);
      }
    } else {
      const newId = `sp-${Date.now()}`;
      const qty = partData.stockQuantity || 0;
      const min = partData.minimumStock || 10;
      const status = qty === 0 ? 'OUT OF STOCK' : qty <= min ? 'LOW STOCK' : 'IN STOCK';

      saved = {
        id: newId,
        partCode: partData.partCode || `SP-KNO-${Date.now().toString().slice(-4)}`,
        name: partData.name || 'Spare Part Baru',
        category: partData.category || 'General Mechanical',
        compatibleAssetCategories: partData.compatibleAssetCategories || [],
        stockQuantity: qty,
        minimumStock: min,
        maximumStock: partData.maximumStock || 100,
        reorderLevel: partData.reorderLevel || 15,
        unit: partData.unit || 'Pcs',
        unitPrice: partData.unitPrice || 500000,
        warehouseLocation: partData.warehouseLocation || 'Gedung Logistik KNO',
        supplierName: partData.supplierName || 'PT Supplier Indonesia',
        status: status
      };
      parts.unshift(saved);
    }

    setStored(STORAGE_KEYS.SPARE_PARTS, parts);
    this.addAuditLog('ASSET ADMIN', partData.id ? 'UPDATE' : 'CREATE', 'Spare Part Inventory', saved.id, saved.name, '', `Stock: ${saved.stockQuantity}`);
    return saved;
  }

  // --- LOCATIONS ---
  getLocations(): LocationItem[] {
    return getStored<LocationItem[]>(STORAGE_KEYS.LOCATIONS, initialLocations);
  }

  saveLocation(locData: Partial<LocationItem>): LocationItem {
    const locs = this.getLocations();
    let saved: LocationItem;

    if (locData.id) {
      const idx = locs.findIndex(l => l.id === locData.id);
      if (idx !== -1) {
        saved = { ...locs[idx], ...locData } as LocationItem;
        locs[idx] = saved;
      } else {
        saved = locData as LocationItem;
        locs.unshift(saved);
      }
    } else {
      saved = {
        id: `loc-${Date.now()}`,
        airport: 'Kualanamu International Airport (KNO)',
        terminal: locData.terminal || 'Terminal Keberangkatan',
        building: locData.building || 'Main Terminal',
        floor: locData.floor || 'Lantai 1',
        area: locData.area || 'Area Publik',
        room: locData.room || 'Ruang Umum',
        equipmentLocation: locData.equipmentLocation || 'Spesifik',
        zone: locData.zone || 'Landside',
        code: locData.code || `KNO-LOC-${Date.now().toString().slice(-4)}`
      };
      locs.unshift(saved);
    }

    setStored(STORAGE_KEYS.LOCATIONS, locs);
    return saved;
  }

  // --- CATEGORIES ---
  getCategories(): AssetCategory[] {
    return getStored<AssetCategory[]>(STORAGE_KEYS.CATEGORIES, initialCategories);
  }

  saveCategory(catData: Partial<AssetCategory>): AssetCategory {
    const cats = this.getCategories();
    let saved: AssetCategory;

    if (catData.id) {
      const idx = cats.findIndex(c => c.id === catData.id);
      if (idx !== -1) {
        saved = { ...cats[idx], ...catData } as AssetCategory;
        cats[idx] = saved;
      } else {
        saved = catData as AssetCategory;
        cats.unshift(saved);
      }
    } else {
      saved = {
        id: `cat-${Date.now()}`,
        name: catData.name || 'Kategori Baru',
        code: catData.code || `CAT-${Date.now().toString().slice(-3)}`,
        description: catData.description || '',
        subCategories: catData.subCategories || ['Umum']
      };
      cats.unshift(saved);
    }

    setStored(STORAGE_KEYS.CATEGORIES, cats);
    return saved;
  }

  deleteCategory(id: string): void {
    const cats = this.getCategories();
    const filtered = cats.filter(c => c.id !== id);
    setStored(STORAGE_KEYS.CATEGORIES, filtered);
  }

  deleteSubCategory(categoryId: string, subCategoryName: string): void {
    const cats = this.getCategories();
    const idx = cats.findIndex(c => c.id === categoryId);
    if (idx !== -1) {
      cats[idx].subCategories = cats[idx].subCategories.filter(s => s !== subCategoryName);
      setStored(STORAGE_KEYS.CATEGORIES, cats);
    }
  }

  addSubCategory(categoryId: string, subCategoryName: string): void {
    const cats = this.getCategories();
    const idx = cats.findIndex(c => c.id === categoryId);
    if (idx !== -1) {
      if (!cats[idx].subCategories.includes(subCategoryName)) {
        cats[idx].subCategories.push(subCategoryName);
        setStored(STORAGE_KEYS.CATEGORIES, cats);
      }
    }
  }

  // --- VENDORS ---
  getVendors(): Vendor[] {
    return getStored<Vendor[]>(STORAGE_KEYS.VENDORS, initialVendors);
  }

  saveVendor(vendorData: Partial<Vendor>): Vendor {
    const vnds = this.getVendors();
    let saved: Vendor;

    if (vendorData.id) {
      const idx = vnds.findIndex(v => v.id === vendorData.id);
      if (idx !== -1) {
        saved = { ...vnds[idx], ...vendorData } as Vendor;
        vnds[idx] = saved;
      } else {
        saved = vendorData as Vendor;
        vnds.unshift(saved);
      }
    } else {
      saved = {
        id: `vnd-${Date.now()}`,
        code: vendorData.code || `VND-KNO-${Date.now().toString().slice(-4)}`,
        name: vendorData.name || 'PT Vendor Bandara Baru',
        category: vendorData.category || 'General Equipment',
        contactPerson: vendorData.contactPerson || 'Contact Person',
        phone: vendorData.phone || '+62 812-0000-0000',
        email: vendorData.email || 'info@vendor.co.id',
        address: vendorData.address || 'Medan, Sumatera Utara',
        rating: vendorData.rating || 4.5,
        status: vendorData.status || 'ACTIVE',
        activeContractsCount: vendorData.activeContractsCount || 1,
        contractEnd: vendorData.contractEnd || '2027-12-31'
      };
      vnds.unshift(saved);
    }

    setStored(STORAGE_KEYS.VENDORS, vnds);
    return saved;
  }

  deleteVendor(id: string): void {
    const vnds = this.getVendors().filter(v => v.id !== id);
    setStored(STORAGE_KEYS.VENDORS, vnds);
  }

  // --- DEPARTMENTS ---
  getDepartments(): string[] {
    return getStored<string[]>(STORAGE_KEYS.DEPARTMENTS, initialDepartments);
  }

  addDepartment(deptName: string): string[] {
    const depts = this.getDepartments();
    const trimmed = deptName.trim();
    if (trimmed && !depts.includes(trimmed)) {
      depts.push(trimmed);
      setStored(STORAGE_KEYS.DEPARTMENTS, depts);
      this.addAuditLog('SUPER ADMIN', 'CREATE', 'User Management', `dept-${Date.now()}`, `Department: ${trimmed}`);
    }
    return depts;
  }

  // --- USERS ---
  getUsers(): User[] {
    let users = getStored<User[]>(STORAGE_KEYS.USERS, initialUsers);

    // Remove old pre-baked demo seed users (usr-1 through usr-7, etc)
    const demoUserIds = ['usr-1', 'usr-2', 'usr-3', 'usr-4', 'usr-5', 'usr-6', 'usr-7', 'usr-demo-1', 'usr-demo-2'];
    users = users.filter(u => !demoUserIds.includes(u.id));

    // Ensure primary admin@administrator exists with Super Admin role
    const adminIdx = users.findIndex(u => 
      (u.username || '').toLowerCase() === 'admin@administrator' || 
      (u.email || '').toLowerCase() === 'admin@administrator'
    );

    const primaryAdmin: User = {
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
      lastLogin: getWIBTimestamp(false, true)
    };

    if (adminIdx === -1) {
      users.unshift(primaryAdmin);
    } else {
      users[adminIdx] = {
        ...users[adminIdx],
        name: 'Super Administrator',
        username: 'admin@administrator',
        email: 'admin@administrator',
        password: '@ramadhan!',
        role: 'SUPER ADMIN'
      };
    }

    setStored(STORAGE_KEYS.USERS, users);
    return users;
  }

  saveUser(userData: Partial<User>): User {
    const users = this.getUsers();
    let saved: User;

    // Ensure department exists in list if specified
    if (userData.department) {
      this.addDepartment(userData.department);
    }

    if (userData.id) {
      const idx = users.findIndex(u => u.id === userData.id);
      if (idx !== -1) {
        saved = { ...users[idx], ...userData } as User;
        users[idx] = saved;
      } else {
        saved = userData as User;
        users.unshift(saved);
      }
    } else {
      saved = {
        id: `usr-${Date.now()}`,
        name: userData.name || 'Pengguna Baru',
        email: userData.email || 'user@kualanamu.co.id',
        username: userData.username || `user_${Date.now().toString().slice(-4)}`,
        password: userData.password || 'kualanamu123',
        role: userData.role || 'MAINTENANCE / TEKNISI',
        department: userData.department || 'Technical & Engineering',
        division: userData.division || 'Operational Staff',
        phone: userData.phone || '+62 812-3456-7890',
        status: userData.status || 'ACTIVE',
        lastLogin: getWIBTimestamp(false, true)
      };
      users.unshift(saved);
    }

    setStored(STORAGE_KEYS.USERS, users);
    this.addAuditLog('SUPER ADMIN', userData.id ? 'UPDATE' : 'CREATE', 'User Management', saved.id, saved.name, '', saved.role);
    return saved;
  }

  deleteUser(userId: string): boolean {
    let users = this.getUsers();
    const target = users.find(u => u.id === userId);
    if (!target) return false;

    users = users.filter(u => u.id !== userId);
    setStored(STORAGE_KEYS.USERS, users);
    this.addAuditLog('SUPER ADMIN', 'DELETE', 'User Management', userId, target.name, target.role, 'DELETED');
    return true;
  }

  // --- AUDIT LOGS ---
  getAuditLogs(): AuditLog[] {
    return getStored<AuditLog[]>(STORAGE_KEYS.AUDIT_LOGS, initialAuditLogs);
  }

  addAuditLog(
    userRole: string, 
    action: AuditLog['action'], 
    module: string, 
    recordId: string, 
    recordTitle: string, 
    oldValue?: string, 
    newValue?: string,
    userName?: string
  ): void {
    const logs = this.getAuditLogs();
    const newLog: AuditLog = {
      id: `log-${Date.now()}-${Math.floor(Math.random()*1000)}`,
      user: userName || userRole || 'User Active Session',
      userName: userName || userRole || 'User Active Session',
      userRole,
      action,
      module,
      targetModule: module,
      recordId,
      recordTitle,
      details: recordTitle,
      timestamp: getWIBTimestamp(true, true),
      ipAddress: '10.120.4.100',
      oldValue,
      newValue
    };
    logs.unshift(newLog);
    setStored(STORAGE_KEYS.AUDIT_LOGS, logs.slice(0, 200)); // limit max 200 logs
  }

  // --- NOTIFICATIONS ---
  getNotifications(): SystemNotification[] {
    return getStored<SystemNotification[]>(STORAGE_KEYS.NOTIFICATIONS, initialNotifications);
  }

  addNotification(ntf: Omit<SystemNotification, 'id' | 'timestamp' | 'read'>): SystemNotification {
    const ntfs = this.getNotifications();
    const newNtf: SystemNotification = {
      ...ntf,
      id: `ntf-${Date.now()}`,
      timestamp: getWIBTimestamp(false, true),
      read: false
    };
    ntfs.unshift(newNtf);
    setStored(STORAGE_KEYS.NOTIFICATIONS, ntfs);
    return newNtf;
  }

  markNotificationRead(id: string): void {
    const ntfs = this.getNotifications();
    const idx = ntfs.findIndex(n => n.id === id);
    if (idx !== -1) {
      ntfs[idx].read = true;
      setStored(STORAGE_KEYS.NOTIFICATIONS, ntfs);
    }
  }

  // --- SETTINGS ---
  getSettings(): SystemSettings {
    return getStored<SystemSettings>(STORAGE_KEYS.SETTINGS, initialSettings);
  }

  saveSettings(newSettings: Partial<SystemSettings>): SystemSettings {
    const current = this.getSettings();
    const updated = { ...current, ...newSettings };
    setStored(STORAGE_KEYS.SETTINGS, updated);
    this.addAuditLog('SUPER ADMIN', 'UPDATE', 'System Settings', 'settings-1', 'App Settings', '', JSON.stringify(newSettings));
    return updated;
  }

  // --- KPI SUMMARY RECALCULATION ---
  getKpiSummary(): KpiSummary {
    const assets = this.getAssets();
    const wos = this.getWorkOrders();
    const insps = this.getInspections();

    const activeAssets = assets.filter(a => a.status === 'ACTIVE').length;
    const damagedAssets = assets.filter(a => a.status === 'DAMAGED').length;
    const underMaintenance = assets.filter(a => a.status === 'UNDER MAINTENANCE').length;
    const retiredAssets = assets.filter(a => a.status === 'RETIRED' || a.status === 'DISPOSED').length;
    const totalAssetValue = assets.reduce((sum, a) => sum + (a.currentValue || 0), 0);

    const openWorkOrders = wos.filter(w => w.status !== 'CLOSED' && w.status !== 'VERIFIED').length;
    const completedWorkOrdersMonth = wos.filter(w => w.status === 'VERIFIED' || w.status === 'CLOSED').length;
    const maintenanceCostMonth = wos.reduce((sum, w) => sum + (w.totalCost || 0), 0);

    const overdueMaintenanceCount = wos.filter(w => w.slaStatus === 'OVERDUE').length;
    const failedInspectionsMonth = insps.filter(i => i.overallResult === 'FAIL').length;

    const totalAssetsCount = assets.length || 1;
    const assetAvailabilityPct = Math.min(100, Math.round(((activeAssets) / totalAssetsCount) * 1000) / 10);
    const pmCompliancePct = 95.2;
    const slaAchievementPct = Math.min(100, Math.round(((wos.filter(w => w.slaStatus === 'ON TIME').length) / (wos.length || 1)) * 1000) / 10);

    return {
      totalAssets: assets.length,
      activeAssets,
      damagedAssets,
      underMaintenance,
      retiredAssets,
      totalAssetValue,
      maintenanceCostMonth,
      openWorkOrders,
      completedWorkOrdersMonth,
      overdueMaintenanceCount,
      failedInspectionsMonth,
      assetAvailabilityPct,
      pmCompliancePct,
      slaAchievementPct,
      mttrHours: 2.4,
      mtbfHours: 720.5
    };
  }
}

export const api = new ApiService();
