import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Images, Rotate3D } from 'lucide-react';
import type { VehicleRecord } from '../../types/vehicle';
import { ShowroomHero3D } from '../three/ShowroomHero3D';
import { ModalDialog } from '../ui/ModalDialog';

interface VehicleGalleryProps {
  vehicle: VehicleRecord;
}

export function VehicleGallery({ vehicle }: VehicleGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'photos' | '3d'>('photos');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const images = vehicle.images;
  const activeImage = images[activeIndex] ?? images[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    setActiveIndex(0);
    setViewMode('photos');
  }, [vehicle.id]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handleNext();
      if (e.key === 'ArrowRight') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="space-y-4">
      {/* Mode Switcher: Photo Gallery vs 3D Studio */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="طريقة عرض السيارة"
          className="inline-flex rounded-lg border border-[#E4E4E1] bg-white p-1 gap-1 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'photos'}
            onClick={() => setViewMode('photos')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'photos'
                ? 'bg-[#0A0A0A] text-white'
                : 'text-[#52525B] hover:text-[#0A0A0A]'
            }`}
          >
            <Images className="h-4 w-4" aria-hidden="true" />
            <span>معرض الصور ({images.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === '3d'}
            onClick={() => setViewMode('3d')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === '3d'
                ? 'bg-[#0A0A0A] text-white'
                : 'text-[#52525B] hover:text-[#0A0A0A]'
            }`}
          >
            <Rotate3D className="h-4 w-4 text-[#C5A059]" aria-hidden="true" />
            <span>معاينة ثلاثية الأبعاد (3D)</span>
          </button>
        </div>
      </div>

      {viewMode === 'photos' && activeImage ? (
        <div className="space-y-3">
          <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden border border-[#E4E4E1] bg-[#0A0A0A] shadow-sm">
            <img
              src={activeImage.src}
              alt={activeImage.alt}
              fetchPriority="high"
              className="h-full w-full object-cover transition-opacity duration-300"
            />
            <div
              className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent pointer-events-none"
              aria-hidden="true"
            />

            {activeImage.isDemoAsset && (
              <span className="absolute top-4 right-4 rounded-md bg-black/75 border border-white/15 px-3 py-1 text-[11px] text-white/90 backdrop-blur-sm">
                صورة عرض توضيحية
              </span>
            )}

            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="عرض الصورة بملء الشاشة"
              className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-lg bg-black/75 border border-white/20 px-3 py-2 text-xs text-white hover:border-[#C5A059] backdrop-blur-sm transition-colors cursor-pointer"
            >
              <Expand className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">ملء الشاشة</span>
            </button>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="الصورة السابقة"
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white hover:border-[#C5A059] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="الصورة التالية"
                  className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-black/70 border border-white/20 flex items-center justify-center text-white hover:border-[#C5A059] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}

            <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
              <span className="truncate">{activeImage.alt}</span>
              <span className="shrink-0 rounded-md bg-black/70 px-2.5 py-1 border border-white/15 tabular-nums">
                {activeIndex + 1} / {images.length}
              </span>
            </div>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
              {images.map((img, idx) => (
                <button
                  key={`${img.src}-${idx}`}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`عرض الصورة رقم ${idx + 1}`}
                  aria-current={activeIndex === idx ? 'true' : undefined}
                  className={`aspect-[16/10] rounded-lg overflow-hidden border-2 transition-all cursor-pointer bg-[#0A0A0A] ${
                    activeIndex === idx
                      ? 'border-[#0A0A0A] ring-2 ring-[#C5A059]'
                      : 'border-[#E4E4E1] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.src}
                    alt=""
                    loading="lazy"
                    fetchPriority={activeIndex === idx ? undefined : 'low'}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          <ShowroomHero3D
            bodyType={vehicle.bodyType}
            initialColor={vehicle.exteriorColorHex ?? '#F0F0EC'}
            fallbackImageSrc={vehicle.images[0]?.src}
            fallbackImageAlt={vehicle.images[0]?.alt}
            heightClass="h-[380px] sm:h-[460px]"
          />
          <p className="text-xs text-[#52525B]">
            معاينة ثلاثية الأبعاد تفاعلية داخل استوديو Luxury GB — مجسم توضيحي يعرض نمط الهيكل (
            {vehicle.bodyType}) واللون الخارجي للسيارة.
          </p>
        </div>
      )}

      {/* Fullscreen Lightbox via Native <dialog> */}
      <ModalDialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year} — صورة ${activeIndex + 1} من ${images.length}`}
        maxWidthClass="max-w-6xl w-[95dvw]"
      >
        {activeImage && (
          <div className="space-y-4">
            <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-black">
              <img
                src={activeImage.src}
                alt={activeImage.alt}
                className="h-full w-full object-contain"
              />
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="الصورة السابقة"
                    className="absolute right-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white hover:border-[#C5A059] cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="الصورة التالية"
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-black/75 border border-white/20 flex items-center justify-center text-white hover:border-[#C5A059] cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            <p className="text-sm text-[#A1A1AA] text-center">{activeImage.alt}</p>
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
