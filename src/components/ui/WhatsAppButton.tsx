import { MessageCircle } from 'lucide-react';
import { DEALERSHIP_CONFIG } from '../../config/dealership';
import { Button } from './Button';

interface WhatsAppButtonProps {
  href: string;
  label?: string;
  size?: 'md' | 'lg';
  className?: string;
  showConfirmationNote?: boolean;
}

export function WhatsAppButton({
  href,
  label = 'الاستفسار عبر واتساب',
  size = 'lg',
  className = '',
  showConfirmationNote = false,
}: WhatsAppButtonProps) {
  return (
    <div className={className}>
      <Button
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        variant="whatsapp"
        size={size}
        className="w-full"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        <span>{label}</span>
      </Button>
      {showConfirmationNote && DEALERSHIP_CONFIG.whatsapp.requiresConfirmation && (
        <p className="mt-2 text-[11px] text-[#B8B4AA]/80 leading-relaxed">
          واتساب المعرض المضبوط: <span dir="ltr">{DEALERSHIP_CONFIG.whatsapp.displayNumber}</span>{' '}
          (قابل للتأكيد من الإعدادات).
        </p>
      )}
    </div>
  );
}
