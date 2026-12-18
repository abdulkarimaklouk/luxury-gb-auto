import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth';

export function createAdminRouter(db: DatabaseSync): Router {
  const router = Router();

  // GET /api/v1/admin/overview — Live dealership KPIs & recent leads/appointments
  router.get('/overview', requireAuth, requireAdmin, (_req, res) => {
    const vehicleStats = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN condition = 'new' THEN 1 ELSE 0 END) as newCount,
          SUM(CASE WHEN condition = 'used' THEN 1 ELSE 0 END) as usedCount,
          SUM(CASE WHEN availability = 'available' THEN 1 ELSE 0 END) as availableCount,
          SUM(CASE WHEN availability = 'reserved' THEN 1 ELSE 0 END) as reservedCount
        FROM vehicles
      `)
      .get() as Record<string, number>;

    const customerStats = db
      .prepare("SELECT COUNT(*) as total FROM users WHERE role = 'customer'")
      .get() as { total: number };

    const appointmentStats = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 'pending_confirmation' THEN 1 ELSE 0 END) as pending,
          SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
          SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled
        FROM appointments
      `)
      .get() as Record<string, number>;

    const inquiryStats = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as newCount,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) as contacted,
          SUM(CASE WHEN status = 'closed' THEN 1 ELSE 0 END) as closed
        FROM inquiries
      `)
      .get() as Record<string, number>;

    const quoteStats = db
      .prepare(`
        SELECT
          COUNT(*) as total,
          SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END) as newCount,
          SUM(CASE WHEN status = 'reviewing' THEN 1 ELSE 0 END) as reviewing,
          SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) as approved
        FROM installment_quotes
      `)
      .get() as Record<string, number>;

    const recentAppointments = db
      .prepare(`
        SELECT reference_id as referenceId, purpose, vehicle_title as vehicleTitle,
               branch_name_ar as branchNameAr, preferred_date as preferredDate,
               customer_name as customerName, customer_phone as customerPhone, status, created_at as createdAt
        FROM appointments ORDER BY created_at DESC LIMIT 5
      `)
      .all();

    const recentInquiries = db
      .prepare(`
        SELECT reference_id as referenceId, customer_name as customerName,
               customer_phone as customerPhone, message, status, created_at as createdAt
        FROM inquiries ORDER BY created_at DESC LIMIT 5
      `)
      .all();

    const recentQuotes = db
      .prepare(`
        SELECT reference_id as referenceId, vehicle_title as vehicleTitle,
               down_payment_egp as downPaymentEGP, months, monthly_installment_egp as monthlyInstallmentEGP,
               customer_name as customerName, status, created_at as createdAt
        FROM installment_quotes ORDER BY created_at DESC LIMIT 5
      `)
      .all();

    res.json({
      ok: true,
      data: {
        vehicles: {
          total: Number(vehicleStats.total ?? 0),
          newCount: Number(vehicleStats.newCount ?? 0),
          usedCount: Number(vehicleStats.usedCount ?? 0),
          availableCount: Number(vehicleStats.availableCount ?? 0),
          reservedCount: Number(vehicleStats.reservedCount ?? 0),
        },
        customersCount: Number(customerStats.total ?? 0),
        appointments: {
          total: Number(appointmentStats.total ?? 0),
          pending: Number(appointmentStats.pending ?? 0),
          confirmed: Number(appointmentStats.confirmed ?? 0),
          completed: Number(appointmentStats.completed ?? 0),
          cancelled: Number(appointmentStats.cancelled ?? 0),
        },
        inquiries: {
          total: Number(inquiryStats.total ?? 0),
          newCount: Number(inquiryStats.newCount ?? 0),
          contacted: Number(inquiryStats.contacted ?? 0),
          closed: Number(inquiryStats.closed ?? 0),
        },
        installmentQuotes: {
          total: Number(quoteStats.total ?? 0),
          newCount: Number(quoteStats.newCount ?? 0),
          reviewing: Number(quoteStats.reviewing ?? 0),
          approved: Number(quoteStats.approved ?? 0),
        },
        recentAppointments,
        recentInquiries,
        recentQuotes,
      },
    });
  });

  return router;
}
