import { isSqliteActive, queryAll, queryOne, getFallbackStore } from '../db/sqlite.js';
import { safeJsonParse } from '../utils/format.js';
import { extractHour, getTimeSlotFromHour } from '../utils/dates.js';

function normalizeTourRow(row) {
  if (!row) return null;
  return {
    ...row,
    services_list: safeJsonParse(row.services, []),
  };
}

function hydrateFallbackTour(t, store) {
  const operator = store.tour_operators.find((o) => o.id === t.operator_id) || {};
  const airline = t.airline_id ? store.airlines.find((a) => a.id === t.airline_id) || null : null;
  return normalizeTourRow({
    ...t,
    operator_name: operator.name || 'Đơn vị du lịch minh họa',
    airline_name: airline ? airline.name : null,
    airline_code: airline ? airline.code : null,
    airline_logo_url: airline ? airline.logo_url : null,
  });
}

function getAllTours() {
  if (isSqliteActive()) {
    const rows = queryAll(`
      SELECT
        t.*,
        op.name AS operator_name,
        al.name AS airline_name,
        al.code AS airline_code,
        al.logo_url AS airline_logo_url
      FROM tours t
      LEFT JOIN tour_operators op ON op.id = t.operator_id
      LEFT JOIN airlines al ON al.id = t.airline_id
      ORDER BY t.featured DESC, t.price_vnd ASC
    `);
    return rows.map(normalizeTourRow);
  }
  const store = getFallbackStore();
  return store.tours.map((t) => hydrateFallbackTour(t, store));
}

export const tourRepository = {
  getFeatured(limit = 8) {
    if (isSqliteActive()) {
      const rows = queryAll(
        `
        SELECT
          t.*,
          op.name AS operator_name,
          al.name AS airline_name,
          al.code AS airline_code,
          al.logo_url AS airline_logo_url
        FROM tours t
        LEFT JOIN tour_operators op ON op.id = t.operator_id
        LEFT JOIN airlines al ON al.id = t.airline_id
        WHERE t.featured = 1
        ORDER BY t.id ASC
        LIMIT ?
      `,
        [limit]
      );
      return rows.map(normalizeTourRow);
    }

    const store = getFallbackStore();
    return store.tours
      .filter((t) => t.featured === 1)
      .slice(0, limit)
      .map((t) => hydrateFallbackTour(t, store));
  },

  getOperators() {
    if (isSqliteActive()) {
      return queryAll('SELECT id, name, logo_url FROM tour_operators ORDER BY name ASC');
    }
    return [...getFallbackStore().tour_operators];
  },

  getDestinations() {
    const all = getAllTours();
    return [...new Set(all.map((t) => t.destination))].sort((a, b) => a.localeCompare(b, 'vi'));
  },

  search(filters = {}) {
    let items = getAllTours();

    if (Array.isArray(filters.operatorIds) && filters.operatorIds.length > 0) {
      const allowed = new Set(filters.operatorIds);
      items = items.filter((t) => allowed.has(t.operator_id));
    }

    if (filters.destination && filters.destination !== 'all') {
      items = items.filter((t) => t.destination === filters.destination);
    }

    if (filters.duration && filters.duration !== 'all') {
      if (filters.duration === '3') {
        items = items.filter((t) => t.duration_days <= 3);
      } else if (filters.duration === '4') {
        items = items.filter((t) => t.duration_days === 4);
      } else if (filters.duration === '5+') {
        items = items.filter((t) => t.duration_days >= 5);
      }
    }

    if (filters.departureFrom) {
      items = items.filter((t) => t.departure_date && t.departure_date >= filters.departureFrom);
    }

    // Flight-specific tour filters apply ONLY when user actively chooses them
    if (filters.airlineId && filters.airlineId !== 'all') {
      items = items.filter((t) => t.airline_id === filters.airlineId);
    }

    if (filters.flightTimeSlot && filters.flightTimeSlot !== 'all') {
      items = items.filter((t) => {
        if (!t.airline_id || !t.flight_departure_time) return false;
        const slot = getTimeSlotFromHour(extractHour(t.flight_departure_time));
        return slot === filters.flightTimeSlot;
      });
    }

    const sortPrice = filters.sortPrice === 'desc' ? 'desc' : 'asc';
    items.sort((a, b) =>
      sortPrice === 'asc' ? a.price_vnd - b.price_vnd : b.price_vnd - a.price_vnd
    );

    return items;
  },

  getById(id) {
    if (!id) return null;
    if (isSqliteActive()) {
      const row = queryOne(
        `
        SELECT
          t.*,
          op.name AS operator_name,
          al.name AS airline_name,
          al.code AS airline_code,
          al.logo_url AS airline_logo_url
        FROM tours t
        LEFT JOIN tour_operators op ON op.id = t.operator_id
        LEFT JOIN airlines al ON al.id = t.airline_id
        WHERE t.id = ?
      `,
        [id]
      );
      return normalizeTourRow(row);
    }

    const store = getFallbackStore();
    const found = store.tours.find((t) => t.id === id);
    return found ? hydrateFallbackTour(found, store) : null;
  },

  getItinerary(tourId) {
    if (!tourId) return [];
    if (isSqliteActive()) {
      return queryAll(
        'SELECT * FROM tour_itinerary WHERE tour_id = ? ORDER BY day_number ASC',
        [tourId]
      );
    }
    const store = getFallbackStore();
    return store.tour_itinerary
      .filter((it) => it.tour_id === tourId)
      .sort((a, b) => a.day_number - b.day_number);
  },
};
