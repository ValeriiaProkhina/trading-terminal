import React, { useEffect } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="tt-modal-backdrop"
      onClick={onCancel}
    >
      <div
        className="tt-modal-panel tt-modal-panel--flush w-full max-w-sm overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
              danger
                ? 'bg-red-100 dark:bg-red-900/30'
                : 'bg-blue-100 dark:bg-blue-900/30'
            }`}>
              <AlertTriangle className={`w-5 h-5 ${
                danger ? 'text-red-600 dark:text-red-400' : 'text-blue-600 dark:text-blue-400'
              }`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="tt-order-dialog-title mb-0">{title}</h3>
              <p className="tt-order-dialog-desc mt-1 mb-0">{message}</p>
            </div>
          </div>
        </div>
        <div className="tt-order-dialog-actions--flush">
          <button type="button" onClick={onCancel} className="tt-order-dialog-cancel">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={danger ? 'tt-order-dialog-confirm--danger' : 'tt-order-dialog-confirm'}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
