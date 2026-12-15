import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { HttpError } from '../app';
import { loadVehicleByIdOrSlug } from '../db';
import { requireAuth, type AuthedRequest } from '../middleware/auth';

export function createFavoritesRouter(db: DatabaseSync): Router {
  const router = Router();

  // GET /api/v1/favorites
  router.get('/', requireAuth, (req: AuthedRequest, res) => {
    const rows = db
      .prepare('SELECT vehicle_id, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC')
      .all(req.user!.id) as Array<{ vehicle_id: string; created_at: string }>;

    res.json({
      ok: true,
      data: rows.map((r) => ({ vehicleId: r.vehicle_id, savedAt: r.created_at })),
    });
  });

  // POST /api/v1/favorites/:vehicleId
  router.post('/:vehicleId', requireAuth, (req: AuthedRequest, res, next) => {
    const vehicle = loadVehicleByIdOrSlug(db, String(req.params.vehicleId));
    if (!vehicle) {
      next(new HttpError(404, 'VEHICLE_NOT_FOUND', 'السيارة المطلوبة غير موجودة.'));
      return;
    }

    db.prepare(`
      INSERT OR IGNORE INTO favorites (user_id, vehicle_id, created_at)
      VALUES (?, ?, ?)
    `).run(req.user!.id, vehicle.id, new Date().toISOString());

    res.status(201).json({ ok: true, data: { vehicleId: vehicle.id, saved: true } });
  });

  // DELETE /api/v1/favorites/:vehicleId
  router.delete('/:vehicleId', requireAuth, (req: AuthedRequest, res) => {
    const vehicleId = String(req.params.vehicleId);
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND vehicle_id = ?').run(
      req.user!.id,
      vehicleId
    );
    res.json({ ok: true, data: { vehicleId, saved: false } });
  });

  return router;
}
