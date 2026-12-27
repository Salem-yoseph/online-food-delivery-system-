import { useEffect, useRef, type ReactNode } from 'react';

interface DialogShellProps {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}

/**
 * Accessible native <dialog> wrapper using showModal() with light-dismiss
 * on backdrop click and Esc key handling.
 */
export function DialogShell({ open, onClose, labelledBy, className = '', children }: DialogShellProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pressedOutsideRef = useRef(false);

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

    const handleCancel = (event: Event) => {
      event.preventDefault();
      onClose();
    };

    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event: PointerEvent) => {
      pressedOutsideRef.current = isOutside(event);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(event)) {
        onClose();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);

    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      className={`m-auto w-[calc(100%-2rem)] rounded-3xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl ${className}`}
    >
      {open ? children : null}
    </dialog>
  );
}
