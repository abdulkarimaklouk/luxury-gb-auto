import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Camera, Loader2, Pause, Play, Rotate3D } from 'lucide-react';
import * as THREE from 'three';
import type { BodyType } from '../../types/vehicle';
import { CAMERA_PRESETS, ShowroomStudioScene, type CameraPresetKey } from './ShowroomStudioScene';

const PAINT_SWATCHES = [
  { id: 'pearl', nameAr: 'أبيض لؤلؤي', hex: '#F0F0EC' },
  { id: 'obsidian', nameAr: 'أسود أوبسيديان', hex: '#121316' },
  { id: 'silver', nameAr: 'فضي معدني', hex: '#C6C9CE' },
  { id: 'graphite', nameAr: 'رمادي تيتانيوم', hex: '#3B3E45' },
  { id: 'champagne', nameAr: 'ذهبي شامبين', hex: '#C5A059' },
  { id: 'crimson', nameAr: 'أحمر رياضي', hex: '#9E171F' },
] as const;

function hasWebGLSupport(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ShowroomHero3DProps {
  bodyType?: BodyType;
  initialColor?: string;
  fallbackImageSrc?: string;
  fallbackImageAlt?: string;
  heightClass?: string;
  compactControls?: boolean;
}

export function ShowroomHero3D({
  bodyType = 'Coupe',
  initialColor = '#F0F0EC',
  fallbackImageSrc = '/images/dealership/c180-2025-real.jpg',
  fallbackImageAlt = 'سيارة فاخرة داخل صالة عرض Luxury GB Auto',
  heightClass = 'h-[480px] sm:h-[560px] lg:h-[640px]',
  compactControls = false,
}: ShowroomHero3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglSupported] = useState(() =>
    typeof window === 'undefined' ? false : hasWebGLSupport()
  );
  const [isVisible, setIsVisible] = useState(true);
  const [modelReady, setModelReady] = useState(false);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetKey>('main');
  const [paintColor, setPaintColor] = useState(initialColor);
  const [autoRotate, setAutoRotate] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  // Pause WebGL render loop automatically when scrolled off-screen (Modern Web Guidance)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleVisibilityState = (e: Event) => {
      const event = e as Event & { skipped?: boolean };
      if (typeof event.skipped === 'boolean') {
        setIsVisible(!event.skipped);
      }
    };

    el.addEventListener('contentvisibilityautostatechange', handleVisibilityState);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: '160px' }
    );
    observer.observe(el);

    return () => {
      el.removeEventListener('contentvisibilityautostatechange', handleVisibilityState);
      observer.disconnect();
    };
  }, []);

  const fallbackView = (
    <div className="relative h-full w-full overflow-hidden bg-[#08080A]">
      <img
        src={fallbackImageSrc}
        alt={fallbackImageAlt}
        fetchPriority="high"
        className="h-full w-full object-cover object-center opacity-90"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/30 to-transparent"
        aria-hidden="true"
      />
    </div>
  );

  return (
    <div
      ref={containerRef}
      className={`canvas-content-visibility relative w-full ${heightClass} rounded-xl overflow-hidden border border-white/15 bg-[#08080A] shadow-2xl`}
    >
      {webglSupported ? (
        <WebGLErrorBoundary fallback={fallbackView}>
          <Canvas
            shadows
            dpr={[1, 2]}
            frameloop={isVisible ? 'always' : 'never'}
            camera={{ position: CAMERA_PRESETS.main.position, fov: 38, near: 0.1, far: 50 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            aria-label="عرض تفاعلي ثلاثي الأبعاد داخل استوديو Luxury GB Auto"
          >
            <ShowroomStudioScene
              bodyType={bodyType}
              paintColor={paintColor}
              cameraPreset={cameraPreset}
              autoRotate={autoRotate && isVisible}
              onModelLoaded={() => setModelReady(true)}
            />
          </Canvas>

          {!modelReady && (
            <div
              role="status"
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-[#08080A]/80 backdrop-blur-xs text-xs text-white/85"
            >
              <Loader2 className="h-6 w-6 animate-spin text-[#C5A059]" aria-hidden="true" />
              <span>جاري تجهيز المجسم ثلاثي الأبعاد...</span>
            </div>
          )}
        </WebGLErrorBoundary>
      ) : (
        fallbackView
      )}

      {/* Top Interactive Badge & Subtle Attribution */}
      <div className="pointer-events-none absolute top-4 right-4 left-4 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-lg bg-black/75 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white">
          <Rotate3D className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
          <span>استوديو Luxury GB التفاعلي (اسحب للدوران 360°)</span>
        </span>
        <span
          dir="ltr"
          className="hidden sm:inline-block rounded-md bg-black/55 px-2.5 py-1 text-[10px] text-white/45 backdrop-blur-xs"
        >
          3D Showcase • CC BY 4.0 (vicent091036)
        </span>
      </div>

      {/* Bottom Monochrome Glass HUD */}
      <div className="absolute bottom-4 right-4 left-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/80 backdrop-blur-md border border-white/15 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="زوايا الكاميرا">
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] ml-1.5">
            <Camera className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
            <span>الزاوية:</span>
          </span>
          {(Object.keys(CAMERA_PRESETS) as CameraPresetKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setCameraPreset(key)}
              aria-pressed={cameraPreset === key}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                cameraPreset === key
                  ? 'bg-white text-[#0A0A0A] font-semibold'
                  : 'bg-white/5 text-white/80 hover:bg-white/15 hover:text-white'
              }`}
            >
              {CAMERA_PRESETS[key].labelAr}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {!compactControls && (
            <div className="flex items-center gap-1.5" role="group" aria-label="لون الطلاء">
              {PAINT_SWATCHES.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setPaintColor(swatch.hex)}
                  aria-label={`تغيير اللون إلى ${swatch.nameAr}`}
                  aria-pressed={paintColor === swatch.hex}
                  title={swatch.nameAr}
                  className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                    paintColor === swatch.hex
                      ? 'border-[#C5A059] ring-1 ring-white/60 scale-110'
                      : 'border-white/30 hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/20 bg-white/5 text-xs text-white hover:border-[#C5A059] cursor-pointer whitespace-nowrap shrink-0"
          >
            {autoRotate ? (
              <>
                <Pause className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                <span>إيقاف الدوران</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-[#C5A059]" aria-hidden="true" />
                <span>تشغيل الدوران</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
