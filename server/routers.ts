import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Admin access required' });
  }
  return next({ ctx });
});

// Company user procedure
const companyProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'company' && ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Company access required' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Dashboard statistics
  dashboard: router({
    stats: companyProcedure.query(async ({ ctx }) => {
      // Admin sees all stats, company users see only their company's stats
      if (ctx.user.role === 'admin') {
        return await db.getDashboardStats();
      } else if (ctx.user.role === 'company' && ctx.user.companyId) {
        return await db.getCompanyDashboardStats(ctx.user.companyId);
      }
      return {
        totalCompanies: 0,
        totalOrders: 0,
        totalFees: 0,
        feesCollected: 0,
        pendingFees: 0,
        pendingOrders: 0,
        activeCompanies: 0,
      };
    }),
  }),

  // Company management
  companies: router({
    loginWithPin: publicProcedure.input(z.object({
      pin: z.string().length(4),
    })).mutation(async ({ input, ctx }) => {
      const { sdk } = await import('./_core/sdk');
      const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

      // Check if it's the ARSP administrator PIN
      if (input.pin === '0222') {
        // Create session token for ARSP admin
        const sessionToken = await sdk.createSessionToken('arsp-admin-0222', {
          name: 'ARSP Administrator',
          expiresInMs: ONE_YEAR_MS,
        });
        
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

        return { 
          success: true, 
          role: 'arsp_admin',
          companyId: null, 
          companyName: 'ARSP Administrator' 
        };
      }

      // Otherwise, check company PINs
      const db = await import('./db');
      const company = await db.getCompanyByPin(input.pin);
      
      if (!company) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid PIN' });
      }
      
      if (company.status !== 'active') {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Company account is inactive' });
      }

      // Create session token for company user
      const sessionToken = await sdk.createSessionToken(`company-${company.id}`, {
        name: company.name,
        expiresInMs: ONE_YEAR_MS,
      });
      
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.cookie(COOKIE_NAME, sessionToken, { ...cookieOptions, maxAge: ONE_YEAR_MS });

      return { 
        success: true, 
        role: 'company',
        companyId: company.id, 
        companyName: company.name 
      };
    }),

    list: adminProcedure.query(async () => {
      return await db.getAllCompanies();
    }),
    
    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getCompanyById(input.id);
    }),

    create: adminProcedure.input(z.object({
      name: z.string().min(1),
      code: z.string().min(1),
      pin: z.string().length(4).regex(/^\d{4}$/),
      location: z.string().optional(),
      contactPerson: z.string().optional(),
      contactEmail: z.string().email().optional().or(z.literal('')),
      contactPhone: z.string().optional(),
      status: z.enum(['active', 'inactive']).default('active'),
    })).mutation(async ({ input }) => {
      await db.createCompany({
        ...input,
        contactEmail: input.contactEmail || null,
      });
      return { success: true };
    }),

    update: adminProcedure.input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      code: z.string().min(1).optional(),
      location: z.string().optional(),
      contactPerson: z.string().optional(),
      contactEmail: z.string().email().optional().or(z.literal('')),
      contactPhone: z.string().optional(),
      status: z.enum(['active', 'inactive']).optional(),
    })).mutation(async ({ input }) => {
      const { id, ...data } = input;
      await db.updateCompany(id, {
        ...data,
        contactEmail: data.contactEmail || null,
      });
      return { success: true };
    }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deleteCompany(input.id);
      return { success: true };
    }),
  }),

  // Reports
  reports: router({
    generateMonthly: adminProcedure.input(z.object({
      year: z.number(),
      month: z.number().min(1).max(12),
    })).query(async ({ input }) => {
      return await db.getMonthlyReport(input.year, input.month);
    }),

    exportMonthlyHTML: adminProcedure.input(z.object({
      year: z.number(),
      month: z.number().min(1).max(12),
    })).mutation(async ({ input }) => {
      const data = await db.getMonthlyReport(input.year, input.month);
      if (!data) return null;
      
      const { generateMonthlyReportHTML } = await import('./utils/pdfGenerator');
      const html = generateMonthlyReportHTML(data);
      return { html };
    }),
  }),

  // Purchase order management
  purchaseOrders: router({
    list: companyProcedure.query(async ({ ctx }) => {
      // Admin sees all orders, company users see only their company's orders
      if (ctx.user.role === 'admin') {
        return await db.getAllPurchaseOrders();
      } else if (ctx.user.role === 'company' && ctx.user.companyId) {
        return await db.getPurchaseOrdersByCompany(ctx.user.companyId);
      }
      return [];
    }),

    search: adminProcedure.input(z.object({
      companyId: z.number().optional(),
      paymentStatus: z.enum(['unpaid', 'partial', 'paid']).optional(),
      startDate: z.date().optional(),
      endDate: z.date().optional(),
      minAmount: z.number().optional(),
      maxAmount: z.number().optional(),
    })).query(async ({ input }) => {
      return await db.searchPurchaseOrders(input);
    }),

    getById: adminProcedure.input(z.object({ id: z.number() })).query(async ({ input }) => {
      return await db.getPurchaseOrderById(input.id);
    }),

    getByCompany: adminProcedure.input(z.object({ companyId: z.number() })).query(async ({ input }) => {
      return await db.getPurchaseOrdersByCompany(input.companyId);
    }),

    create: companyProcedure.input(z.object({
      orderNumber: z.string().min(1),
      companyId: z.number().optional(), // Optional for company users (auto-filled)
      description: z.string().min(1),
      totalAmount: z.number().positive(),
      currency: z.string().default('USD'),
      orderDate: z.date(),
      status: z.enum(['pending', 'approved', 'paid', 'cancelled']).default('pending'),
      notes: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      // For company users, use their linked companyId
      let companyId = input.companyId;
      if (ctx.user.role === 'company') {
        if (!ctx.user.companyId) {
          throw new TRPCError({ code: 'BAD_REQUEST', message: 'User not linked to a company' });
        }
        companyId = ctx.user.companyId;
      }
      
      if (!companyId) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Company ID is required' });
      }

      // Calculate 15% ARSP fee
      const arspFee = Math.round(input.totalAmount * 0.15);
      
      // Create purchase order first to get the ID
      const orderId = await db.createPurchaseOrder({
        ...input,
        companyId,
        arspFee,
        paymentStatus: 'unpaid',
        createdBy: ctx.user.id,
      });

      // Generate QR code
      const { generatePurchaseOrderQRCode } = await import('./utils/qrCodeGenerator');
      const qrCode = await generatePurchaseOrderQRCode({
        orderId,
        orderNumber: input.orderNumber,
        companyId,
        totalAmount: input.totalAmount,
        arspFee,
        orderDate: input.orderDate,
      });

      // Update order with QR code
      await db.updatePurchaseOrder(orderId, { qrCode });

      // Send notification to owner
      const company = await db.getCompanyById(companyId);
      const { notifyOwner } = await import('./_core/notification');
      await notifyOwner({
        title: 'New Purchase Order Created',
        content: `Order ${input.orderNumber} from ${company?.name || 'Unknown Company'} for ${(input.totalAmount / 100).toFixed(2)} USD. ARSP Fee: ${(arspFee / 100).toFixed(2)} USD (15%)`,
      });

      return { success: true, arspFee, qrCode, orderId };
    }),

    update: adminProcedure.input(z.object({
      id: z.number(),
      orderNumber: z.string().min(1).optional(),
      companyId: z.number().optional(),
      description: z.string().min(1).optional(),
      totalAmount: z.number().positive().optional(),
      currency: z.string().optional(),
      orderDate: z.date().optional(),
      status: z.enum(['pending', 'approved', 'paid', 'cancelled']).optional(),
      paymentStatus: z.enum(['unpaid', 'partial', 'paid']).optional(),
      notes: z.string().optional(),
    })).mutation(async ({ input }) => {
      const { id, totalAmount, ...data } = input;
      
      // Recalculate fee if amount changed
      const updateData: any = { ...data };
      if (totalAmount !== undefined) {
        updateData.totalAmount = totalAmount;
        updateData.arspFee = Math.round(totalAmount * 0.15);
      }
      
      await db.updatePurchaseOrder(id, updateData);
      return { success: true };
    }),

    delete: adminProcedure.input(z.object({ id: z.number() })).mutation(async ({ input }) => {
      await db.deletePurchaseOrder(input.id);
      return { success: true };
    }),
  }),

  // Payment management
  payments: router({
    getByOrder: adminProcedure.input(z.object({ purchaseOrderId: z.number() })).query(async ({ input }) => {
      return await db.getPaymentsByPurchaseOrder(input.purchaseOrderId);
    }),

    create: adminProcedure.input(z.object({
      purchaseOrderId: z.number(),
      amount: z.number().positive(),
      paymentDate: z.date(),
      paymentMethod: z.string().optional(),
      referenceNumber: z.string().optional(),
      notes: z.string().optional(),
    })).mutation(async ({ input, ctx }) => {
      // Create payment record
      await db.createPayment({
        ...input,
        recordedBy: ctx.user.id,
      });

      // Update purchase order payment status
      const order = await db.getPurchaseOrderById(input.purchaseOrderId);
      if (order) {
        const payments = await db.getPaymentsByPurchaseOrder(input.purchaseOrderId);
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0) + input.amount;
        
        let paymentStatus: 'unpaid' | 'partial' | 'paid' = 'unpaid';
        if (totalPaid >= order.arspFee) {
          paymentStatus = 'paid';
        } else if (totalPaid > 0) {
          paymentStatus = 'partial';
        }

        await db.updatePurchaseOrder(input.purchaseOrderId, { paymentStatus });

        // Send notification to owner
        const company = await db.getCompanyById(order.companyId);
        const { notifyOwner } = await import('./_core/notification');
        await notifyOwner({
          title: `Payment Recorded - ${paymentStatus === 'paid' ? 'Fully Paid' : 'Partial Payment'}`,
          content: `Payment of ${(input.amount / 100).toFixed(2)} USD received for Order ${order.orderNumber} from ${company?.name || 'Unknown Company'}. Status: ${paymentStatus.toUpperCase()}`,
        });
      }

      return { success: true };
    }),
  }),
});

export type AppRouter = typeof appRouter;
