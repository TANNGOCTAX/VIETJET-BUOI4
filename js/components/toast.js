import { el } from '../utils/dom.js';

let toastContainer = null;

function getContainer() {
  if (!toastContainer) {
    toastContainer = document.getElementById('toast-root');
  }
  return toastContainer;
}

export function showToast(message, type = 'success', durationMs = 3600) {
  const root = getContainer();
  if (!root) return;

  const closeBtn = el('button', {
    type: 'button',
    className: 'toast__close',
    ariaLabel: 'Đóng thông báo',
  }, '×');

  const toastEl = el('div', {
    className: `toast toast--${type}`,
    role: 'status',
  }, [
    el('span', {}, message),
    closeBtn,
  ]);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    if (toastEl.parentNode) {
      toastEl.parentNode.removeChild(toastEl);
    }
  };

  closeBtn.addEventListener('click', dismiss);
  root.appendChild(toastEl);

  if (durationMs > 0) {
    window.setTimeout(dismiss, durationMs);
  }
}
