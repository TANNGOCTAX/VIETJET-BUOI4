import { el, clearElement } from '../utils/dom.js';

/**
 * Accessible modal dialog with Escape key handling and focus restoration.
 */
export function openConfirmModal({
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  danger = false,
  showCancel = true,
}) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    if (!root) {
      resolve(false);
      return;
    }

    const previousFocus = document.activeElement;
    clearElement(root);

    const close = (result) => {
      document.removeEventListener('keydown', onKeyDown);
      clearElement(root);
      if (previousFocus && typeof previousFocus.focus === 'function') {
        previousFocus.focus();
      }
      resolve(result);
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(false);
      }
    };

    const confirmBtn = el('button', {
      type: 'button',
      className: danger ? 'btn btn--primary' : 'btn btn--primary',
    }, confirmLabel);

    confirmBtn.addEventListener('click', () => close(true));

    const actions = [];
    if (showCancel) {
      const cancelBtn = el('button', {
        type: 'button',
        className: 'btn btn--secondary',
      }, cancelLabel);
      cancelBtn.addEventListener('click', () => close(false));
      actions.push(cancelBtn);
    }
    actions.push(confirmBtn);

    const dialog = el('div', {
      className: 'modal-dialog',
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'modal-dialog-title',
    }, [
      el('h2', { id: 'modal-dialog-title', className: 'modal-dialog__title' }, title),
      el('div', { className: 'modal-dialog__body' }, message),
      el('div', { className: 'modal-dialog__actions' }, actions),
    ]);

    const backdrop = el('div', { className: 'modal-backdrop' }, [dialog]);
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) close(false);
    });

    document.addEventListener('keydown', onKeyDown);
    root.appendChild(backdrop);
    confirmBtn.focus();
  });
}
