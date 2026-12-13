/**
 * Main application bootstrap: initializes SQLite WASM / IndexedDB persistence,
 * mounts Header/Footer, subscribes cart badge updates, and starts the HashRouter.
 */

import { initDatabase } from './db/sqlite.js';
import { HashRouter } from './router.js';
import { store } from './state/store.js';
import { cartService } from './services/cartService.js';
import { renderHeader } from './components/header.js';
import { renderFooter } from './components/footer.js';
import { renderHomePage } from './pages/home.js';
import { renderFlightsPage } from './pages/flights.js';
import { renderFlightDetailPage } from './pages/flightDetail.js';
import { renderToursPage } from './pages/tours.js';
import { renderTourDetailPage } from './pages/tourDetail.js';
import { renderCartPage } from './pages/cart.js';
import { renderNotFoundPage } from './pages/notFound.js';
import { el, clearElement } from './utils/dom.js';

const headerRoot = document.getElementById('header-root');
const mainRoot = document.getElementById('main-content');
const footerRoot = document.getElementById('footer-root');

let activePath = '/';

function syncHeader() {
  const { totalCount } = cartService.getSnapshot();
  renderHeader(headerRoot, {
    currentPath: activePath,
    cartCount: totalCount,
  });
}

function renderInitError(message) {
  clearElement(mainRoot);
  const retryBtn = el('button', { type: 'button', className: 'btn btn--primary' }, 'Thử tải lại');
  retryBtn.addEventListener('click', () => window.location.reload());

  mainRoot.appendChild(
    el('section', { className: 'container section' }, [
      el('div', { className: 'state-box' }, [
        el('div', { className: 'state-box__icon', 'aria-hidden': 'true' }, '!'),
        el('h1', { className: 'state-box__title' }, 'Không thể khởi tạo dữ liệu ứng dụng'),
        el('p', { className: 'state-box__desc' }, message || 'Đã xảy ra lỗi khi đọc cơ sở dữ liệu cục bộ.'),
        el('div', { className: 'state-box__actions' }, [retryBtn]),
      ]),
    ])
  );
}

async function bootstrap() {
  syncHeader();
  renderFooter(footerRoot);

  cartService.subscribe(() => {
    syncHeader();
  });

  try {
    const dbStatus = await initDatabase();
    store.setDbMode(dbStatus.mode);
    renderFooter(footerRoot, { dbMode: dbStatus.mode });

    const routes = [
      {
        pattern: '/',
        handler: (ctx) => renderHomePage(mainRoot, { ...ctx, router }),
      },
      {
        pattern: '/flights',
        handler: (ctx) => renderFlightsPage(mainRoot, { ...ctx, router }),
      },
      {
        pattern: '/flight/:id',
        handler: (ctx) => renderFlightDetailPage(mainRoot, { ...ctx, router }),
      },
      {
        pattern: '/tours',
        handler: (ctx) => renderToursPage(mainRoot, { ...ctx, router }),
      },
      {
        pattern: '/tour/:id',
        handler: (ctx) => renderTourDetailPage(mainRoot, { ...ctx, router }),
      },
      {
        pattern: '/cart',
        handler: (ctx) => renderCartPage(mainRoot, { ...ctx, router }),
      },
    ];

    const router = new HashRouter(routes, (ctx) => {
      renderNotFoundPage(mainRoot, {
        title: '404 — Không tìm thấy trang',
        message: `Đường dẫn "#${ctx.path}" không tồn tại.`,
      });
    });

    router.onNavigate(({ path }) => {
      activePath = path;
      syncHeader();
    });

    router.start();
  } catch (err) {
    console.error('[App] Fatal initialization error:', err);
    renderInitError(err.message);
  }
}

bootstrap();
