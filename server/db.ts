import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, companies, InsertCompany, purchaseOrders, InsertPurchaseOrder, payments, InsertPayment } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Company queries
export async function getAllCompanies() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(companies).orderBy(desc(companies.createdAt));
}

export async function getCompanyById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(companies).values(company);
  return result;
}

export async function updateCompany(id: number, company: Partial<InsertCompany>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(companies).set(company).where(eq(companies.id, id));
}

export async function deleteCompany(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(companies).where(eq(companies.id, id));
}

// Purchase Order queries
export async function getAllPurchaseOrders() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(purchaseOrders).orderBy(desc(purchaseOrders.createdAt));
}

export async function getPurchaseOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(purchaseOrders).where(eq(purchaseOrders.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPurchaseOrdersByCompany(companyId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(purchaseOrders).where(eq(purchaseOrders.companyId, companyId)).orderBy(desc(purchaseOrders.createdAt));
}

export async function createPurchaseOrder(order: InsertPurchaseOrder): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(purchaseOrders).values(order);
  // @ts-ignore - insertId exists on MySQL result
  return Number(result[0].insertId);
}

export async function updatePurchaseOrder(id: number, order: Partial<InsertPurchaseOrder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(purchaseOrders).set(order).where(eq(purchaseOrders.id, id));
}

export async function deletePurchaseOrder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(purchaseOrders).where(eq(purchaseOrders.id, id));
}

// Payment queries
export async function getPaymentsByPurchaseOrder(purchaseOrderId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(payments).where(eq(payments.purchaseOrderId, purchaseOrderId)).orderBy(desc(payments.createdAt));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(payments).values(payment);
  return result;
}

// Dashboard statistics
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const totalOrdersResult = await db.select({ count: sql<number>`count(*)` }).from(purchaseOrders);
  const totalOrders = totalOrdersResult[0]?.count || 0;

  const totalFeesResult = await db.select({ total: sql<number>`sum(${purchaseOrders.arspFee})` }).from(purchaseOrders);
  const totalFees = totalFeesResult[0]?.total || 0;

  const totalPaidResult = await db.select({ total: sql<number>`sum(${payments.amount})` }).from(payments);
  const totalPaid = totalPaidResult[0]?.total || 0;

  const pendingOrdersResult = await db.select({ count: sql<number>`count(*)` }).from(purchaseOrders).where(eq(purchaseOrders.paymentStatus, 'unpaid'));
  const pendingOrders = pendingOrdersResult[0]?.count || 0;

  const companiesCountResult = await db.select({ count: sql<number>`count(*)` }).from(companies).where(eq(companies.status, 'active'));
  const activeCompanies = companiesCountResult[0]?.count || 0;

  return {
    totalCompanies: activeCompanies,
    totalOrders,
    totalFees,
    feesCollected: totalPaid,
    pendingFees: totalFees - totalPaid,
    pendingOrders,
    activeCompanies,
  };
}

// Search purchase orders with filters
export async function searchPurchaseOrders(filters: {
  companyId?: number;
  paymentStatus?: 'unpaid' | 'partial' | 'paid';
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
}) {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(purchaseOrders);
  const conditions = [];

  if (filters.companyId) {
    conditions.push(eq(purchaseOrders.companyId, filters.companyId));
  }

  if (filters.paymentStatus) {
    conditions.push(eq(purchaseOrders.paymentStatus, filters.paymentStatus));
  }

  if (filters.startDate) {
    conditions.push(sql`${purchaseOrders.orderDate} >= ${filters.startDate}`);
  }

  if (filters.endDate) {
    conditions.push(sql`${purchaseOrders.orderDate} <= ${filters.endDate}`);
  }

  if (filters.minAmount !== undefined) {
    conditions.push(sql`${purchaseOrders.totalAmount} >= ${filters.minAmount}`);
  }

  if (filters.maxAmount !== undefined) {
    conditions.push(sql`${purchaseOrders.totalAmount} <= ${filters.maxAmount}`);
  }

  if (conditions.length > 0) {
    query = query.where(and(...conditions)) as any;
  }

  return await query.orderBy(desc(purchaseOrders.orderDate));
}

// Get monthly report
export async function getMonthlyReport(year: number, month: number) {
  const db = await getDb();
  if (!db) return null;

  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const orders = await db
    .select()
    .from(purchaseOrders)
    .where(
      and(
        sql`${purchaseOrders.orderDate} >= ${startDate}`,
        sql`${purchaseOrders.orderDate} <= ${endDate}`
      )
    )
    .orderBy(desc(purchaseOrders.orderDate));

  const totalOrdersCount = orders.length;
  const totalAmount = orders.reduce((sum, order) => sum + order.totalAmount, 0);
  const totalFees = orders.reduce((sum, order) => sum + order.arspFee, 0);

  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
  const partialOrders = orders.filter(o => o.paymentStatus === 'partial');
  const unpaidOrders = orders.filter(o => o.paymentStatus === 'unpaid');

  // Get payments for this month
  const monthPayments = await db
    .select()
    .from(payments)
    .where(
      and(
        sql`${payments.paymentDate} >= ${startDate}`,
        sql`${payments.paymentDate} <= ${endDate}`
      )
    );

  const totalPaid = monthPayments.reduce((sum, p) => sum + p.amount, 0);

  return {
    year,
    month,
    startDate,
    endDate,
    totalOrders: totalOrdersCount,
    totalAmount,
    totalFees,
    totalPaid,
    pendingFees: totalFees - totalPaid,
    paidOrdersCount: paidOrders.length,
    partialOrdersCount: partialOrders.length,
    unpaidOrdersCount: unpaidOrders.length,
    orders,
  };
}

// Get dashboard stats for a specific company
export async function getCompanyDashboardStats(companyId: number) {
  const db = await getDb();
  if (!db) {
    return {
      totalCompanies: 0,
      totalOrders: 0,
      totalFees: 0,
      feesCollected: 0,
      pendingFees: 0,
      pendingOrders: 0,
      activeCompanies: 0,
    };
  }

  // Get company's purchase orders
  const companyOrders = await db.select().from(purchaseOrders).where(eq(purchaseOrders.companyId, companyId));
  
  const totalOrders = companyOrders.length;
  const totalFees = companyOrders.reduce((sum, order) => sum + order.arspFee, 0);
  const pendingOrders = companyOrders.filter(order => order.paymentStatus === 'unpaid').length;

  // Get company's payments
  const orderIds = companyOrders.map(order => order.id);
  let totalPaid = 0;
  if (orderIds.length > 0) {
    const companyPayments = await db.select().from(payments).where(sql`${payments.purchaseOrderId} IN (${sql.join(orderIds.map(id => sql`${id}`), sql`, `)})`);
    totalPaid = companyPayments.reduce((sum, payment) => sum + payment.amount, 0);
  }

  return {
    totalCompanies: 1, // Company user sees only their company
    totalOrders,
    totalFees,
    feesCollected: totalPaid,
    pendingFees: totalFees - totalPaid,
    pendingOrders,
    activeCompanies: 1,
  };
}

// Get company by PIN for authentication
export async function getCompanyByPin(pin: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(companies).where(eq(companies.pin, pin)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}
