import { el, clearElement } from '../utils/dom.js';

export function renderNotFoundPage(container, { title, message, backHref = '#/', backLabel = 'Về trang chủ' } = {}) {
  clearElement(container);

  const page = el('section', { className: 'container section' }, [
    el('div', { className: 'state-box' }, [
      el('div', { className: 'state-box__icon', 'aria-hidden': 'true' }, '!'),
      el('h1', { className: 'state-box__title' }, title || 'Không tìm thấy trang hoặc dữ liệu'),
      el('p', { className: 'state-box__desc' },
        message || 'Đường dẫn bạn truy cập không tồn tại hoặc mã chuyến bay/tour không có trong dữ liệu demo hiện tại.'
      ),
      el('div', { className: 'state-box__actions' }, [
        el('a', { href: backHref, className: 'btn btn--primary' }, backLabel),
        el('a', { href: '#/flights', className: 'btn btn--secondary' }, 'Tìm chuyến bay'),
        el('a', { href: '#/tours', className: 'btn btn--secondary' }, 'Khám phá tour'),
      ]),
    ]),
  ]);

  container.appendChild(page);
}
