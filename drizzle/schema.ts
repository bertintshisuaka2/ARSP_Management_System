import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "company"]).default("user").notNull(),
  companyId: int("companyId"), // Link to company for company users
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Mining companies registered in the system
 */
export const companies = mysqlTable("companies", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).notNull().unique(), // Short code like TFM, KCC, etc.
  pin: varchar("pin", { length: 4 }).notNull().unique(), // 4-digit PIN for company login
  location: varchar("location", { length: 255 }), // Location in Lualaba/DRC
  contactPerson: varchar("contactPerson", { length: 255 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 50 }),
  status: mysqlEnum("status", ["active", "inactive"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Purchase orders (Bon de Commande) from mining companies
 */
export const purchaseOrders = mysqlTable("purchaseOrders", {
  id: int("id").autoincrement().primaryKey(),
  orderNumber: varchar("orderNumber", { length: 100 }).notNull().unique(), // Unique order reference
  companyId: int("companyId").notNull(), // Foreign key to companies
  description: text("description").notNull(), // Description of parts/items purchased
  totalAmount: int("totalAmount").notNull(), // Amount in cents to avoid decimal issues
  currency: varchar("currency", { length: 10 }).default("USD").notNull(),
  arspFee: int("arspFee").notNull(), // 15% fee in cents
  orderDate: timestamp("orderDate").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "paid", "cancelled"]).default("pending").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["unpaid", "partial", "paid"]).default("unpaid").notNull(),
  qrCode: text("qrCode"), // QR code data for verification
  notes: text("notes"),
  createdBy: int("createdBy").notNull(), // User who created the record
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = typeof purchaseOrders.$inferInsert;

/**
 * Payment records for ARSP fees
 */
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  purchaseOrderId: int("purchaseOrderId").notNull(), // Foreign key to purchaseOrders
  amount: int("amount").notNull(), // Payment amount in cents
  paymentDate: timestamp("paymentDate").notNull(),
  paymentMethod: varchar("paymentMethod", { length: 100 }), // Bank transfer, cash, etc.
  referenceNumber: varchar("referenceNumber", { length: 100 }), // Payment reference
  notes: text("notes"),
  recordedBy: int("recordedBy").notNull(), // User who recorded the payment
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;
