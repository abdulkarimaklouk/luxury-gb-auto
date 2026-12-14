import { describe, expect, it } from 'vitest';
import { VEHICLES_CATALOG } from '../../data/vehicles';
import {
  buildVehicleInstallmentFaqs,
  calculateInstallmentOptions,
  FINANCING_PROGRAMS,
  getVehicleQuickInstallmentSummary,
} from '../installmentCalculator';
import { buildInstallmentInquiryMessage, buildInstallmentWhatsAppUrl } from '../whatsapp';

describe('Installment system & pricing catalog coverage', () => {
  it('populates complete variants, installment figures, warranty, and price history for EVERY vehicle', () => {
    expect(VEHICLES_CATALOG.length).toBeGreaterThanOrEqual(20);

    for (const vehicle of VEHICLES_CATALOG) {
      expect(vehicle.warranty).toBeTruthy();
      expect(vehicle.officialPriceRangeEGP).toBeTruthy();
      expect(vehicle.marketPriceRangeEGP).toBeTruthy();

      expect(vehicle.variants).toBeDefined();
      expect(vehicle.variants!.length).toBeGreaterThanOrEqual(2);

      for (const variant of vehicle.variants!) {
        expect(variant.officialPriceEGP).toBeGreaterThan(0);
        expect(variant.marketPriceEGP).toBeGreaterThan(0);
        expect(variant.downPaymentEGP).toBeGreaterThan(0);
        expect(variant.lowestInstallmentEGP).toBeGreaterThan(0);
      }

      expect(vehicle.priceHistory).toBeDefined();
      expect(vehicle.priceHistory!.length).toBeGreaterThanOrEqual(4);

      let hasIncrease = false;
      let hasDecrease = false;
      for (const change of vehicle.priceHistory!) {
        expect(change.newPriceEGP - change.previousPriceEGP).toBe(change.changeAmountEGP);
        if (change.changeAmountEGP > 0) hasIncrease = true;
        if (change.changeAmountEGP < 0) hasDecrease = true;
      }
      expect(hasIncrease).toBe(true);
      expect(hasDecrease).toBe(true);
    }
  });

  it('calculates available tenure plans, enforces min/max down payment, and unlocks higher privilege tiers', () => {
    const lowCalc = calculateInstallmentOptions({
      vehiclePriceEGP: 1000000,
      condition: 'new',
      year: 2026,
      requestedDownPaymentEGP: 50000, // below 15% (150,000)
    });

    expect(lowCalc.isBelowMinimum).toBe(true);
    expect(lowCalc.effectiveDownPaymentEGP).toBe(150000);
    expect(lowCalc.effectiveDownPaymentPercent).toBe(15);
    expect(lowCalc.validationMessageAr).toBeTruthy();
    expect(lowCalc.activeTier.id).toBe('starter');
    expect(lowCalc.plans.map((p) => p.months)).toEqual([12, 24, 36, 48, 60, 84]);

    const vipCalc = calculateInstallmentOptions({
      vehiclePriceEGP: 1000000,
      condition: 'new',
      year: 2026,
      requestedDownPaymentEGP: 500000, // 50% VIP tier
    });

    expect(vipCalc.isBelowMinimum).toBe(false);
    expect(vipCalc.activeTier.id).toBe('vip');
    expect(vipCalc.availablePrograms.every((p) => p.unlocked)).toBe(true);

    const low60 = lowCalc.plans.find((p) => p.months === 60)!;
    const vip60 = vipCalc.plans.find((p) => p.months === 60)!;
    expect(vip60.monthlyInstallmentEGP).toBeLessThan(low60.monthlyInstallmentEGP);
    expect(vip60.adminFeeEGP).toBe(0);
  });

  it('generates vehicle-specific FAQ items and WhatsApp installment plan links', () => {
    const corolla = VEHICLES_CATALOG.find((v) => v.id === 'toyota-corolla-2027-new')!;
    const variant = corolla.variants![0];
    const faqs = buildVehicleInstallmentFaqs(corolla, variant);

    expect(faqs.length).toBe(6);
    expect(faqs[0].questionAr).toContain('تويوتا كورولا');
    expect(faqs[0].answerAr).toContain('ج.م');

    const summary = getVehicleQuickInstallmentSummary(corolla, variant);
    expect(summary.minDownPaymentEGP).toBeGreaterThan(0);
    expect(summary.lowestMonthlyEGP).toBeGreaterThan(0);

    const calc = calculateInstallmentOptions({
      vehiclePriceEGP: variant.officialPriceEGP!,
      condition: corolla.condition,
      year: corolla.year,
      requestedDownPaymentEGP: 450000,
    });

    const plan60 = calc.plans.find((p) => p.months === 60)!;
    const msg = buildInstallmentInquiryMessage({
      vehicle: corolla,
      selectedVariant: variant,
      vehiclePriceEGP: variant.officialPriceEGP!,
      downPaymentEGP: calc.effectiveDownPaymentEGP,
      downPaymentPercent: calc.effectiveDownPaymentPercent,
      plan: plan60,
      program: FINANCING_PROGRAMS[0],
    });

    expect(msg).toContain('Toyota Corolla 2027');
    expect(msg).toContain('450,000');
    expect(msg).toContain('5 سنوات');

    const url = buildInstallmentWhatsAppUrl({
      vehicle: corolla,
      selectedVariant: variant,
      vehiclePriceEGP: variant.officialPriceEGP!,
      downPaymentEGP: calc.effectiveDownPaymentEGP,
      downPaymentPercent: calc.effectiveDownPaymentPercent,
      plan: plan60,
      program: FINANCING_PROGRAMS[0],
    });
    expect(new URL(url).searchParams.get('text')).toBe(msg);
  });
});
