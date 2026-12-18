// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DatabaseSync } from 'node:sqlite';
import request from 'supertest';
import { createApp } from '../app';
import { env } from '../config';
import { createDatabase, seedDatabase } from '../db';

describe('Luxury GB Auto Express.js Backend API', () => {
  let db: DatabaseSync;
  let app: ReturnType<typeof createApp>;
  let customerToken = '';
  let adminToken = '';

  beforeAll(() => {
    db = createDatabase(':memory:');
    seedDatabase(db);
    app = createApp(db);
  });

  afterAll(() => {
    db.close();
  });

  it('GET /api/v1/health returns healthy status and 20 seeded vehicles', async () => {
    const res = await request(app).get('/api/v1/health').expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.status).toBe('healthy');
    expect(res.body.data.vehiclesCount).toBe(20);
  });

  it('GET /api/v1/vehicles filters by condition, brand, bodyType, and price range', async () => {
    const allRes = await request(app).get('/api/v1/vehicles').expect(200);
    expect(allRes.body.data.total).toBe(20);

    const filteredRes = await request(app)
      .get('/api/v1/vehicles?condition=new&brand=Toyota&bodyType=Sedan&minPrice=1000000&maxPrice=1500000')
      .expect(200);

    expect(filteredRes.body.data.total).toBe(1);
    expect(filteredRes.body.data.items[0].id).toBe('toyota-corolla-2027-new');
    expect(filteredRes.body.data.bodyTypeCounts.Sedan).toBe(1);

    const detailRes = await request(app)
      .get('/api/v1/vehicles/toyota-corolla-2027-new')
      .expect(200);
    expect(detailRes.body.data.variants.length).toBe(3);
    expect(detailRes.body.data.priceHistory.length).toBeGreaterThanOrEqual(4);
  });

  it('POST /api/v1/installments/calculate computes real monthly plans and privilege tiers', async () => {
    const res = await request(app)
      .post('/api/v1/installments/calculate')
      .send({
        vehicleId: 'toyota-corolla-2027-new',
        variantId: 'corolla-2027-elegance',
        downPaymentEGP: 648000,
        programId: 'standard',
      })
      .expect(200);

    expect(res.body.ok).toBe(true);
    expect(res.body.data.vehiclePriceEGP).toBe(1620000);
    expect(res.body.data.effectiveDownPaymentPercent).toBe(40);
    expect(res.body.data.activeTier.id).toBe('fast_track');
    expect(res.body.data.plans.length).toBe(6);
  });

  it('handles customer registration, login, /me profile, and JWT guard', async () => {
    await request(app).get('/api/v1/auth/me').expect(401);

    const regRes = await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'أحمد محمود',
        email: 'ahmed.customer@example.com',
        phone: '01273872335',
        password: 'Password123',
      })
      .expect(201);

    expect(regRes.body.ok).toBe(true);
    expect(regRes.body.data.user.email).toBe('ahmed.customer@example.com');
    expect(regRes.body.data.token).toBeTruthy();

    // Duplicate email rejected with 409
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'أحمد محمود',
        email: 'ahmed.customer@example.com',
        phone: '01273872335',
        password: 'Password123',
      })
      .expect(409);

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'ahmed.customer@example.com',
        password: 'Password123',
      })
      .expect(200);

    customerToken = loginRes.body.data.token;

    const meRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(meRes.body.data.user.fullName).toBe('أحمد محمود');
  });

  it('creates persisted inspection/contract appointments and lists them for the customer', async () => {
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

    const createRes = await request(app)
      .post('/api/v1/appointments')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        purpose: 'contract',
        vehicleId: 'mb-c180-amg-2025',
        variantName: 'C180 AMG Line — استيراد لم ترخص',
        branchId: 'ismailia',
        preferredDate: tomorrow,
        preferredTime: '01:00 م – 04:00 م',
        customerName: 'أحمد محمود',
        customerPhone: '01273872335',
        purchasePreference: 'installment',
        notes: 'خطة تقسيط 36 شهراً بمقدم 40%',
      })
      .expect(201);

    expect(createRes.body.data.referenceId).toMatch(/^GB-CONT-\d{6}$/);
    expect(createRes.body.data.isSimulated).toBe(false);

    const myRes = await request(app)
      .get('/api/v1/appointments/my')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(myRes.body.data.length).toBe(1);
    expect(myRes.body.data[0].vehicleId).toBe('mb-c180-amg-2025');
  });

  it('persists contact inquiries and supports customer favorites', async () => {
    const inqRes = await request(app)
      .post('/api/v1/inquiries')
      .send({
        customerName: 'كريم علي',
        customerPhone: '01000377523',
        message: 'أرغب في الاستفسار عن عروض التقسيط لسيارة مرسيدس C180',
      })
      .expect(201);

    expect(inqRes.body.data.referenceId).toMatch(/^GB-INQ-\d{6}$/);

    await request(app)
      .post('/api/v1/favorites/mb-c180-amg-2025')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(201);

    const favRes = await request(app)
      .get('/api/v1/favorites')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);
    expect(favRes.body.data.map((f: { vehicleId: string }) => f.vehicleId)).toContain(
      'mb-c180-amg-2025'
    );

    await request(app)
      .delete('/api/v1/favorites/mb-c180-amg-2025')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);
  });

  it('enforces admin role guard and records price history automatically on admin price update', async () => {
    // Regular customer gets 403 on admin endpoints
    await request(app)
      .get('/api/v1/appointments')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(403);

    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: env.adminEmail,
        password: env.adminPassword,
      })
      .expect(200);

    adminToken = adminLogin.body.data.token;

    const patchRes = await request(app)
      .patch('/api/v1/vehicles/mb-c180-amg-2025')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ priceEGP: 3700000 })
      .expect(200);

    expect(patchRes.body.data.priceEGP).toBe(3700000);
    expect(patchRes.body.data.priceHistory[0].changeAmountEGP).toBe(50000);
  });

  it('serves dealership metadata with live stats, vehicle FAQs, and similar cars', async () => {
    const dealershipRes = await request(app).get('/api/v1/dealership').expect(200);
    expect(dealershipRes.body.data.branches.length).toBe(2);
    expect(dealershipRes.body.data.stats.totalVehicles).toBe(20);
    expect(dealershipRes.body.data.stats.newCount).toBe(10);
    expect(dealershipRes.body.data.stats.usedCount).toBe(10);

    const faqRes = await request(app)
      .get('/api/v1/vehicles/toyota-corolla-2027-new/faqs?variantId=corolla-2027-elegance')
      .expect(200);
    expect(faqRes.body.data.items.length).toBe(6);
    expect(faqRes.body.data.items[0].answerAr).toContain('243,000');

    const similarRes = await request(app)
      .get('/api/v1/vehicles/toyota-corolla-2027-new/similar')
      .expect(200);
    expect(similarRes.body.data.length).toBe(4);
    expect(
      similarRes.body.data.every((v: { id: string }) => v.id !== 'toyota-corolla-2027-new')
    ).toBe(true);
  });

  it('supports admin variant CRUD, automatic variant price-history logging, and saved installment quotes', async () => {
    // 1. Add a new variant on Skoda Octavia
    const addVarRes = await request(app)
      .post('/api/v1/vehicles/skoda-octavia-2026-new/variants')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        id: 'octavia-vrs-test',
        nameAr: 'اتوماتيك / vRS Sportline',
        nameEn: 'vRS Sportline',
        officialPriceEGP: 2250000,
        marketPriceEGP: 2300000,
      })
      .expect(201);

    expect(
      addVarRes.body.data.variants.some((v: { id: string }) => v.id === 'octavia-vrs-test')
    ).toBe(true);

    // 2. Update variant price -> records new price history row automatically
    const updateVarRes = await request(app)
      .patch('/api/v1/vehicles/skoda-octavia-2026-new/variants/octavia-vrs-test')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ officialPriceEGP: 2200000 })
      .expect(200);

    expect(updateVarRes.body.data.priceHistory[0].changeAmountEGP).toBe(-50000);

    // 3. Delete test variant
    await request(app)
      .delete('/api/v1/vehicles/skoda-octavia-2026-new/variants/octavia-vrs-test')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    // 4. Save an installment quote as logged-in customer and retrieve via /quotes/my
    const quoteRes = await request(app)
      .post('/api/v1/installments/quotes')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        vehicleId: 'toyota-corolla-2027-new',
        variantId: 'corolla-2027-elegance',
        downPaymentEGP: 648000,
        months: 36,
        programId: 'standard',
        customerName: 'أحمد محمود',
        customerPhone: '01273872335',
      })
      .expect(201);

    expect(quoteRes.body.data.referenceId).toMatch(/^GB-FIN-\d{6}$/);
    expect(quoteRes.body.data.downPaymentPercent).toBe(40);
    expect(quoteRes.body.data.months).toBe(36);

    const myQuotesRes = await request(app)
      .get('/api/v1/installments/quotes/my')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);

    expect(myQuotesRes.body.data.length).toBe(1);
    expect(myQuotesRes.body.data[0].referenceId).toBe(quoteRes.body.data.referenceId);
  });

  it('supports profile/password updates, live slot availability, and customer appointment cancellation', async () => {
    // 1. Update customer profile
    const profileRes = await request(app)
      .patch('/api/v1/auth/me')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ fullName: 'أحمد محمود السيد', phone: '01222745648' })
      .expect(200);

    expect(profileRes.body.data.user.fullName).toBe('أحمد محمود السيد');
    customerToken = profileRes.body.data.token;

    // 2. Change password & verify login with new password
    await request(app)
      .patch('/api/v1/auth/password')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword456' })
      .expect(200);

    const reloginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'ahmed.customer@example.com', password: 'NewPassword456' })
      .expect(200);
    customerToken = reloginRes.body.data.token;

    // 3. Check live slot availability on tomorrow's date (already has 1 contract booking on 01:00 - 04:00)
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const availBefore = await request(app)
      .get(`/api/v1/appointments/availability?branchId=ismailia&date=${tomorrow}`)
      .expect(200);

    const bookedSlot = availBefore.body.data.slots.find(
      (s: { slot: string }) => s.slot === '01:00 م – 04:00 م'
    );
    expect(bookedSlot.bookedCount).toBe(1);
    expect(bookedSlot.remaining).toBe(2);

    // 4. Customer cancels their own appointment -> slot availability restores
    const myRes = await request(app)
      .get('/api/v1/appointments/my')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);
    const refId = myRes.body.data[0].referenceId;

    const cancelRes = await request(app)
      .patch(`/api/v1/appointments/${refId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(200);
    expect(cancelRes.body.data.status).toBe('cancelled');

    const availAfter = await request(app)
      .get(`/api/v1/appointments/availability?branchId=ismailia&date=${tomorrow}`)
      .expect(200);
    const restoredSlot = availAfter.body.data.slots.find(
      (s: { slot: string }) => s.slot === '01:00 م – 04:00 م'
    );
    expect(restoredSlot.bookedCount).toBe(0);
    expect(restoredSlot.remaining).toBe(3);
  });

  it('serves admin overview KPIs and supports inquiry & installment quote status workflows', async () => {
    // Non-admin blocked from overview
    await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${customerToken}`)
      .expect(403);

    const overviewRes = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);

    expect(overviewRes.body.data.vehicles.total).toBe(20);
    expect(overviewRes.body.data.customersCount).toBeGreaterThanOrEqual(1);
    expect(overviewRes.body.data.inquiries.total).toBeGreaterThanOrEqual(1);
    expect(overviewRes.body.data.installmentQuotes.total).toBeGreaterThanOrEqual(1);

    const inqRef = overviewRes.body.data.recentInquiries[0].referenceId;
    const inqUpdate = await request(app)
      .patch(`/api/v1/inquiries/${inqRef}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'contacted' })
      .expect(200);
    expect(inqUpdate.body.data.status).toBe('contacted');

    const quoteRef = overviewRes.body.data.recentQuotes[0].referenceId;
    const quoteUpdate = await request(app)
      .patch(`/api/v1/installments/quotes/${quoteRef}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' })
      .expect(200);
    expect(quoteUpdate.body.data.status).toBe('approved');
  });
});
