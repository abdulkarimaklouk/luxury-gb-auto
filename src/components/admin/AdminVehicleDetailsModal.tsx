import { useEffect, useState } from 'react';
import { Layers, Pencil, Plus, Save, Trash2, TrendingUp, X } from 'lucide-react';
import {
  addAdminPriceHistory,
  createAdminVariant,
  deleteAdminVariant,
  updateAdminVariant,
} from '../../services/adminService';
import { fetchVehicleByIdFromApi } from '../../services/vehicleService';
import type { VehicleRecord, VehicleVariant } from '../../types/vehicle';
import { formatPriceEGP } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { TextField } from '../ui/FormControls';
import { ModalDialog } from '../ui/ModalDialog';

interface AdminVehicleDetailsModalProps {
  open: boolean;
  vehicle: VehicleRecord | null;
  onClose: () => void;
  onVehicleUpdated: (updated: VehicleRecord) => void;
}

export function AdminVehicleDetailsModal({
  open,
  vehicle,
  onClose,
  onVehicleUpdated,
}: AdminVehicleDetailsModalProps) {
  const [section, setSection] = useState<'variants' | 'price-history'>('variants');
  const [currentVehicle, setCurrentVehicle] = useState<VehicleRecord | null>(vehicle);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Variant form state (create or edit)
  const [editingVariantId, setEditingVariantId] = useState<string | null>(null);
  const [varNameAr, setVarNameAr] = useState('');
  const [varNameEn, setVarNameEn] = useState('');
  const [varOfficialPrice, setVarOfficialPrice] = useState('');
  const [varMarketPrice, setVarMarketPrice] = useState('');
  const [varEngine, setVarEngine] = useState('');
  const [varTransmission, setVarTransmission] = useState('');
  const [varHighlights, setVarHighlights] = useState('');

  // Price history form state
  const [phVariantName, setPhVariantName] = useState('');
  const [phPrevPrice, setPhPrevPrice] = useState('');
  const [phNewPrice, setPhNewPrice] = useState('');
  const [phDateIso, setPhDateIso] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (!open || !vehicle) return;
    setCurrentVehicle(vehicle);
    setSection('variants');
    setError(null);
    setFeedback(null);
    resetVariantForm();
    setPhVariantName(`${vehicle.brandAr} ${vehicle.modelAr} ${vehicle.year}`);
    setPhPrevPrice(vehicle.priceEGP ? String(vehicle.priceEGP) : '');
    setPhNewPrice('');
    setPhDateIso(new Date().toISOString().slice(0, 10));

    let active = true;
    fetchVehicleByIdFromApi(vehicle.id).then((fresh) => {
      if (active && fresh) {
        setCurrentVehicle(fresh);
      }
    });
    return () => {
      active = false;
    };
  }, [open, vehicle]);

  const resetVariantForm = () => {
    setEditingVariantId(null);
    setVarNameAr('');
    setVarNameEn('');
    setVarOfficialPrice('');
    setVarMarketPrice('');
    setVarEngine('');
    setVarTransmission('');
    setVarHighlights('');
  };

  const startEditVariant = (variant: VehicleVariant) => {
    setEditingVariantId(variant.id);
    setVarNameAr(variant.nameAr);
    setVarNameEn(variant.nameEn);
    setVarOfficialPrice(variant.officialPriceEGP ? String(variant.officialPriceEGP) : '');
    setVarMarketPrice(variant.marketPriceEGP ? String(variant.marketPriceEGP) : '');
    setVarEngine(variant.engine ?? '');
    setVarTransmission(variant.transmission ?? '');
    setVarHighlights((variant.highlightsAr ?? []).join('، '));
    setError(null);
    setFeedback(null);
  };

  const handleSaveVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVehicle) return;
    setError(null);
    setFeedback(null);

    const officialPrice = Number(varOfficialPrice);
    const marketPrice = varMarketPrice.trim() ? Number(varMarketPrice) : undefined;
    if (varNameAr.trim().length < 2 || varNameEn.trim().length < 2) {
      setError('يُرجى إدخال اسم الفئة بالعربية والإنجليزية.');
      return;
    }
    if (!Number.isFinite(officialPrice) || officialPrice <= 0) {
      setError('يُرجى إدخال السعر الرسمي للفئة بشكل صحيح.');
      return;
    }

    const highlightsAr = varHighlights
      .split(/[،,\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    setBusy(true);
    try {
      const updated = editingVariantId
        ? await updateAdminVariant(currentVehicle.id, editingVariantId, {
            nameAr: varNameAr.trim(),
            nameEn: varNameEn.trim(),
            officialPriceEGP: officialPrice,
            marketPriceEGP: marketPrice && marketPrice > 0 ? marketPrice : undefined,
            engine: varEngine.trim() || undefined,
            transmission: varTransmission.trim() || undefined,
            highlightsAr,
          })
        : await createAdminVariant(currentVehicle.id, {
            nameAr: varNameAr.trim(),
            nameEn: varNameEn.trim(),
            officialPriceEGP: officialPrice,
            marketPriceEGP: marketPrice && marketPrice > 0 ? marketPrice : undefined,
            engine: varEngine.trim() || undefined,
            transmission: varTransmission.trim() || undefined,
            highlightsAr,
          });

      setCurrentVehicle(updated);
      onVehicleUpdated(updated);
      setFeedback(
        editingVariantId
          ? 'تم تحديث بيانات الفئة وإعادة حساب الأقساط تلقائياً.'
          : 'تمت إضافة الفئة الجديدة وتحديث نطاق سعر السيارة تلقائياً.'
      );
      resetVariantForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ بيانات الفئة.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteVariant = async (variant: VehicleVariant) => {
    if (!currentVehicle) return;
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      await deleteAdminVariant(currentVehicle.id, variant.id);
      const fresh = await fetchVehicleByIdFromApi(currentVehicle.id);
      if (fresh) {
        setCurrentVehicle(fresh);
        onVehicleUpdated(fresh);
      }
      if (editingVariantId === variant.id) resetVariantForm();
      setFeedback(`تم حذف الفئة "${variant.nameAr}" بنجاح.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حذف الفئة.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddPriceHistory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentVehicle) return;
    setError(null);
    setFeedback(null);

    const prevPrice = Number(phPrevPrice);
    const nextPrice = Number(phNewPrice);
    if (phVariantName.trim().length < 2) {
      setError('يُرجى إدخال اسم السيارة أو الفئة.');
      return;
    }
    if (!Number.isFinite(prevPrice) || prevPrice <= 0 || !Number.isFinite(nextPrice) || nextPrice <= 0) {
      setError('يُرجى إدخال السعر السابق والسعر الجديد بشكل صحيح.');
      return;
    }

    setBusy(true);
    try {
      await addAdminPriceHistory(currentVehicle.id, {
        variantNameAr: phVariantName.trim(),
        previousPriceEGP: prevPrice,
        newPriceEGP: nextPrice,
        dateIso: phDateIso || undefined,
      });
      const fresh = await fetchVehicleByIdFromApi(currentVehicle.id);
      if (fresh) {
        setCurrentVehicle(fresh);
        onVehicleUpdated(fresh);
      }
      setPhPrevPrice(String(nextPrice));
      setPhNewPrice('');
      setFeedback('تم تسجيل تغير السعر في سجل الأسعار بنجاح.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر إضافة سجل السعر.');
    } finally {
      setBusy(false);
    }
  };

  const variants = currentVehicle?.variants ?? [];
  const priceHistory = currentVehicle?.priceHistory ?? [];

  return (
    <ModalDialog
      open={open && Boolean(currentVehicle)}
      onClose={onClose}
      tone="light"
      closedBy="closerequest"
      maxWidthClass="max-w-4xl w-[94dvw]"
      title={
        currentVehicle
          ? `الفئات وسجل الأسعار: ${currentVehicle.brand} ${currentVehicle.model} ${currentVehicle.year}`
          : 'إدارة الفئات والأسعار'
      }
    >
      {currentVehicle && (
        <div className="space-y-5">
          {/* Inner Section Switcher */}
          <div className="admin-tablist" role="tablist" aria-label="أقسام تفاصيل السيارة">
            <button
              type="button"
              role="tab"
              aria-selected={section === 'variants'}
              onClick={() => setSection('variants')}
              className="admin-tab"
            >
              <Layers className="h-4 w-4 text-[#9A7835]" aria-hidden="true" />
              <span>الفئات والتجهيزات ({variants.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={section === 'price-history'}
              onClick={() => setSection('price-history')}
              className="admin-tab"
            >
              <TrendingUp className="h-4 w-4 text-[#9A7835]" aria-hidden="true" />
              <span>سجل تغيرات الأسعار ({priceHistory.length})</span>
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
              {error}
            </div>
          )}

          {feedback && (
            <div role="status" className="rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] px-4 py-3 text-sm text-[#0F5132]">
              {feedback}
            </div>
          )}

          {/* VARIANTS TAB */}
          <div role="tabpanel" hidden={section !== 'variants'} className="space-y-6">
            {variants.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#D4D4D0] bg-[#FAF9F6] p-5 text-sm text-[#71717A] text-center">
                لا توجد فئات مسجلة لهذه السيارة بعد. أضف أول فئة من النموذج أدناه.
              </p>
            ) : (
              <ul className="space-y-3">
                {variants.map((v) => (
                  <li
                    key={v.id}
                    className="rounded-xl border border-[#E4E4E1] bg-[#FAF9F6] p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-[#0A0A0A]">
                        {v.nameAr}{' '}
                        <span className="text-xs font-normal text-[#71717A]" dir="ltr">
                          ({v.nameEn})
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs text-[#52525B] tabular-nums">
                        <span>
                          الرسمي:{' '}
                          <strong className="text-[#0A0A0A]">
                            {formatPriceEGP(v.officialPriceEGP)}
                          </strong>
                        </span>
                        {v.marketPriceEGP && (
                          <span>السوق: {formatPriceEGP(v.marketPriceEGP)}</span>
                        )}
                        {v.downPaymentEGP && (
                          <span className="text-[#9A7835] font-semibold">
                            أقل مقدم: {formatPriceEGP(v.downPaymentEGP)}
                          </span>
                        )}
                        {v.lowestInstallmentEGP && (
                          <span>أقل قسط: {formatPriceEGP(v.lowestInstallmentEGP)}/شهر</span>
                        )}
                      </div>
                      {(v.engine || v.transmission) && (
                        <p className="text-[11px] text-[#71717A]">
                          {[v.engine, v.transmission].filter(Boolean).join(' • ')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => startEditVariant(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D4D4D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تعديل</span>
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDeleteVariant(v)}
                        aria-label={`حذف الفئة ${v.nameAr}`}
                        className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#FCA5A5] bg-white text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {/* Add / Edit Variant Form */}
            <form
              onSubmit={handleSaveVariant}
              className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0A0A0A]">
                  {editingVariantId ? 'تعديل الفئة المحددة' : 'إضافة فئة جديدة'}
                </h3>
                {editingVariantId && (
                  <button
                    type="button"
                    onClick={resetVariantForm}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#71717A] hover:text-[#0A0A0A] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>إلغاء التعديل</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextField
                  label="اسم الفئة (بالعربية)"
                  name="varNameAr"
                  placeholder="الفئة الأولى — كومفورت"
                  value={varNameAr}
                  onChange={(e) => setVarNameAr(e.target.value)}
                  required
                />
                <TextField
                  label="اسم الفئة (بالإنجليزية)"
                  name="varNameEn"
                  dir="ltr"
                  placeholder="Comfort"
                  value={varNameEn}
                  onChange={(e) => setVarNameEn(e.target.value)}
                  required
                />
                <TextField
                  label="السعر الرسمي (EGP)"
                  name="varOfficialPrice"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  hint={
                    editingVariantId
                      ? 'تغيير السعر الرسمي يسجل تغير السعر تلقائياً ويعيد حساب الأقساط.'
                      : 'يتم حساب المقدم وأقل قسط شهري تلقائياً.'
                  }
                  value={varOfficialPrice}
                  onChange={(e) => setVarOfficialPrice(e.target.value.replace(/[^\d]/g, ''))}
                  required
                />
                <TextField
                  label="سعر السوق الاسترشادي (اختياري)"
                  name="varMarketPrice"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={varMarketPrice}
                  onChange={(e) => setVarMarketPrice(e.target.value.replace(/[^\d]/g, ''))}
                />
                <TextField
                  label="المحرك (اختياري)"
                  name="varEngine"
                  placeholder="1.5T — 170 حصان"
                  value={varEngine}
                  onChange={(e) => setVarEngine(e.target.value)}
                />
                <TextField
                  label="ناقل الحركة (اختياري)"
                  name="varTransmission"
                  placeholder="أوتوماتيك 7 سرعات DCT"
                  value={varTransmission}
                  onChange={(e) => setVarTransmission(e.target.value)}
                />
              </div>

              <TextField
                label="أبرز التجهيزات (مفصولة بفاصلة)"
                name="varHighlights"
                placeholder="فتحة سقف بانوراما، كاميرا 360، شاشة 12 بوصة"
                value={varHighlights}
                onChange={(e) => setVarHighlights(e.target.value)}
              />

              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={busy}>
                  {editingVariantId ? (
                    <Save className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  ) : (
                    <Plus className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  )}
                  <span>
                    {busy
                      ? 'جاري الحفظ...'
                      : editingVariantId
                      ? 'حفظ تعديل الفئة'
                      : 'إضافة الفئة'}
                  </span>
                </Button>
              </div>
            </form>
          </div>

          {/* PRICE HISTORY TAB */}
          <div role="tabpanel" hidden={section !== 'price-history'} className="space-y-6">
            {priceHistory.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#D4D4D0] bg-[#FAF9F6] p-5 text-sm text-[#71717A] text-center">
                لا يوجد سجل تغيرات أسعار لهذه السيارة حتى الآن.
              </p>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-data-table text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                      <th className="py-3 px-4 font-semibold">الفئة / البيان</th>
                      <th className="py-3 px-4 font-semibold">السعر السابق</th>
                      <th className="py-3 px-4 font-semibold">السعر الجديد</th>
                      <th className="py-3 px-4 font-semibold">الفرق</th>
                      <th className="py-3 px-4 font-semibold">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEFED]">
                    {priceHistory.map((item) => {
                      const isIncrease = item.changeAmountEGP > 0;
                      return (
                        <tr key={item.id}>
                          <td data-label="الفئة" className="py-3 px-4 font-medium text-[#0A0A0A]">
                            {item.variantNameAr}
                          </td>
                          <td data-label="السعر السابق" className="py-3 px-4 tabular-nums text-[#71717A]">
                            {formatPriceEGP(item.previousPriceEGP)}
                          </td>
                          <td data-label="السعر الجديد" className="py-3 px-4 tabular-nums font-bold text-[#0A0A0A]">
                            {formatPriceEGP(item.newPriceEGP)}
                          </td>
                          <td data-label="الفرق" className="py-3 px-4 tabular-nums font-bold">
                            <span
                              className={isIncrease ? 'text-[#B91C1C]' : 'text-[#0F5132]'}
                              dir="ltr"
                            >
                              {isIncrease ? '+' : ''}
                              {item.changeAmountEGP.toLocaleString('en-US')} ج.م
                            </span>
                          </td>
                          <td data-label="التاريخ" className="py-3 px-4 tabular-nums text-[#52525B]" dir="ltr">
                            {item.dateIso}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            <form
              onSubmit={handleAddPriceHistory}
              className="rounded-xl border border-[#E4E4E1] bg-white p-5 space-y-4"
            >
              <h3 className="text-sm font-bold text-[#0A0A0A]">تسجيل تغير سعر يدوي</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TextField
                  label="اسم الفئة / البيان"
                  name="phVariantName"
                  value={phVariantName}
                  onChange={(e) => setPhVariantName(e.target.value)}
                  required
                />
                <TextField
                  label="التاريخ"
                  name="phDateIso"
                  type="date"
                  dir="ltr"
                  value={phDateIso}
                  onChange={(e) => setPhDateIso(e.target.value)}
                />
                <TextField
                  label="السعر السابق (EGP)"
                  name="phPrevPrice"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={phPrevPrice}
                  onChange={(e) => setPhPrevPrice(e.target.value.replace(/[^\d]/g, ''))}
                  required
                />
                <TextField
                  label="السعر الجديد (EGP)"
                  name="phNewPrice"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={phNewPrice}
                  onChange={(e) => setPhNewPrice(e.target.value.replace(/[^\d]/g, ''))}
                  required
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" variant="primary" disabled={busy}>
                  <Plus className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
                  <span>{busy ? 'جاري التسجيل...' : 'إضافة إلى سجل الأسعار'}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
