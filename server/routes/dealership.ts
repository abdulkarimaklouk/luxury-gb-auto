import type { DatabaseSync } from 'node:sqlite';
import { Router } from 'express';
import { DEALERSHIP_CONFIG } from '../../src/config/dealership';

export function createDealershipRouter(db: DatabaseSync): Router {
  const router = Router();

  // GET /api/v1/dealership — Official showroom metadata + live SQLite inventory metrics
  router.get('/', (_req, res) => {
    const stats = db
      .prepare(`
        SELECT
          COUNT(*) as totalVehicles,
          SUM(CASE WHEN condition = 'new' THEN 1 ELSE 0 END) as newCount,
          SUM(CASE WHEN condition = 'used' THEN 1 ELSE 0 END) as usedCount,
          SUM(CASE WHEN availability = 'available' THEN 1 ELSE 0 END) as availableCount,
          COUNT(DISTINCT brand) as brandsCount
        FROM vehicles
      `)
      .get() as Record<string, number>;

    res.json({
      ok: true,
      data: {
        ...DEALERSHIP_CONFIG,
        stats: {
          totalVehicles: Number(stats.totalVehicles ?? 0),
          newCount: Number(stats.newCount ?? 0),
          usedCount: Number(stats.usedCount ?? 0),
          availableCount: Number(stats.availableCount ?? 0),
          brandsCount: Number(stats.brandsCount ?? 0),
        },
      },
    });
  });

  return router;
}
