import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

// Users table (maps to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  role: text('role'),
  department: text('department'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Assets table
export const assets = pgTable('assets', {
  id: text('id').primaryKey(),
  assetCode: text('asset_code').notNull(),
  qrCode: text('qr_code'),
  name: text('name').notNull(),
  category: text('category'),
  subCategory: text('sub_category'),
  brand: text('brand'),
  model: text('model'),
  serialNumber: text('serial_number'),
  manufacturer: text('manufacturer'),
  year: integer('year'),
  purchaseDate: text('purchase_date'),
  purchasePrice: integer('purchase_price'),
  currentValue: integer('current_value'),
  vendorName: text('vendor_name'),
  department: text('department'),
  division: text('division'),
  locationId: text('location_id'),
  responsiblePerson: text('responsible_person'),
  status: text('status'),
  condition: text('condition'),
  criticality: text('criticality'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Work Orders table
export const workOrders = pgTable('work_orders', {
  id: text('id').primaryKey(),
  workOrderNumber: text('work_order_number').notNull(),
  assetId: text('asset_id'),
  assetCode: text('asset_code'),
  assetName: text('asset_name'),
  location: text('location'),
  problemDescription: text('problem_description'),
  priority: text('priority'),
  status: text('status'),
  technicianName: text('technician_name'),
  totalCost: integer('total_cost'),
  createdDate: text('created_date'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Inspections table
export const inspections = pgTable('inspections', {
  id: text('id').primaryKey(),
  inspectionNumber: text('inspection_number').notNull(),
  assetId: text('asset_id'),
  assetCode: text('asset_code'),
  assetName: text('asset_name'),
  inspectorName: text('inspector_name'),
  overallResult: text('overall_result'),
  date: text('date'),
  createdAt: timestamp('created_at').defaultNow(),
});

// System Settings table
export const systemSettings = pgTable('system_settings', {
  id: text('id').primaryKey(),
  appName: text('app_name'),
  appCode: text('app_code'),
  logoUrl: text('logo_url'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  workOrders: many(workOrders),
}));
