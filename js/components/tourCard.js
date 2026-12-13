import { el, createSafeImage } from '../utils/dom.js';
import { formatVnd, formatDuration } from '../utils/format.js';
import { formatDateVi } from '../utils/dates.js';

export function createTourCard(tour, { compact = false } = {}) {
  const detailHref = `#/tour/${encodeURIComponent(tour.id)}`;
  const durationLabel = `${tour.duration_days} ngày ${tour.duration_nights} đêm`;

  const img = createSafeImage({
    src: tour.thumbnail_url,
    alt: `Ảnh minh họa tour ${tour.title}`,
    className: 'tour-card__img',
    lazy: true,
    fallbackSrc: './assets/images/fallback-tour.svg',
  });

  const infoRows = [
    el('div', {}, `Khởi hành: ${tour.origin || 'Linh hoạt'} → ${tour.destination}`),
  ];

  if (!compact && tour.departure_date) {
    infoRows.push(el('div', {}, `Ngày khởi hành dự kiến: ${formatDateVi(tour.departure_date)}`));
  }

  // Only show flight information when the tour actually includes a flight
  if (tour.airline_id && tour.airline_name) {
    const flightParts = [tour.airline_name];
    if (tour.flight_departure_time) flightParts.push(`giờ bay ${tour.flight_departure_time}`);
    if (tour.flight_duration_minutes) flightParts.push(formatDuration(tour.flight_duration_minutes));
    infoRows.push(
      el('div', { style: { color: 'var(--color-info)', fontWeight: '500' } }, `✈ ${flightParts.join(' • ')}`)
    );
  } else if (!compact) {
    infoRows.push(
      el('div', {}, '🚌 Tour đường bộ / không kèm vé máy bay')
    );
  }

  const serviceBadges = !compact && Array.isArray(tour.services_list)
    ? el(
        'div',
        { className: 'tour-card__services' },
        tour.services_list.slice(0, 3).map((s) => el('span', { className: 'badge badge--neutral' }, s))
      )
    : null;

  return el('article', { className: 'tour-card' }, [
    el('a', { href: detailHref, className: 'tour-card__media', ariaLabel: `Xem chi tiết ${tour.title}` }, [
      img,
      el('span', { className: 'tour-card__duration-badge' }, durationLabel),
      el('span', { className: 'tour-card__demo-badge' }, 'Demo'),
    ]),

    el('div', { className: 'tour-card__body' }, [
      el('div', { className: 'tour-card__operator' }, tour.operator_name || 'Đơn vị du lịch minh họa'),
      el('h3', { className: 'tour-card__title' }, [
        el('a', { href: detailHref }, tour.title),
      ]),
      el('div', { className: 'tour-card__info' }, infoRows),
      serviceBadges,
      el('div', { className: 'tour-card__footer' }, [
        el('div', {}, [
          el('div', { className: 'price-label' }, 'Giá minh họa / khách'),
          el('div', { className: 'tour-card__price' }, formatVnd(tour.price_vnd)),
        ]),
        el('a', { href: detailHref, className: 'btn btn--soft btn--sm' }, 'Xem chi tiết'),
      ]),
    ]),
  ]);
}
