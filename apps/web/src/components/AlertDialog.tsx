import { useEffect, useId, useRef } from 'react';

interface AlertDialogProps {
  open: boolean;
  title?: string;
  message: string;
  onClose: () => void;
}

function pointerOutsideDialog(dialog: HTMLDialogElement, clientX: number, clientY: number) {
  const rect = dialog.getBoundingClientRect();
  return clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom;
}

export function AlertDialog({
  open,
  title = 'Something went wrong',
  message,
  onClose,
}: AlertDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.returnValue = '';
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
      onCloseRef.current?.();
    };

    dialog.addEventListener('close', handleClose);

    // Safari / older browsers: closedby is Limited availability — light-dismiss fallback.
    let detachFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = pointerOutsideDialog(dialog, e.clientX, e.clientY);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && pointerOutsideDialog(dialog, e.clientX, e.clientY)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      detachFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      detachFallback?.();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      // Progressive enhancement; ignored where unsupported (light-dismiss fallback above).
      {...{ closedby: 'any' }}
    >
      <form method="dialog" className="app-dialog-form">
        <h1 id={titleId} className="app-dialog-title">
          {title}
        </h1>
        <p className="app-dialog-message">{message}</p>
        <div className="app-dialog-actions">
          <button type="submit" value="ok" className="btn btn-primary" autoFocus>
            OK
          </button>
        </div>
      </form>
    </dialog>
  );
}
