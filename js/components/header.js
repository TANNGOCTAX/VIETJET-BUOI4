import { el, clearElement } from '../utils/dom.js';

const NAV_ITEMS = [
  { href: '#/', label: 'Trang chủ', match: (p) => p === '/' },
  { href: '#/flights', label: 'Chuyến bay', match: (p) => p.startsWith('/flight') },
  { href: '#/tours', label: 'Tour du lịch', match: (p) => p.startsWith('/tour') },
];

export function renderHeader(container, { currentPath = '/', cartCount = 0 } = {}) {
  clearElement(container);

  let mobileDrawerEl = null;
  let lastTrigger = null;

  const closeMobileMenu = () => {
    if (!mobileDrawerEl) return;
    document.removeEventListener('keydown', onKeyDown);
    mobileDrawerEl.remove();
    mobileDrawerEl = null;
    if (lastTrigger) {
      lastTrigger.setAttribute('aria-expanded', 'false');
      lastTrigger.focus();
    }
  };

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      closeMobileMenu();
    }
  };

  const openMobileMenu = (triggerBtn) => {
    lastTrigger = triggerBtn;
    triggerBtn.setAttribute('aria-expanded', 'true');

    const closeBtn = el('button', {
      type: 'button',
      className: 'icon-btn',
      ariaLabel: 'Đóng menu điều hướng',
    }, '✕');
    closeBtn.addEventListener('click', closeMobileMenu);

    const links = NAV_ITEMS.map((item) => {
      const a = el('a', {
        href: item.href,
        className: `site-nav__link ${item.match(currentPath) ? 'site-nav__link--active' : ''}`,
      }, item.label);
      a.addEventListener('click', closeMobileMenu);
      return a;
    });

    const cartLink = el('a', {
      href: '#/cart',
      className: `site-nav__link ${currentPath === '/cart' ? 'site-nav__link--active' : ''}`,
    }, `Giỏ hàng (${cartCount})`);
    cartLink.addEventListener('click', closeMobileMenu);
    links.push(cartLink);

    const drawer = el('nav', {
      className: 'mobile-nav-drawer',
      ariaLabel: 'Menu di động',
    }, [
      el('div', { className: 'mobile-nav-drawer__head' }, [
        el('strong', {}, 'Menu Vietjet'),
        closeBtn,
      ]),
      el('div', { className: 'mobile-nav-drawer__links' }, links),
    ]);

    mobileDrawerEl = el('div', { className: 'mobile-nav-backdrop' }, [drawer]);
    mobileDrawerEl.addEventListener('click', (event) => {
      if (event.target === mobileDrawerEl) closeMobileMenu();
    });

    document.addEventListener('keydown', onKeyDown);
    document.body.appendChild(mobileDrawerEl);
    closeBtn.focus();
  };

  const navLinks = NAV_ITEMS.map((item) =>
    el('a', {
      href: item.href,
      className: `site-nav__link ${item.match(currentPath) ? 'site-nav__link--active' : ''}`,
      'aria-current': item.match(currentPath) ? 'page' : null,
    }, item.label)
  );

  const menuBtn = el('button', {
    type: 'button',
    className: 'mobile-menu-btn',
    ariaLabel: 'Mở menu điều hướng',
    'aria-expanded': 'false',
  }, '☰');
  menuBtn.addEventListener('click', () => openMobileMenu(menuBtn));

  const cartBadge = el('span', {
    className: `cart-badge ${cartCount === 0 ? 'cart-badge--empty' : ''}`,
    'aria-label': `${cartCount} mục trong giỏ hàng`,
  }, String(cartCount));

  const header = el('header', { className: 'site-header' }, [
    el('div', { className: 'container site-header__inner' }, [
      el('a', { href: '#/', className: 'brand-link', ariaLabel: 'Vietjet Trang chủ' }, [
        el('img', {
          src: './assets/logos/vietjet-brand.svg',
          alt: 'Vietjet Demo',
          className: 'brand-link__logo',
        }),
        el('span', { className: 'brand-demo-pill' }, 'Demo'),
      ]),
      el('nav', { className: 'site-nav', ariaLabel: 'Điều hướng chính' }, navLinks),
      el('div', { className: 'site-header__actions' }, [
        el('a', {
          href: '#/cart',
          className: `cart-trigger ${currentPath === '/cart' ? 'cart-trigger--active' : ''}`,
          ariaLabel: `Đi tới giỏ hàng, hiện có ${cartCount} mục`,
        }, [
          el('span', { 'aria-hidden': 'true' }, '🛒'),
          el('span', { className: 'cart-trigger__label' }, 'Giỏ hàng'),
          cartBadge,
        ]),
        menuBtn,
      ]),
    ]),
  ]);

  container.appendChild(header);
}
