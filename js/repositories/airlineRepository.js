import { isSqliteActive, queryAll, queryOne, getFallbackStore } from '../db/sqlite.js';

export const airlineRepository = {
  getAll() {
    if (isSqliteActive()) {
      return queryAll(
        'SELECT id, name, code, logo_url, description, is_active FROM airlines WHERE is_active = 1 ORDER BY name ASC'
      );
    }
    const store = getFallbackStore();
    return store.airlines.filter((a) => a.is_active === 1);
  },

  getById(id) {
    if (!id) return null;
    if (isSqliteActive()) {
      return queryOne(
        'SELECT id, name, code, logo_url, description, is_active FROM airlines WHERE id = ?',
        [id]
      );
    }
    const store = getFallbackStore();
    return store.airlines.find((a) => a.id === id) || null;
  },
};
