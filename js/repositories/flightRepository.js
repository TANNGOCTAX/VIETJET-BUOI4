import { isSqliteActive, queryAll, queryOne, getFallbackStore } from '../db/sqlite.js';
import { extractHour, getTimeSlotFromHour } from '../utils/dates.js';

function hydrateFallbackFlight(f, store) {
  const airline = store.airlines.find((a) => a.id === f.airline_id) || {};
  const origin = store.airports.find((a) => a.id === f.origin_airport_id) || {};
  const dest = store.airports.find((a) => a.id === f.destination_airport_id) || {};
  const fares = store.flight_fares.filter((ff) => ff.flight_id === f.id);
  return {
    ...f,
    airline_name: airline.name || '',
    airline_code: airline.code || '',
    airline_logo_url: airline.logo_url || '',
    origin_name: origin.name || '',
    origin_city: origin.city || '',
    origin_iata: origin.iata_code || '',
    destination_name: dest.name || '',
    destination_city: dest.city || '',
    destination_iata: dest.iata_code || '',
    fares,
  };
}

function getAllFlightsWithDetails() {
  if (isSqliteActive()) {
    const rows = queryAll(`
      SELECT
        f.*,
        al.name AS airline_name,
        al.code AS airline_code,
        al.logo_url AS airline_logo_url,
        ao.name AS origin_name,
        ao.city AS origin_city,
        ao.iata_code AS origin_iata,
        ad.name AS destination_name,
        ad.city AS destination_city,
        ad.iata_code AS destination_iata
      FROM flights f
      JOIN airlines al ON al.id = f.airline_id
      JOIN airports ao ON ao.id = f.origin_airport_id
      JOIN airports ad ON ad.id = f.destination_airport_id
      ORDER BY f.departure_datetime ASC
    `);
    const allFares = queryAll('SELECT * FROM flight_fares ORDER BY price_vnd ASC');
    const faresByFlight = new Map();
    for (const fare of allFares) {
      if (!faresByFlight.has(fare.flight_id)) {
        faresByFlight.set(fare.flight_id, []);
      }
      faresByFlight.get(fare.flight_id).push(fare);
    }
    return rows.map((row) => ({
      ...row,
      fares: faresByFlight.get(row.id) || [],
    }));
  }

  const store = getFallbackStore();
  return store.flights.map((f) => hydrateFallbackFlight(f, store));
}

export const flightRepository = {
  /**
   * Search and filter flights combining all active conditions with AND
   * (OR within multi-select checkbox groups like airlineIds and departureTimeRanges).
   */
  search(filters = {}) {
    let items = getAllFlightsWithDetails();

    if (filters.origin) {
      items = items.filter(
        (f) => f.origin_airport_id === filters.origin || f.origin_iata === filters.origin
      );
    }

    if (filters.destination) {
      items = items.filter(
        (f) => f.destination_airport_id === filters.destination || f.destination_iata === filters.destination
      );
    }

    if (filters.departureDate) {
      items = items.filter((f) => String(f.departure_datetime).slice(0, 10) === filters.departureDate);
    }

    if (filters.tripType && filters.tripType !== 'all') {
      items = items.filter((f) => f.trip_type === filters.tripType);
    }

    if (filters.routeType && filters.routeType !== 'all') {
      items = items.filter((f) => f.route_type === filters.routeType);
    }

    if (Array.isArray(filters.airlineIds) && filters.airlineIds.length > 0) {
      const allowed = new Set(filters.airlineIds);
      items = items.filter((f) => allowed.has(f.airline_id));
    }

    if (Array.isArray(filters.departureTimeRanges) && filters.departureTimeRanges.length > 0) {
      const allowedSlots = new Set(filters.departureTimeRanges);
      items = items.filter((f) => {
        const slot = getTimeSlotFromHour(extractHour(f.departure_datetime));
        return allowedSlots.has(slot);
      });
    }

    if (filters.cabinClass && filters.cabinClass !== 'all') {
      items = items.filter((f) => f.fares.some((fare) => fare.cabin_class === filters.cabinClass));
    }

    // Compute representative integer VND price based on selected cabin class (or lowest fare)
    const enriched = items.map((flight) => {
      const matchingFares =
        filters.cabinClass && filters.cabinClass !== 'all'
          ? flight.fares.filter((fa) => fa.cabin_class === filters.cabinClass)
          : flight.fares;
      const lowestFare = matchingFares.reduce(
        (min, cur) => (min === null || cur.price_vnd < min.price_vnd ? cur : min),
        null
      );
      return {
        ...flight,
        display_fare: lowestFare || flight.fares[0] || null,
        min_price_vnd: lowestFare ? lowestFare.price_vnd : 0,
      };
    });

    const sortPrice = filters.sortPrice === 'desc' ? 'desc' : 'asc';
    enriched.sort((a, b) =>
      sortPrice === 'asc'
        ? a.min_price_vnd - b.min_price_vnd
        : b.min_price_vnd - a.min_price_vnd
    );

    return enriched;
  },

  getById(id) {
    if (!id) return null;
    if (isSqliteActive()) {
      const row = queryOne(
        `
        SELECT
          f.*,
          al.name AS airline_name,
          al.code AS airline_code,
          al.logo_url AS airline_logo_url,
          ao.name AS origin_name,
          ao.city AS origin_city,
          ao.iata_code AS origin_iata,
          ad.name AS destination_name,
          ad.city AS destination_city,
          ad.iata_code AS destination_iata
        FROM flights f
        JOIN airlines al ON al.id = f.airline_id
        JOIN airports ao ON ao.id = f.origin_airport_id
        JOIN airports ad ON ad.id = f.destination_airport_id
        WHERE f.id = ?
      `,
        [id]
      );
      if (!row) return null;
      return {
        ...row,
        fares: this.getFares(id),
      };
    }

    const store = getFallbackStore();
    const found = store.flights.find((f) => f.id === id);
    return found ? hydrateFallbackFlight(found, store) : null;
  },

  getFares(flightId) {
    if (!flightId) return [];
    if (isSqliteActive()) {
      return queryAll(
        'SELECT * FROM flight_fares WHERE flight_id = ? ORDER BY price_vnd ASC',
        [flightId]
      );
    }
    const store = getFallbackStore();
    return store.flight_fares
      .filter((ff) => ff.flight_id === flightId)
      .sort((a, b) => a.price_vnd - b.price_vnd);
  },
};
