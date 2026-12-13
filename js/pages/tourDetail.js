import { el, clearElement, createSafeImage } from '../utils/dom.js';
import { searchService } from '../services/searchService.js';
import { cartService } from '../services/cartService.js';
import { showToast } from '../components/toast.js';
import { renderNotFoundPage } from './notFound.js';
import { formatVnd, formatDuration } from '../utils/format.js';
import { formatDateVi } from '../utils/dates.js';

export function renderTourDetailPage(container, { params }) {
  clearElement(container);

  const tour = searchService.getTourDetail(params.id);
  if (!tour) {
    renderNotFoundPage(container, {
      title: 'Không tìm thấy tour du lịch',
      message: `Mã tour "${params.id || ''}" không tồn tại trong dữ liệu demo hiện tại.`,
      backHref: '#/tours',
      backLabel: 'Quay lại danh sách tour',
    });
    return;
  }

  let guestQty = 1;
  const feedbackSlot = el('div', { style: { marginBottom: '20px' } });

  const subtotalValueEl = el('strong', { style: { fontSize: '1.25rem', color: 'var(--color-primary)' } },
    formatVnd(tour.price_vnd * guestQty)
  );
  const qtyValueEl = el('span', { className: 'qty-control__value', ariaLive: 'polite' }, String(guestQty));

  const minusBtn = el('button', {
    type: 'button',
    className: 'qty-control__btn',
    ariaLabel: 'Giảm số lượng khách',
  }, '−');
  const plusBtn = el('button', {
    type: 'button',
    className: 'qty-control__btn',
    ariaLabel: 'Tăng số lượng khách',
  }, '+');

  const syncQty = () => {
    qtyValueEl.textContent = String(guestQty);
    subtotalValueEl.textContent = formatVnd(tour.price_vnd * guestQty);
    minusBtn.disabled = guestQty <= 1;
    plusBtn.disabled = guestQty >= 10;
  };
  syncQty();

  minusBtn.addEventListener('click', () => {
    if (guestQty > 1) {
      guestQty -= 1;
      syncQty();
    }
  });
  plusBtn.addEventListener('click', () => {
    if (guestQty < 10) {
      guestQty += 1;
      syncQty();
    }
  });

  const addTourBtn = el('button', {
    type: 'button',
    className: 'btn btn--primary btn--full',
  }, 'Chọn tour này');

  addTourBtn.addEventListener('click', () => {
    if (addTourBtn.disabled) return;
    addTourBtn.disabled = true;

    try {
      const action = cartService.addTour(tour, guestQty);
      const msg = action === 'updated'
        ? `Tour "${tour.title}" đã có trong giỏ — đã cộng thêm ${guestQty} khách.`
        : `Đã thêm tour "${tour.title}" (${guestQty} khách) vào giỏ hàng.`;
      showToast(msg, 'success');

      clearElement(feedbackSlot);
      feedbackSlot.appendChild(
        el('div', { className: 'notice-banner notice-banner--success', role: 'status' }, [
          el('div', { style: { flex: '1' } }, [
            el('strong', {}, msg),
            el('div', { style: { marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' } }, [
              el('a', { href: '#/cart', className: 'btn btn--primary btn--sm' }, 'Đi đến giỏ hàng'),
              el('a', { href: '#/tours', className: 'btn btn--secondary btn--sm' }, 'Tiếp tục xem tour'),
            ]),
          ]),
        ])
      );
    } finally {
      window.setTimeout(() => {
        addTourBtn.disabled = false;
      }, 450);
    }
  });

  // Conditional Flight Info section (ONLY rendered when tour includes a flight)
  const flightInfoSection = tour.airline_id
    ? el('section', { className: 'detail-section' }, [
        el('h2', { className: 'detail-section__title' }, 'Thông tin chuyến bay đi kèm (Minh họa)'),
        el('div', {
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '14px',
          },
        }, [
          el('div', {}, [
            el('div', { className: 'field__hint' }, 'Hãng hàng không'),
            el('strong', {}, `${tour.airline_name || 'Đang cập nhật'}${tour.airline_code ? ` (${tour.airline_code})` : ''}`),
          ]),
          el('div', {}, [
            el('div', { className: 'field__hint' }, 'Giờ khởi hành dự kiến'),
            el('strong', {}, tour.flight_departure_time || 'Linh hoạt'),
          ]),
          el('div', {}, [
            el('div', { className: 'field__hint' }, 'Thời lượng bay'),
            el('strong', {}, tour.flight_duration_minutes ? formatDuration(tour.flight_duration_minutes) : 'Đang cập nhật'),
          ]),
          el('div', {}, [
            el('div', { className: 'field__hint' }, 'Loại máy bay minh họa'),
            el('strong', {}, tour.aircraft_model || 'Airbus / Boeing'),
          ]),
        ]),
      ])
    : null;

  // Itinerary Accordion
  const panelRefs = [];
  const itineraryItems = (tour.itinerary || []).map((day, idx) => {
    const isOpen = idx === 0;
    const panelId = `itinerary-panel-${day.day_number}`;
    const indicator = el('span', { 'aria-hidden': 'true' }, isOpen ? '−' : '+');

    const panel = el('div', {
      id: panelId,
      className: 'accordion-panel',
      hidden: !isOpen,
    }, [
      el('p', {}, day.description),
      day.meals
        ? el('div', { style: { marginTop: '4px' } }, [
            el('span', { className: 'badge badge--neutral' }, `Bữa ăn: ${day.meals}`),
          ])
        : null,
    ]);

    const trigger = el('button', {
      type: 'button',
      className: 'accordion-trigger',
      'aria-expanded': String(isOpen),
      'aria-controls': panelId,
    }, [
      el('span', {}, `Ngày ${day.day_number}: ${day.title}`),
      indicator,
    ]);

    trigger.addEventListener('click', () => {
      const nextOpen = panel.hidden;
      panel.hidden = !nextOpen;
      trigger.setAttribute('aria-expanded', String(nextOpen));
      indicator.textContent = nextOpen ? '−' : '+';
    });

    panelRefs.push({ trigger, panel, indicator });

    return el('div', { className: 'accordion-item' }, [trigger, panel]);
  });

  let allExpanded = false;
  const toggleAllBtn = el('button', {
    type: 'button',
    className: 'btn btn--secondary btn--sm',
  }, 'Mở tất cả ngày');

  toggleAllBtn.addEventListener('click', () => {
    allExpanded = !allExpanded;
    for (const ref of panelRefs) {
      ref.panel.hidden = !allExpanded;
      ref.trigger.setAttribute('aria-expanded', String(allExpanded));
      ref.indicator.textContent = allExpanded ? '−' : '+';
    }
    toggleAllBtn.textContent = allExpanded ? 'Thu gọn tất cả' : 'Mở tất cả ngày';
  });

  const includedServices = Array.isArray(tour.services_list) && tour.services_list.length > 0
    ? tour.services_list
    : ['Lưu trú khách sạn theo chương trình minh họa', 'Hướng dẫn viên suốt tuyến', 'Tham quan theo lịch trình'];

  const excludedItems = [
    'Chi phí cá nhân ngoài chương trình và đồ uống gọi thêm',
    'Phụ thu phòng đơn (nếu đi một mình)',
    'Tiền tip cho hướng dẫn viên và tài xế (tùy chọn)',
    'Thuế VAT hoặc chi phí phát sinh do thay đổi lịch cá nhân',
  ];

  const mainColumn = el('div', {}, [
    el('div', { className: 'tour-hero-img-wrap' }, [
      createSafeImage({
        src: tour.thumbnail_url,
        alt: `Ảnh bìa tour ${tour.title}`,
        className: 'tour-hero-img',
        lazy: false,
        fallbackSrc: './assets/images/fallback-tour.svg',
      }),
    ]),

    el('section', { className: 'detail-section' }, [
      el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' } }, [
        el('span', { className: 'badge badge--demo' }, 'Tour minh họa (Demo)'),
        el('span', { className: 'badge badge--primary' }, `${tour.duration_days} ngày ${tour.duration_nights} đêm`),
        el('span', { className: 'badge badge--neutral' }, tour.operator_name || 'Đơn vị du lịch demo'),
      ]),
      el('h1', { style: { fontSize: '1.5rem', fontWeight: '800', lineHeight: '1.3' } }, tour.title),
      el('p', { style: { marginTop: '12px', color: 'var(--color-text)' } }, tour.description),
    ]),

    flightInfoSection,

    el('section', { className: 'detail-section' }, [
      el('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '16px',
          flexWrap: 'wrap',
        },
      }, [
        el('h2', { className: 'detail-section__title', style: { marginBottom: '0' } },
          `Lịch trình chi tiết (${itineraryItems.length} ngày)`
        ),
        itineraryItems.length > 1 ? toggleAllBtn : null,
      ]),
      el('div', { className: 'accordion' }, itineraryItems),
    ]),

    el('section', { className: 'detail-section' }, [
      el('h2', { className: 'detail-section__title' }, 'Dịch vụ bao gồm & Không bao gồm'),
      el('div', { className: 'include-grid' }, [
        el('div', {}, [
          el('h3', { style: { fontSize: '0.95rem', fontWeight: '700', color: 'var(--color-success)', marginBottom: '10px' } }, 'Giá tour bao gồm'),
          el('ul', { className: 'bullet-list' }, includedServices.map((s) => el('li', {}, s))),
        ]),
        el('div', {}, [
          el('h3', { style: { fontSize: '0.95rem', fontWeight: '700', color: 'var(--color-danger)', marginBottom: '10px' } }, 'Không bao gồm'),
          el('ul', { className: 'bullet-list' }, excludedItems.map((s) => el('li', {}, s))),
        ]),
      ]),
    ]),

    el('section', { className: 'detail-section' }, [
      el('h2', { className: 'detail-section__title' }, 'Lưu ý & Điều kiện (Bản demo)'),
      el('ul', { className: 'bullet-list' }, [
        el('li', {}, 'Toàn bộ lịch trình, ngày khởi hành và giá tour là dữ liệu minh họa phục vụ trải nghiệm giao diện.'),
        el('li', {}, 'Khi bấm "Chọn tour này", lựa chọn được lưu vào giỏ hàng cục bộ trên trình duyệt, chưa phát sinh thanh toán.'),
        el('li', {}, 'Nếu tour đã có trong giỏ hàng, thao tác chọn tiếp sẽ cộng dồn số lượng khách một cách nhất quán.'),
      ]),
    ]),
  ]);

  const bookingSidebar = el('aside', { className: 'tour-booking-box', ariaLabel: 'Tóm tắt đặt tour' }, [
    el('div', {}, [
      el('div', { className: 'price-label' }, 'Giá minh họa / khách'),
      el('div', { className: 'price-value' }, formatVnd(tour.price_vnd)),
    ]),
    el('div', { className: 'fare-card__list' }, [
      el('div', { className: 'fare-card__row' }, [
        el('span', { style: { color: 'var(--color-text-muted)' } }, 'Khởi hành từ'),
        el('strong', {}, tour.origin || 'Linh hoạt'),
      ]),
      el('div', { className: 'fare-card__row' }, [
        el('span', { style: { color: 'var(--color-text-muted)' } }, 'Điểm đến'),
        el('strong', {}, tour.destination),
      ]),
      el('div', { className: 'fare-card__row' }, [
        el('span', { style: { color: 'var(--color-text-muted)' } }, 'Ngày khởi hành'),
        el('strong', {}, formatDateVi(tour.departure_date)),
      ]),
      el('div', { className: 'fare-card__row' }, [
        el('span', { style: { color: 'var(--color-text-muted)' } }, 'Thời lượng'),
        el('strong', {}, `${tour.duration_days} ngày ${tour.duration_nights} đêm`),
      ]),
      el('div', { className: 'fare-card__row' }, [
        el('span', { style: { color: 'var(--color-text-muted)' } }, 'Phương tiện'),
        el('strong', {}, tour.airline_id ? `Máy bay (${tour.airline_name})` : 'Xe du lịch / Du thuyền'),
      ]),
    ]),
    el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' } }, [
      el('span', { className: 'field__label' }, 'Số lượng khách'),
      el('div', { className: 'qty-control' }, [minusBtn, qtyValueEl, plusBtn]),
    ]),
    el('div', { className: 'summary-row summary-row--total' }, [
      el('span', {}, 'Tạm tính'),
      subtotalValueEl,
    ]),
    addTourBtn,
    el('a', { href: '#/tours', className: 'btn btn--secondary btn--full' }, '← Quay lại danh sách tour'),
  ]);

  const page = el('section', { className: 'container section section--tight' }, [
    el('nav', { className: 'breadcrumb', ariaLabel: 'Đường dẫn trang' }, [
      el('a', { href: '#/' }, 'Trang chủ'),
      el('span', { 'aria-hidden': 'true' }, '›'),
      el('a', { href: '#/tours' }, 'Tour du lịch'),
      el('span', { 'aria-hidden': 'true' }, '›'),
      el('span', { className: 'breadcrumb__current' }, tour.destination),
    ]),
    feedbackSlot,
    el('div', { className: 'tour-detail-layout' }, [mainColumn, bookingSidebar]),
  ]);

  container.appendChild(page);
}
