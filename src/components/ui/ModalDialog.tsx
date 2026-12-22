import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  maxWidthClass?: string;
  tone?: 'dark' | 'light';
  closedBy?: 'any' | 'closerequest' | 'none';
}

export function ModalDialog({
  open,
  onClose,
  title,
  children,
  maxWidthClass = 'max-w-5xl w-[94dvw]',
  tone = 'dark',
  closedBy = 'any',
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('close', handleClose);
    if (closedBy === 'any' && !('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose, closedBy]);

  const isLight = tone === 'light';

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: closedBy } as Record<string, string>)}
      className={`${maxWidthClass} rounded-xl shadow-2xl overflow-hidden ${
        isLight
          ? 'bg-white border border-[#E4E4E1] text-[#0A0A0A]'
          : 'bg-[#0A0A0A] border border-white/15 text-white'
      }`}
    >
      <div
        className={`flex items-center justify-between gap-4 px-5 py-4 border-b ${
          isLight
            ? 'border-[#E4E4E1] bg-[#F7F7F5]'
            : 'border-white/10 bg-[#121212]'
        }`}
      >
        <h1
          id={titleId}
          className={`text-base sm:text-lg font-bold ${isLight ? 'text-[#0A0A0A]' : 'text-white'}`}
        >
          {title}
        </h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="إغلاق النافذة"
          className={`inline-flex h-10 w-10 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
            isLight
              ? 'border-[#D4D4D0] bg-white text-[#52525B] hover:text-[#0A0A0A] hover:border-[#0A0A0A]'
              : 'border-white/15 text-[#A1A1AA] hover:text-white hover:border-[#C5A059]'
          }`}
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90dvh-5rem)]">{children}</div>
    </dialog>
  );
}
