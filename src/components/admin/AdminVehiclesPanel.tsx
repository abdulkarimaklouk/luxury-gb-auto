import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  Layers,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  deleteAdminVehicle,
  fetchAdminVehicles,
  updateAdminVehicle,
} from '../../services/adminService';
import type { VehicleCondition, VehicleRecord } from '../../types/vehicle';
import { BODY_TYPE_LABELS_AR, formatPriceEGP } from '../../utils/formatters';
import { Button } from '../ui/Button';
import { ModalDialog } from '../ui/ModalDialog';
import { EmptyState } from '../ui/StateViews';
import { AVAILABILITY_OPTIONS } from './adminMeta';
import { AdminVehicleFormModal } from './AdminVehicleFormModal';

interface AdminVehiclesPanelProps {
  onDataChanged?: () => void;
  onManageDetails?: (vehicle: VehicleRecord) => void;
  externalUpdatedVehicle?: VehicleRecord | null;
}

export function AdminVehiclesPanel({
  onDataChanged,
  onManageDetails,
  externalUpdatedVehicle,
}: AdminVehiclesPanelProps) {
  const searchId = useId();
  const conditionId = useId();
  const availabilityId = useId();

  const [vehicles, setVehicles] = useState<VehicleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [conditionFilter, setConditionFilter] = useState<VehicleCondition | ''>('');
  const [availabilityFilter, setAvailabilityFilter] = useState<VehicleRecord['availability'] | ''>(
    ''
  );

  const [formOpen, setFormOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<VehicleRecord | null>(null);
  const [deletingVehicle, setDeletingVehicle] = useState<VehicleRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await fetchAdminVehicles();
      setVehicles(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحميل قائمة السيارات.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  useEffect(() => {
    if (!externalUpdatedVehicle) return;
    setVehicles((prev) =>
      prev.map((v) => (v.id === externalUpdatedVehicle.id ? externalUpdatedVehicle : v))
    );
  }, [externalUpdatedVehicle]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vehicles.filter((v) => {
      if (conditionFilter && v.condition !== conditionFilter) return false;
      if (availabilityFilter && v.availability !== availabilityFilter) return false;
      if (!q) return true;
      return [v.id, v.brand, v.brandAr, v.model, v.modelAr, String(v.year), v.trim ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [vehicles, searchQuery, conditionFilter, availabilityFilter]);

  const handleToggleFeatured = async (vehicle: VehicleRecord) => {
    setBusyId(vehicle.id);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminVehicle(vehicle.id, { featured: !vehicle.featured });
      setVehicles((prev) => prev.map((v) => (v.id === vehicle.id ? updated : v)));
      setFeedback(
        updated.featured
          ? `تم تمييز ${vehicle.brand} ${vehicle.model} في الصفحة الرئيسية.`
          : `تم إلغاء تمييز ${vehicle.brand} ${vehicle.model}.`
      );
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة التمييز.');
    } finally {
      setBusyId(null);
    }
  };

  const handleQuickAvailability = async (
    vehicle: VehicleRecord,
    nextAvailability: VehicleRecord['availability']
  ) => {
    setBusyId(vehicle.id);
    setError(null);
    setFeedback(null);
    try {
      const updated = await updateAdminVehicle(vehicle.id, { availability: nextAvailability });
      setVehicles((prev) => prev.map((v) => (v.id === vehicle.id ? updated : v)));
      setFeedback(`تم تحديث حالة توافر ${vehicle.brand} ${vehicle.model} بنجاح.`);
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر تحديث حالة التوافر.');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingVehicle) return;
    setDeleting(true);
    setError(null);
    setFeedback(null);
    try {
      await deleteAdminVehicle(deletingVehicle.id);
      setVehicles((prev) => prev.filter((v) => v.id !== deletingVehicle.id));
      setFeedback(`تم حذف السيارة ${deletingVehicle.brand} ${deletingVehicle.model} بنجاح.`);
      setDeletingVehicle(null);
      onDataChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر حذف السيارة.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <search className="rounded-xl border border-[#E4E4E1] bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0A0A0A] tabular-nums">
              إدارة مخزون السيارات ({filtered.length})
            </h2>
            <p className="text-xs text-[#71717A] mt-0.5">
              إضافة سيارات جديدة، تعديل الأسعار والتوافر، وإدارة الفئات وسجل تغيرات الأسعار.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => void loadVehicles()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>تحديث</span>
            </Button>
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                setEditingVehicle(null);
                setFormOpen(true);
              }}
            >
              <Plus className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
              <span>إضافة سيارة جديدة</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="space-y-1">
            <label htmlFor={searchId} className="block text-xs font-semibold text-[#52525B]">
              بحث في المخزون
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#71717A]"
                aria-hidden="true"
              />
              <input
                id={searchId}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="الماركة، الموديل، السنة، المعرّف..."
                className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-[#FAF9F6] pr-9 pl-3 py-2 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={conditionId} className="block text-xs font-semibold text-[#52525B]">
              الحالة (جديد / مستعمل)
            </label>
            <select
              id={conditionId}
              value={conditionFilter}
              onChange={(e) => setConditionFilter(e.target.value as VehicleCondition | '')}
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">الكل (جديد ومستعمل)</option>
              <option value="new">سيارات جديدة (زيرو)</option>
              <option value="used">سيارات مستعملة</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor={availabilityId} className="block text-xs font-semibold text-[#52525B]">
              التوافر
            </label>
            <select
              id={availabilityId}
              value={availabilityFilter}
              onChange={(e) =>
                setAvailabilityFilter(e.target.value as VehicleRecord['availability'] | '')
              }
              className="w-full min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-3 py-2 text-sm text-[#0A0A0A] cursor-pointer"
            >
              <option value="">جميع حالات التوافر</option>
              {AVAILABILITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </search>

      {error && (
        <div role="alert" className="rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C]">
          {error}
        </div>
      )}

      {feedback && (
        <div role="status" className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5 text-sm text-[#0F5132]">
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 rounded-xl bg-white border border-[#E4E4E1] animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="لا توجد سيارات مطابقة للتصفية"
          description="أضف سيارة جديدة أو عدّل خيارات البحث لعرض مخزون المعرض."
        />
      ) : (
        <div
          tabIndex={0}
          role="region"
          aria-label="جدول مخزون السيارات"
          className="admin-table-wrapper shadow-xs"
        >
          <table className="admin-data-table text-sm">
            <thead>
              <tr className="border-b border-[#E4E4E1] text-xs text-[#71717A]">
                <th className="py-3.5 px-4 font-semibold">السيارة</th>
                <th className="py-3.5 px-4 font-semibold">النوع والفئات</th>
                <th className="py-3.5 px-4 font-semibold">السعر الحالي</th>
                <th className="py-3.5 px-4 font-semibold">التوافر والتمييز</th>
                <th className="py-3.5 px-4 font-semibold">إجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEFED]">
              {filtered.map((vehicle) => (
                <tr key={vehicle.id} className="hover:bg-[#FAF9F6] transition-colors">
                  <td data-label="السيارة" className="py-3.5 px-4 align-middle">
                    <div className="flex items-center gap-3">
                      <img
                        src={vehicle.images[0]?.src}
                        alt={vehicle.images[0]?.alt ?? `${vehicle.brand} ${vehicle.model}`}
                        loading="lazy"
                        className="h-12 w-16 rounded-lg object-cover bg-[#111113] border border-[#E4E4E1] shrink-0"
                      />
                      <div className="min-w-0">
                        <Link
                          to={`/vehicles/${vehicle.id}`}
                          className="font-bold text-[#0A0A0A] hover:text-[#9A7835] transition-colors block truncate"
                        >
                          {vehicle.brand} {vehicle.model} {vehicle.year}
                        </Link>
                        <p className="text-xs text-[#71717A] truncate">
                          {vehicle.brandAr} {vehicle.modelAr}
                          {vehicle.trim ? ` • ${vehicle.trim}` : ''}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td data-label="النوع والفئات" className="py-3.5 px-4 align-middle text-xs">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 font-semibold border ${
                        vehicle.condition === 'new'
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                          : 'bg-[#F7F7F5] text-[#0A0A0A] border-[#D4D4D0]'
                      }`}
                    >
                      {vehicle.condition === 'new' ? 'جديدة' : 'مستعملة'}
                    </span>
                    <p className="text-[#52525B] mt-1">
                      {BODY_TYPE_LABELS_AR[vehicle.bodyType]} • {vehicle.variants?.length ?? 0} فئات
                    </p>
                  </td>

                  <td data-label="السعر الحالي" className="py-3.5 px-4 align-middle">
                    <span className="font-bold text-[#0A0A0A] tabular-nums">
                      {formatPriceEGP(vehicle.priceEGP)}
                    </span>
                    {vehicle.priceHistory && vehicle.priceHistory.length > 0 && (
                      <span className="block text-[11px] text-[#71717A] tabular-nums mt-0.5">
                        {vehicle.priceHistory.length} سجل سعر
                      </span>
                    )}
                  </td>

                  <td data-label="التوافر والتمييز" className="py-3.5 px-4 align-middle">
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label={`تغيير حالة توافر ${vehicle.brand} ${vehicle.model}`}
                        disabled={busyId === vehicle.id}
                        value={vehicle.availability}
                        onChange={(e) =>
                          void handleQuickAvailability(
                            vehicle,
                            e.target.value as VehicleRecord['availability']
                          )
                        }
                        className="min-h-[38px] rounded-lg border border-[#D4D4D0] bg-white px-2.5 py-1 text-xs font-semibold text-[#0A0A0A] cursor-pointer disabled:opacity-50"
                      >
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        disabled={busyId === vehicle.id}
                        aria-pressed={vehicle.featured}
                        aria-label={vehicle.featured ? 'إلغاء التمييز' : 'تمييز السيارة'}
                        onClick={() => void handleToggleFeatured(vehicle)}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                          vehicle.featured
                            ? 'border-[#C5A059] bg-[#FAF6EC] text-[#9A7835]'
                            : 'border-[#E4E4E1] bg-white text-[#A1A1AA] hover:text-[#0A0A0A]'
                        }`}
                      >
                        <Star
                          className={`h-4 w-4 ${vehicle.featured ? 'fill-[#C5A059] text-[#C5A059]' : ''}`}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </td>

                  <td data-label="إجراءات" className="py-3.5 px-4 align-middle">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingVehicle(vehicle);
                          setFormOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#D4D4D0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:border-[#0A0A0A] cursor-pointer"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>تعديل</span>
                      </button>

                      {onManageDetails && (
                        <button
                          type="button"
                          onClick={() => onManageDetails(vehicle)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#C5A059]/60 bg-[#FAF6EC] px-2.5 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:bg-[#C5A059]/25 cursor-pointer"
                        >
                          <Layers className="h-3.5 w-3.5 text-[#9A7835]" aria-hidden="true" />
                          <span>الفئات والأسعار</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setDeletingVehicle(vehicle)}
                        aria-label={`حذف ${vehicle.brand} ${vehicle.model}`}
                        className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-[#FCA5A5] bg-white text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Vehicle Modal */}
      <AdminVehicleFormModal
        open={formOpen}
        vehicle={editingVehicle}
        onClose={() => {
          setFormOpen(false);
          setEditingVehicle(null);
        }}
        onSaved={(saved, isNew) => {
          if (isNew) {
            setVehicles((prev) => [saved, ...prev]);
            setFeedback(`تمت إضافة السيارة ${saved.brand} ${saved.model} ${saved.year} بنجاح.`);
          } else {
            setVehicles((prev) => prev.map((v) => (v.id === saved.id ? saved : v)));
            setFeedback(`تم تحديث بيانات ${saved.brand} ${saved.model} بنجاح.`);
          }
          onDataChanged?.();
        }}
      />

      {/* Delete Confirmation Modal (Modern Web Guidance: safe action autofocused) */}
      <ModalDialog
        open={Boolean(deletingVehicle)}
        onClose={() => setDeletingVehicle(null)}
        tone="light"
        closedBy="closerequest"
        maxWidthClass="max-w-md w-[94dvw]"
        title="تأكيد حذف السيارة"
      >
        {deletingVehicle && (
          <div className="space-y-5">
            <p className="text-sm text-[#3F3F46] leading-relaxed">
              هل أنت متأكد من حذف{' '}
              <strong className="text-[#0A0A0A]">
                {deletingVehicle.brand} {deletingVehicle.model} {deletingVehicle.year}
              </strong>{' '}
              نهائياً من قاعدة البيانات؟ سيتم أيضاً حذف جميع الفئات وسجل الأسعار المرتبط بها.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E4E4E1]">
              <button
                type="button"
                autoFocus
                disabled={deleting}
                onClick={() => setDeletingVehicle(null)}
                className="min-h-[44px] rounded-lg border border-[#D4D4D0] bg-white px-4 py-2 text-sm font-semibold text-[#0A0A0A] hover:bg-[#F7F7F5] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[44px] rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#991B1B] cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'جاري الحذف...' : 'نعم، حذف السيارة'}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
