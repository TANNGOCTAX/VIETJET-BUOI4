import { el, clearElement } from '../utils/dom.js';
import { openConfirmModal } from './confirmModal.js';

export function renderFooter(container, { dbMode = 'uninitialized' } = {}) {
  clearElement(container);

  const dbStatusLabel =
    dbMode === 'supabase'
      ? 'Kết nối dữ liệu: Supabase PostgreSQL (Trực tuyến)'
      : dbMode === 'sqlite-wasm'
      ? 'Kết nối dữ liệu: SQLite cục bộ (Dự phòng)'
      : dbMode === 'fallback'
      ? 'Kết nối dữ liệu: Dữ liệu cục bộ trên trình duyệt'
      : 'Đang kết nối dữ liệu...';

  const openPolicyInfo = (title, description) => {
    openConfirmModal({
      title,
      message: description,
      confirmLabel: 'Đã hiểu',
      showCancel: false,
    });
  };

  const termsBtn = el('button', {
    type: 'button',
    className: 'site-footer__link',
  }, 'Điều khoản sử dụng (Demo)');
  termsBtn.addEventListener('click', () => {
    openPolicyInfo(
      'Điều khoản sử dụng — Bản demo',
      'Website Vietjet này là bản prototype trải nghiệm chạy hoàn toàn phía trình duyệt. Toàn bộ lịch bay, giá vé, hãng bay và tour đều là dữ liệu minh họa, không phải cam kết mở bán hoặc đặt chỗ thật.'
    );
  });

  const privacyBtn = el('button', {
    type: 'button',
    className: 'site-footer__link',
  }, 'Chính sách dữ liệu cục bộ');
  privacyBtn.addEventListener('click', () => {
    openPolicyInfo(
      'Chính sách dữ liệu cục bộ',
      'Trong phiên bản frontend-only, giỏ hàng và thông tin đăng ký demo chỉ được lưu cục bộ trên trình duyệt của bạn (SQLite WASM / IndexedDB / localStorage) và không tự động gửi về máy chủ. Phiên bản này không thu thập thông tin thẻ thanh toán.'
    );
  });

  const footer = el('footer', { className: 'site-footer' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'site-footer__grid' }, [
        el('div', {}, [
          el('a', { href: '#/', className: 'brand-link' }, [
            el('img', {
              src: './assets/logos/vietjet-brand.svg',
              alt: 'Vietjet Demo',
              className: 'brand-link__logo',
            }),
            el('span', { className: 'brand-demo-pill' }, 'Bản Demo'),
          ]),
          el('p', { style: { marginTop: '10px', fontSize: '0.875rem' } },
            'Nền tảng trải nghiệm tìm kiếm chuyến bay và khám phá tour du lịch được xây dựng bằng HTML, CSS, JavaScript thuần và SQLite trên trình duyệt.'
          ),
          el('div', { className: 'site-footer__demo-box' },
            'Lưu ý thương hiệu & dữ liệu: Đây là bản demo / nền tảng trải nghiệm, không phải trang chính thức của hãng hàng không. Mọi giá vé và lịch bay chỉ mang tính minh họa.'
          ),
        ]),
        el('div', {}, [
          el('h3', { className: 'site-footer__title' }, 'Điều hướng'),
          el('ul', { className: 'site-footer__list' }, [
            el('li', {}, el('a', { href: '#/', className: 'site-footer__link' }, 'Trang chủ')),
            el('li', {}, el('a', { href: '#/flights', className: 'site-footer__link' }, 'Chuyến bay')),
            el('li', {}, el('a', { href: '#/tours', className: 'site-footer__link' }, 'Tour du lịch')),
            el('li', {}, el('a', { href: '#/cart', className: 'site-footer__link' }, 'Giỏ hàng & Đăng ký')),
          ]),
        ]),
        el('div', {}, [
          el('h3', { className: 'site-footer__title' }, 'Chính sách & Giới hạn'),
          el('ul', { className: 'site-footer__list' }, [
            el('li', {}, termsBtn),
            el('li', {}, privacyBtn),
          ]),
        ]),
        el('div', {}, [
          el('h3', { className: 'site-footer__title' }, 'Thông tin liên hệ (Placeholder)'),
          el('ul', { className: 'site-footer__list' }, [
            el('li', {}, 'Địa chỉ: [Đang cập nhật cho môi trường triển khai thật]'),
            el('li', {}, 'Tổng đài: [Đang cập nhật]'),
            el('li', {}, 'Email cấu hình dự kiến: nvhai061993@gmail.com (cần backend/OAuth để gửi tự động)'),
          ]),
        ]),
      ]),
      el('div', { className: 'site-footer__bottom' }, [
        el('span', {}, '© Vietjet Prototype — Bản demo / nền tảng trải nghiệm.'),
        el('span', { className: dbMode === 'supabase' ? 'badge badge--success' : 'badge badge--neutral' }, dbStatusLabel),
      ]),
    ]),
  ]);

  container.appendChild(footer);
}
