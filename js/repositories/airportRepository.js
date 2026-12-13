import { isSqliteActive, queryAll, queryOne, getFallbackStore } from '../db/sqlite.js';

export const airportRepository = {
  getAll() {
    if (isSqliteActive()) {
      return queryAll('SELECT id, name, city, country, iata_code FROM airports ORDER BY city ASC');
    }
    const store = getFallbackStore();
    return [...store.airports].sort((a, b) => a.city.localeCompare(b.city, 'vi'));
  },

  getById(id) {
    if (!id) return null;
    if (isSqliteActive()) {
      return queryOne('SELECT id, name, city, country, iata_code FROM airports WHERE id = ?', [id]);
    }
    const store = getFallbackStore();
    return store.airports.find((a) => a.id === id) || null;
  },

  getByIata(iataCode) {
    if (!iataCode) return null;
    const code = String(iataCode).toUpperCase();
    if (isSqliteActive()) {
      return queryOne('SELECT id, name, city, country, iata_code FROM airports WHERE iata_code = ?', [code]);
    }
    const store = getFallbackStore();
    return store.airports.find((a) => a.iata_code === code) || null;
  },
};
