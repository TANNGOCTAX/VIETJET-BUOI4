/**
 * Cart business logic service wrapping cartState for flights and tours.
 */

import { cartState } from '../state/cart.js';
import { formatCabinClass, formatTripType } from '../utils/format.js';
import { formatDateVi, formatTimeHHMM } from '../utils/dates.js';

export const cartService = {
  getSnapshot() {
    return cartState.getSnapshot();
  },

  subscribe(fn) {
    return cartState.subscribe(fn);
  },

  addFlight(flight, fare, quantity = 1) {
    const key = `flight:${flight.id}:${fare.cabin_class}`;
    const depDate = formatDateVi(flight.departure_datetime);
    const depTime = formatTimeHHMM(flight.departure_datetime);
    const arrTime = formatTimeHHMM(flight.arrival_datetime);

    const item = {
      key,
      itemType: 'flight',
      sourceItemId: flight.id,
      fareId: fare.id,
      fareClass: fare.cabin_class,
      title: `${flight.origin_city} (${flight.origin_iata}) → ${flight.destination_city} (${flight.destination_iata})`,
      subtitle: `${flight.airline_name} • ${flight.flight_number}`,
      dateLabel: `${depDate} • ${depTime} – ${arrTime}`,
      optionLabel: `${formatCabinClass(fare.cabin_class)} • ${formatTripType(flight.trip_type)}`,
      detailsSummary: `${flight.airline_name} ${flight.flight_number} | ${flight.origin_iata}-${flight.destination_iata} | ${depDate} ${depTime} | ${formatCabinClass(fare.cabin_class)}`,
      unitPriceVnd: Math.round(fare.price_vnd),
      quantity: Math.max(1, Number(quantity) || 1),
    };

    return cartState.upsertItem(item);
  },

  addTour(tour, quantity = 1) {
    const key = `tour:${tour.id}`;
    const item = {
      key,
      itemType: 'tour',
      sourceItemId: tour.id,
      title: tour.title,
      subtitle: `${tour.operator_name || 'Đơn vị du lịch minh họa'} • ${tour.destination}`,
      dateLabel: `Khởi hành: ${formatDateVi(tour.departure_date)}`,
      optionLabel: `${tour.duration_days} ngày ${tour.duration_nights} đêm`,
      detailsSummary: `${tour.title} | ${tour.origin} → ${tour.destination} | ${tour.duration_days}N${tour.duration_nights}Đ | KH: ${formatDateVi(tour.departure_date)}`,
      unitPriceVnd: Math.round(tour.price_vnd),
      quantity: Math.max(1, Number(quantity) || 1),
    };

    return cartState.upsertItem(item);
  },

  updateQuantity(key, qty) {
    cartState.updateQuantity(key, qty);
  },

  removeItem(key) {
    cartState.removeItem(key);
  },

  clearCart() {
    cartState.clearCart();
  },
};
