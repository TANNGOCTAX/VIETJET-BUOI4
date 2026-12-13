import { el, clearElement, createSafeImage } from '../utils/dom.js';
import { searchService } from '../services/searchService.js';
import { cartService } from '../services/cartService.js';
import { store } from '../state/store.js';
import { showToast } from '../components/toast.js';
import { renderNotFoundPage } from './notFound.js';
import {
  formatVnd,
  formatDuration,
  formatCabinClass,
  formatTripType,
  formatRouteType,
} from '../utils/format.js';
import { formatDateVi, formatTimeHHMM } from '../utils/dates.js';

export function renderFlightDetailPage(container, { params }) {
  clearElement(container);

  const flight = searchService.getFlightDetail(params.id);
  if (!flight) {
    renderNotFoundPage(container, {
      title: 'Không tìm thấy chuyến bay',
      message: `Mã chuyến bay "${params.id || ''}" không tồn tại trong cơ sở dữ liệu demo.`,
      backHref: '#/flights',
      backLabel: 'Quay lại danh sách chuyến bay',
    });
    return;
  }

  const initialPassengers = Math.max(1, Math.min(9, Number(store.getState().flightSearch.passengers) || 1));
  let selectedQty = initialPassengers;

  const depTime = formatTimeHHMM(flight.departure_datetime);
  const arrTime = formatTimeHHMM(flight.arrival_datetime);
  const depDate = formatDateVi(flight.departure_datetime);
  const arrDate = formatDateVi(flight.arrival_datetime);

  const feedbackSlot = el('div', { style: { marginBottom: '20px' } });

  const qtyValueEl = el('span', { className: 'qty-control__value', ariaLive: 'polite' }, String(selectedQty));
  const minusBtn = el('button', {
    type: 'button',
    className: 'qty-control__btn',
    ariaLabel: 'Giảm số lượng vé',
  }, '−');
  const plusBtn = el('button', {
    type: 'button',
    className: 'qty-control__btn',
    ariaLabel: 'Tăng số lượng vé',
  }, '+');

  const syncQtyButtons = () => {
    qtyValueEl.textContent = String(selectedQty);
    minusBtn.disabled = selectedQty <= 1;
    plusBtn.disabled = selectedQty >= 9;
  };
  syncQtyButtons();

  minusBtn.addEventListener('click', () => {
    if (selectedQty > 1) {
      selectedQty -= 1;
      syncQtyButtons();
    }
  });
  plusBtn.addEventListener('click', () => {
    if (selectedQty < 9) {
      selectedQty += 1;
      syncQtyButtons();
    }
  });

  // Timeline steps
  const timelineSteps = [
    el('div', { className: 'timeline-step' }, [
      el('div', { className: 'timeline-step__time' }, depTime),
      el('div', { className: 'timeline-step__dot', 'aria-hidden': 'true' }),
      el('div', {}, [
        el('div', { style: { fontWeight: '700' } }, `${flight.origin_city} (${flight.origin_iata})`),
        el('div', { className: 'field__hint' }, `${flight.origin_name} • Ngày ${depDate}`),
      ]),
    ]),
  ];

  if (flight.stops > 0) {
    timelineSteps.push(
      el('div', { className: 'timeline-step' }, [
        el('div', { className: 'field__hint' }, formatDuration(flight.duration_minutes)),
        el('div', { className: 'timeline-step__dot timeline-step__dot--mid', 'aria-hidden': 'true' }),
        el('div', {}, [
          el('div', { style: { fontWeight: '600', color: 'var(--color-warning)' } },
            formatRouteType(flight.route_type, flight.stops)
          ),
          el('div', { className: 'field__hint' },
            'Hành trình có nối chuyến minh họa. Thời gian tổng đã bao gồm thời gian chờ nối chuyến.'
          ),
        ]),
      ])
    );
  }

  timelineSteps.push(
    el('div', { className: 'timeline-step' }, [
      el('div', { className: 'timeline-step__time' }, arrTime),
      el('div', { className: 'timeline-step__dot', 'aria-hidden': 'true' }),
      el('div', {}, [
        el('div', { style: { fontWeight: '700' } }, `${flight.destination_city} (${flight.destination_iata})`),
        el('div', { className: 'field__hint' }, `${flight.destination_name} • Ngày ${arrDate}`),
      ]),
    ])
  );

  // Fare class cards
  const fareCards = (flight.fares || []).map((fare) => {
    const isBusiness = fare.cabin_class === 'business';
    const selectBtn = el('button', {
      type: 'button',
      className: isBusiness ? 'btn btn--primary btn--full' : 'btn btn--primary btn--full',
    }, `Chọn vé ${formatCabinClass(fare.cabin_class)}`);

    selectBtn.addEventListener('click', () => {
      if (selectBtn.disabled) return;
      selectBtn.disabled = true;

      try {
        const action = cartService.addFlight(flight, fare, selectedQty);
        const msg = action === 'updated'
          ? `Đã cập nhật số lượng vé ${formatCabinClass(fare.cabin_class)} trong giỏ hàng.`
          : `Đã thêm ${selectedQty} vé ${formatCabinClass(fare.cabin_class)} (${flight.flight_number}) vào giỏ hàng.`;
        showToast(msg, 'success');

        clearElement(feedbackSlot);
        feedbackSlot.appendChild(
          el('div', { className: 'notice-banner notice-banner--success', role: 'status' }, [
            el('div', { style: { flex: '1' } }, [
              el('strong', {}, msg),
              el('div', { style: { marginTop: '10px', display: 'flex', gap: '10px', flexWrap: 'wrap' } }, [
                el('a', { href: '#/cart', className: 'btn btn--primary btn--sm' }, 'Đi đến giỏ hàng'),
                el('a', { href: '#/flights', className: 'btn btn--secondary btn--sm' }, 'Tiếp tục xem chuyến bay'),
              ]),
            ]),
          ])
        );
      } finally {
        window.setTimeout(() => {
          selectBtn.disabled = false;
        }, 450);
      }
    });

    return el('article', {
      className: `fare-card ${isBusiness ? 'fare-card--business' : ''}`,
    }, [
      el('div', { className: 'fare-card__head' }, [
        el('div', {}, [
          el('span', { className: isBusiness ? 'badge badge--primary' : 'badge badge--neutral' },
            isBusiness ? 'Hạng cao cấp' : 'Tiết kiệm linh hoạt'
          ),
          el('h2', { style: { fontSize: '1.25rem', fontWeight: '700', marginTop: '6px' } },
            `Hạng ${formatCabinClass(fare.cabin_class)}`
          ),
        ]),
        el('div', { style: { textAlign: 'right' } }, [
          el('div', { className: 'price-label' }, 'Giá minh họa / khách'),
          el('div', { className: 'price-value' }, formatVnd(fare.price_vnd)),
        ]),
      ]),

      el('div', { className: 'fare-card__list' }, [
        el('div', { className: 'fare-card__row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Hành lý ký gửi'),
          el('strong', {}, fare.baggage_allowance || 'Theo quy định hãng'),
        ]),
        el('div', { className: 'fare-card__row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Hành lý xách tay'),
          el('strong', {}, fare.cabin_baggage || '7 kg'),
        ]),
        el('div', { className: 'fare-card__row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Suất ăn trên chuyến bay'),
          el('strong', {}, fare.meal_included ? 'Đã bao gồm suất ăn' : 'Mua thêm trên chuyến bay'),
        ]),
        el('div', { className: 'fare-card__row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Đổi vé'),
          el('span', { style: { textAlign: 'right' } }, fare.change_policy || 'Theo điều kiện hạng vé'),
        ]),
        el('div', { className: 'fare-card__row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Hoàn vé'),
          el('span', { style: { textAlign: 'right' } }, fare.refund_policy || 'Theo điều kiện hạng vé'),
        ]),
      ]),

      selectBtn,
    ]);
  });

  const page = el('section', { className: 'container section section--tight' }, [
    el('nav', { className: 'breadcrumb', ariaLabel: 'Đường dẫn trang' }, [
      el('a', { href: '#/' }, 'Trang chủ'),
      el('span', { 'aria-hidden': 'true' }, '›'),
      el('a', { href: '#/flights' }, 'Chuyến bay'),
      el('span', { 'aria-hidden': 'true' }, '›'),
      el('span', { className: 'breadcrumb__current' }, `${flight.origin_iata} → ${flight.destination_iata}`),
    ]),

    el('div', { className: 'notice-banner notice-banner--demo', style: { marginBottom: '20px' } },
      'Thông tin chuyến bay, loại máy bay và giá vé dưới đây là dữ liệu minh họa (Demo), không phải lịch bay hoặc tình trạng chỗ thực tế.'
    ),

    feedbackSlot,

    el('div', { className: 'detail-header-card' }, [
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', flexWrap: 'wrap' } }, [
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '14px' } }, [
          createSafeImage({
            src: flight.airline_logo_url,
            alt: `Logo minh họa ${flight.airline_name}`,
            className: 'flight-card__logo',
            lazy: false,
            fallbackSrc: './assets/logos/vietjet-brand.svg',
          }),
          el('div', {}, [
            el('h1', { style: { fontSize: '1.4rem', fontWeight: '800' } },
              `${flight.origin_city} (${flight.origin_iata}) → ${flight.destination_city} (${flight.destination_iata})`
            ),
            el('div', { className: 'field__hint' },
              `${flight.airline_name} • ${flight.flight_number} • Máy bay: ${flight.aircraft_model || 'Đang cập nhật'}`
            ),
          ]),
        ]),
        el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [
          el('span', { className: 'badge badge--neutral' }, formatTripType(flight.trip_type)),
          el('span', { className: 'badge badge--neutral' }, formatDuration(flight.duration_minutes)),
          el('span', { className: 'badge badge--primary' }, formatRouteType(flight.route_type, flight.stops)),
        ]),
      ]),

      el('div', { className: 'detail-timeline' }, timelineSteps),
    ]),

    el('div', {
      style: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '16px',
        flexWrap: 'wrap',
        marginBottom: '16px',
      },
    }, [
      el('h2', { className: 'section-title' }, 'Chọn hạng vé phù hợp'),
      el('div', { style: { display: 'flex', alignItems: 'center', gap: '12px' } }, [
        el('span', { className: 'field__label' }, 'Số lượng hành khách:'),
        el('div', { className: 'qty-control' }, [minusBtn, qtyValueEl, plusBtn]),
      ]),
    ]),

    el('div', { className: 'fare-grid' }, fareCards),

    el('div', { style: { marginTop: '24px' } }, [
      el('a', { href: '#/flights', className: 'btn btn--secondary' }, '← Quay lại danh sách chuyến bay'),
    ]),
  ]);

  container.appendChild(page);
}
