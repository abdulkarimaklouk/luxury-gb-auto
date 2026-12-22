import { useEffect, useId, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import {
  createAdminVehicle,
  updateAdminVehicle,
  type CreateVehiclePayload,
} from '../../services/adminService';
import type { BodyType, VehicleCondition, VehicleRecord } from '../../types/vehicle';
import { BODY_TYPE_LABELS_AR } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { SelectField, TextareaField, TextField } from '../ui/FormControls';
import { ModalDialog } from '../ui/ModalDialog';
import { AVAILABILITY_OPTIONS } from './adminMeta';

const BODY_TYPES: BodyType[] = ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'MPV', 'Mini Van'];

interface AdminVehicleFormModalProps {
  open: boolean;
  vehicle: VehicleRecord | null;
  onClose: () => void;
  onSaved: (saved: VehicleRecord, isNew: boolean) => void;
}

export function AdminVehicleFormModal({
  open,
  vehicle,
  onClose,
  onSaved,
}: AdminVehicleFormModalProps) {
  const isEdit = Boolean(vehicle);
  const formId = useId();

  // Create fields
  const [condition, setCondition] = useState<VehicleCondition>('new');
  const [brand, setBrand] = useState('');
  const [brandAr, setBrandAr] = useState('');
  const [model, setModel] = useState('');
  const [modelAr, setModelAr] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [bodyType, setBodyType] = useState<BodyType>('SUV');
  const [mileageKm, setMileageKm] = useState('0');
  const [engineCapacity, setEngineCapacity] = useState('');
  const [transmission, setTransmission] = useState('أوتوماتيك');
  const [fuelType, setFuelType] = useState('بنزين');
  const [exteriorColor, setExteriorColor] = useState('');
  const [imageUrls, setImageUrls] = useState<Array<{ src: string; alt: string }>>([
    { src: '/images/dealership/c180-2025-real.jpg', alt: '' },
  ]);
  const [specs, setSpecs] = useState<Array<{ labelAr: string; valueAr: string }>>([]);

  // Shared / Edit fields
  const [priceEGP, setPriceEGP] = useState('');
  const [trim, setTrim] = useState('');
  const [warranty, setWarranty] = useState('');
  const [availability, setAvailability] = useState<VehicleRecord['availability']>('available');
  const [featured, setFeatured] = useState(false);
  const [showroomOfferNoteAr, setShowroomOfferNoteAr] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (vehicle) {
      setPriceEGP(vehicle.priceEGP ? String(vehicle.priceEGP) : '');
      setTrim(vehicle.trim ?? '');
      setWarranty(vehicle.warranty ?? '');
      setAvailability(vehicle.availability);
      setFeatured(vehicle.featured);
      setShowroomOfferNoteAr(vehicle.showroomOfferNoteAr ?? '');
    } else {
      setCondition('new');
      setBrand('');
      setBrandAr('');
      setModel('');
      setModelAr('');
      setYear(String(new Date().getFullYear()));
      setBodyType('SUV');
      setMileageKm('0');
      setEngineCapacity('');
      setTransmission('أوتوماتيك');
      setFuelType('بنزين');
      setExteriorColor('');
      setPriceEGP('');
      setTrim('');
      setWarranty('');
      setAvailability('available');
      setFeatured(false);
      setShowroomOfferNoteAr('');
      setImageUrls([{ src: '/images/dealership/c180-2025-real.jpg', alt: '' }]);
      setSpecs([]);
    }
  }, [open, vehicle]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(priceEGP);
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('يُرجى إدخال سعر صحيح أكبر من صفر.');
      return;
    }

    setSubmitting(true);
    try {
      if (vehicle) {
        const updated = await updateAdminVehicle(vehicle.id, {
          priceEGP: parsedPrice,
          availability,
          featured,
          trim: trim.trim() || undefined,
          warranty: warranty.trim() || undefined,
          showroomOfferNoteAr: showroomOfferNoteAr.trim() || undefined,
        });
        onSaved(updated, false);
        onClose();
      } else {
        const parsedYear = Number(year);
        if (
          brand.trim().length < 2 ||
          brandAr.trim().length < 2 ||
          model.trim().length < 1 ||
          modelAr.trim().length < 1
        ) {
          setError('يُرجى إدخال اسم الماركة والموديل بالإنجليزية والعربية.');
          setSubmitting(false);
          return;
        }
        if (!Number.isInteger(parsedYear) || parsedYear < 2000 || parsedYear > 2030) {
          setError('يُرجى إدخال سنة صنع صحيحة بين 2000 و 2030.');
          setSubmitting(false);
          return;
        }

        const validImages = imageUrls
          .map((img) => ({
            src: img.src.trim(),
            alt: img.alt.trim() || `${brand.trim()} ${model.trim()} ${parsedYear}`,
          }))
          .filter((img) => img.src.length > 0);

        if (validImages.length === 0) {
          setError('يُرجى إضافة رابط صورة واحدة على الأقل للسيارة.');
          setSubmitting(false);
          return;
        }

        const payload: CreateVehiclePayload = {
          condition,
          brand: brand.trim(),
          brandAr: brandAr.trim(),
          model: model.trim(),
          modelAr: modelAr.trim(),
          year: parsedYear,
          bodyType,
          priceEGP: parsedPrice,
          mileageKm: condition === 'used' ? Math.max(0, Number(mileageKm) || 0) : 0,
          trim: trim.trim() || undefined,
          engineCapacity: engineCapacity.trim() || undefined,
          transmission: transmission.trim() || undefined,
          fuelType: fuelType.trim() || 'بنزين',
          exteriorColor: exteriorColor.trim() || undefined,
          warranty: warranty.trim() || undefined,
          availability,
          featured,
          images: validImages,
          specs: specs
            .map((s) => ({ labelAr: s.labelAr.trim(), valueAr: s.valueAr.trim() }))
            .filter((s) => s.labelAr && s.valueAr),
        };

        const created = await createAdminVehicle(payload);
        onSaved(created, true);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حفظ بيانات السيارة.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      tone="light"
      closedBy="closerequest"
      maxWidthClass="max-w-3xl w-[94dvw]"
      title={
        vehicle
          ? `تعديل السيارة: ${vehicle.brand} ${vehicle.model} ${vehicle.year}`
          : 'إضافة سيارة جديدة إلى المعرض'
      }
    >
      <form id={formId} onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <div role="alert" className="rounded-lg border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]">
            {error}
          </div>
        )}

        {!isEdit && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <SelectField
                label="حالة السيارة"
                name="condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value as VehicleCondition)}
                required
              >
                <option value="new">جديدة (زيرو)</option>
                <option value="used">مستعملة</option>
              </SelectField>

              <SelectField
                label="نمط الهيكل"
                name="bodyType"
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value as BodyType)}
                required
              >
                {BODY_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {BODY_TYPE_LABELS_AR[bt]} ({bt})
                  </option>
                ))}
              </SelectField>

              <TextField
                label="سنة الصنع"
                name="year"
                type="text"
                inputMode="numeric"
                dir="ltr"
                value={year}
                onChange={(e) => setYear(e.target.value.replace(/[^\d]/g, ''))}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <TextField
                label="الماركة (بالإنجليزية)"
                name="brand"
                dir="ltr"
                placeholder="Mercedes-Benz"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
              <TextField
                label="الماركة (بالعربية)"
                name="brandAr"
                placeholder="مرسيدس بنز"
                value={brandAr}
                onChange={(e) => setBrandAr(e.target.value)}
                required
              />
              <TextField
                label="الموديل (بالإنجليزية)"
                name="model"
                dir="ltr"
                placeholder="C180"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                required
              />
              <TextField
                label="الموديل (بالعربية)"
                name="modelAr"
                placeholder="سي 180"
                value={modelAr}
                onChange={(e) => setModelAr(e.target.value)}
                required
              />
            </div>
          </>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <TextField
            label="السعر بالجنيه المصري (EGP)"
            name="priceEGP"
            type="text"
            inputMode="numeric"
            dir="ltr"
            placeholder="2500000"
            hint={
              isEdit
                ? 'عند تغيير السعر يتم تسجيل تغير السعر تلقائياً في سجل أسعار السيارة.'
                : undefined
            }
            value={priceEGP}
            onChange={(e) => setPriceEGP(e.target.value.replace(/[^\d]/g, ''))}
            required
          />

          <SelectField
            label="حالة التوافر"
            name="availability"
            value={availability}
            onChange={(e) =>
              setAvailability(e.target.value as VehicleRecord['availability'])
            }
            required
          >
            {AVAILABILITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </SelectField>

          <TextField
            label="الفئة / التجهيز"
            name="trim"
            placeholder="Avantgarde / Highline"
            value={trim}
            onChange={(e) => setTrim(e.target.value)}
          />

          <TextField
            label="الضمان"
            name="warranty"
            placeholder="ضمان 3 سنوات أو 100,000 كم"
            value={warranty}
            onChange={(e) => setWarranty(e.target.value)}
          />
        </div>

        {isEdit ? (
          <TextareaField
            label="ملاحظة عرض المعرض (تظهر على صفحة السيارة)"
            name="showroomOfferNoteAr"
            placeholder="مثال: تسليم فوري بفرع مدينة نصر مع إمكانية التقسيط حتى 7 سنوات..."
            value={showroomOfferNoteAr}
            onChange={(e) => setShowroomOfferNoteAr(e.target.value)}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {condition === 'used' && (
                <TextField
                  label="العداد (كم)"
                  name="mileageKm"
                  type="text"
                  inputMode="numeric"
                  dir="ltr"
                  value={mileageKm}
                  onChange={(e) => setMileageKm(e.target.value.replace(/[^\d]/g, ''))}
                />
              )}
              <TextField
                label="سعة المحرك"
                name="engineCapacity"
                placeholder="1500 سي سي تيربو"
                value={engineCapacity}
                onChange={(e) => setEngineCapacity(e.target.value)}
              />
              <TextField
                label="ناقل الحركة"
                name="transmission"
                placeholder="أوتوماتيك"
                value={transmission}
                onChange={(e) => setTransmission(e.target.value)}
              />
              <TextField
                label="الوقود"
                name="fuelType"
                placeholder="بنزين"
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value)}
              />
              <TextField
                label="اللون الخارجي"
                name="exteriorColor"
                placeholder="أسود ميتاليك"
                value={exteriorColor}
                onChange={(e) => setExteriorColor(e.target.value)}
              />
            </div>

            {/* Images List */}
            <fieldset className="rounded-xl border border-[#E4E4E1] bg-[#FAF9F6] p-4 space-y-3">
              <legend className="px-1 text-xs font-bold text-[#0A0A0A]">صور السيارة</legend>
              {imageUrls.map((img, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-7">
                    <TextField
                      label={idx === 0 ? 'رابط الصورة الرئيسية' : `رابط صورة ${idx + 1}`}
                      name={`imageSrc-${idx}`}
                      dir="ltr"
                      value={img.src}
                      onChange={(e) =>
                        setImageUrls((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, src: e.target.value } : item))
                        )
                      }
                      required={idx === 0}
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <TextField
                      label="وصف الصورة"
                      name={`imageAlt-${idx}`}
                      placeholder="زاوية أمامية للسيارة"
                      value={img.alt}
                      onChange={(e) =>
                        setImageUrls((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, alt: e.target.value } : item))
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-1">
                    {imageUrls.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="حذف الصورة"
                        className="h-12 w-full inline-flex items-center justify-center rounded-lg border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setImageUrls((prev) => [...prev, { src: '', alt: '' }])}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7835] hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إضافة صورة أخرى</span>
              </button>
            </fieldset>

            {/* Specs List */}
            <fieldset className="rounded-xl border border-[#E4E4E1] bg-[#FAF9F6] p-4 space-y-3">
              <legend className="px-1 text-xs font-bold text-[#0A0A0A]">
                مواصفات إضافية (اختياري)
              </legend>
              {specs.map((spec, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
                  <div className="sm:col-span-5">
                    <TextField
                      label="اسم المواصفة"
                      name={`specLabel-${idx}`}
                      placeholder="القوة الحصانية"
                      value={spec.labelAr}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, labelAr: e.target.value } : item
                          )
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-6">
                    <TextField
                      label="القيمة"
                      name={`specValue-${idx}`}
                      placeholder="170 حصان"
                      value={spec.valueAr}
                      onChange={(e) =>
                        setSpecs((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, valueAr: e.target.value } : item
                          )
                        )
                      }
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <button
                      type="button"
                      onClick={() => setSpecs((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="حذف المواصفة"
                      className="h-12 w-full inline-flex items-center justify-center rounded-lg border border-[#FCA5A5] text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => setSpecs((prev) => [...prev, { labelAr: '', valueAr: '' }])}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7835] hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>إضافة مواصفة</span>
              </button>
            </fieldset>
          </>
        )}

        <label className="flex items-center gap-2.5 text-sm font-medium text-[#0A0A0A] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={featured}
            onChange={(e) => setFeatured(e.target.checked)}
            className="h-4 w-4 accent-[#0A0A0A] cursor-pointer"
          />
          <span>عرض السيارة ضمن الاختيارات المميزة في الصفحة الرئيسية</span>
        </label>

        <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-[#E4E4E1]">
          <Button type="button" variant="secondary" onClick={onClose} disabled={submitting}>
            <span>إلغاء</span>
          </Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            <Save className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
            <span>
              {submitting
                ? 'جاري الحفظ...'
                : isEdit
                ? 'حفظ التعديلات'
                : 'إضافة السيارة للمعرض'}
            </span>
          </Button>
        </div>
      </form>
    </ModalDialog>
  );
}
