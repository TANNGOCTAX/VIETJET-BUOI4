import { el, createSafeImage } from '../utils/dom.js';
import {
  formatVnd,
  formatDuration,
  formatCabinClass,
  formatTripType,
  formatRouteType,
} from '../utils/format.js';
import { formatDateVi, formatTimeHHMM } from '../utils/dates.js';

export function createFlightCard(flight) {
  const fare = flight.display_fare || flight.fares?.[0];
  const priceVnd = fare ? fare.price_vnd : flight.min_price_vnd;
  const depTime = formatTimeHHMM(flight.departure_datetime);
  const arrTime = formatTimeHHMM(flight.arrival_datetime);
  const depDate = formatDateVi(flight.departure_datetime);

  const logo = createSafeImage({
    src: flight.airline_logo_url,
    alt: `${flight.airline_name} (Logo minh họa)`,
    className: 'flight-card__logo',
    lazy: true,
    fallbackSrc: './assets/logos/vietjet-brand.svg',
  });

  const tags = [
    el('span', { className: 'badge badge--neutral' }, formatTripType(flight.trip_type)),
    el('span', { className: 'badge badge--neutral' }, `Máy bay: ${flight.aircraft_model || 'Đang cập nhật'}`),
  ];

  if (fare) {
    tags.push(
      el('span', { className: 'badge badge--primary' }, `Từ hạng ${formatCabinClass(fare.cabin_class)}`)
    );
    if (fare.baggage_allowance) {
      tags.push(el('span', { className: 'badge badge--neutral' }, fare.baggage_allowance));
    }
    if (fare.meal_included) {
      tags.push(el('span', { className: 'badge badge--success' }, 'Có suất ăn'));
    }
  }

  return el('article', { className: 'flight-card' }, [
    el('div', { className: 'flight-card__top' }, [
      el('div', { className: 'flight-card__airline' }, [
        logo,
        el('div', {}, [
          el('div', { style: { fontWeight: '700' } }, flight.airline_name),
          el('div', { className: 'flight-card__code' }, `${flight.flight_number} • Ngày bay: ${depDate}`),
        ]),
      ]),
      el('span', { className: 'badge badge--demo' }, 'Dữ liệu minh họa'),
    ]),

    el('div', { className: 'flight-card__body' }, [
      el('div', { className: 'flight-route' }, [
        el('div', { className: 'flight-point' }, [
          el('div', { className: 'flight-point__time' }, depTime),
          el('div', { className: 'flight-point__iata' }, flight.origin_iata),
          el('div', { className: 'flight-point__city' }, flight.origin_city),
        ]),
        el('div', { className: 'flight-duration' }, [
          el('span', { className: 'flight-duration__time' }, formatDuration(flight.duration_minutes)),
          el('div', { className: 'flight-duration__line', 'aria-hidden': 'true' }),
          el('span', { className: 'flight-duration__stops' }, formatRouteType(flight.route_type, flight.stops)),
        ]),
        el('div', { className: 'flight-point flight-point--right' }, [
          el('div', { className: 'flight-point__time' }, arrTime),
          el('div', { className: 'flight-point__iata' }, flight.destination_iata),
          el('div', { className: 'flight-point__city' }, flight.destination_city),
        ]),
      ]),

      el('div', { className: 'flight-card__price-col' }, [
        el('span', { className: 'price-label' }, 'Giá minh họa từ'),
        el('div', { className: 'price-value' }, formatVnd(priceVnd)),
        el('a', {
          href: `#/flight/${encodeURIComponent(flight.id)}`,
          className: 'btn btn--primary btn--sm',
        }, 'Chọn chuyến bay'),
      ]),
    ]),

    el('div', { className: 'flight-card__meta' }, [
      el('div', { className: 'flight-card__tags' }, tags),
      el('a', {
        href: `#/flight/${encodeURIComponent(flight.id)}`,
        style: { color: 'var(--color-primary)', fontWeight: '600' },
      }, 'Xem chi tiết →'),
    ]),
  ]);
}
