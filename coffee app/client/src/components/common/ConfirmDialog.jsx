import { AlertTriangle } from 'lucide-react';
import { Button } from './Button';

export const ConfirmDialog = ({
  open,
  title = 'Are you sure?',
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-espresso/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-cream-light rounded-3xl shadow-elevated border border-beige max-w-sm w-full p-6 animate-fade-up">
        <div className="w-11 h-11 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mb-4">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <h3 className="font-serif text-xl font-bold text-espresso mb-2">{title}</h3>
        {description && <p className="text-sm text-muted leading-relaxed mb-6">{description}</p>}
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button variant="danger" className="flex-1" onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
};
