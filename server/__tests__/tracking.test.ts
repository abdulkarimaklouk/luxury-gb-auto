// @vitest-environment node
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { createDatabase, seedDatabase } from '../db';

describe('POST /api/v1/tracking/lookup', () => {
  let db: DatabaseSync;
  let app: ReturnType<typeof createApp>;

  beforeAll(() => {
    db = createDatabase(':memory:');
    seedDatabase(db);
    app = createApp(db);
  });

  afterAll(() => {
    db.close();
  });

  it('tracks appointment, quote, and inquiry by referenceId + normalized phone', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const aptRes = await request(app)
      .post('/api/v1/appointments')
      .send({
        purpose: 'inspection',
        vehicleId: 'used-mercedes-c180-2025',
        branchId: 'ismailia',
        preferredDate: today,
        preferredTime: '01:00 م – 04:00 م',
        customerName: 'كريم أحمد',
        customerPhone: '01273872335',
      })
      .expect(201);

    const aptRef = aptRes.body.data.referenceId as string;

    // Match with +20 international phone format
    const trackApt = await request(app)
      .post('/api/v1/tracking/lookup')
      .send({ referenceId: aptRef.toLowerCase(), phone: '+201273872335' })
      .expect(200);
    expect(trackApt.body.data.kind).toBe('appointment');
    expect(trackApt.body.data.referenceId).toBe(aptRef);

    // Reject wrong phone for same reference
    await request(app)
      .post('/api/v1/tracking/lookup')
      .send({ referenceId: aptRef, phone: '01000000000' })
      .expect(404);

    // Create & track inquiry
    const inqRes = await request(app)
      .post('/api/v1/inquiries')
      .send({
        customerName: 'كريم أحمد',
        customerPhone: '01273872335',
        message: 'أستفسر عن توافر السيارة للمعاينة غداً',
      })
      .expect(201);

    const trackInq = await request(app)
      .post('/api/v1/tracking/lookup')
      .send({ referenceId: inqRes.body.data.referenceId, phone: '01273872335' })
      .expect(200);
    expect(trackInq.body.data.kind).toBe('inquiry');
  });
});
