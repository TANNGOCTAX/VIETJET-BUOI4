/**
 * Central lightweight state store for search criteria, filters, UI status, and last registration.
 */

import { addDaysIso } from '../utils/dates.js';

const SEARCH_STORAGE_KEY = 'vietjet_demo_search_v1';

export function getDefaultFlightFilters() {
  return {
    sortPrice: 'asc',
    tripType: 'all',
    routeType: 'all',
    airlineIds: [],
    departureTimeRanges: [],
    cabinClass: 'all',
  };
}

export function getDefaultTourFilters() {
  return {
    sortPrice: 'asc',
    operatorIds: [],
    destination: 'all',
    duration: 'all',
    departureFrom: '',
    airlineId: 'all',
    flightTimeSlot: 'all',
  };
}

export function getDefaultFlightSearch() {
  return {
    tripType: 'one-way',
    origin: 'apt-sgn',
    destination: 'apt-han',
    departureDate: addDaysIso(2),
    returnDate: addDaysIso(5),
    passengers: 1,
    cabinClass: 'economy',
    active: false,
  };
}

function loadSavedSearch() {
  try {
    const raw = sessionStorage.getItem(SEARCH_STORAGE_KEY);
    if (!raw) return getDefaultFlightSearch();
    const parsed = JSON.parse(raw);
    return { ...getDefaultFlightSearch(), ...parsed };
  } catch {
    return getDefaultFlightSearch();
  }
}

const state = {
  flightSearch: loadSavedSearch(),
  flightFilters: getDefaultFlightFilters(),
  tourFilters: getDefaultTourFilters(),
  lastRegistration: null,
  dbMode: 'uninitialized',
};

const listeners = new Set();

function notify() {
  for (const fn of listeners) {
    try {
      fn(state);
    } catch (err) {
      console.error('[Store] Listener error:', err);
    }
  }
}

export const store = {
  getState() {
    return state;
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  setDbMode(mode) {
    state.dbMode = mode;
    notify();
  },

  setFlightSearch(searchCriteria) {
    state.flightSearch = { ...state.flightSearch, ...searchCriteria };
    try {
      sessionStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(state.flightSearch));
    } catch {
      // Ignore storage quota errors
    }
    notify();
  },

  clearActiveFlightSearch() {
    state.flightSearch = { ...state.flightSearch, active: false };
    try {
      sessionStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(state.flightSearch));
    } catch {
      // Ignore
    }
    notify();
  },

  setFlightFilters(partial) {
    state.flightFilters = { ...state.flightFilters, ...partial };
    notify();
  },

  resetFlightFilters() {
    state.flightFilters = getDefaultFlightFilters();
    state.flightSearch = { ...state.flightSearch, active: false };
    try {
      sessionStorage.setItem(SEARCH_STORAGE_KEY, JSON.stringify(state.flightSearch));
    } catch {
      // Ignore
    }
    notify();
  },

  setTourFilters(partial) {
    state.tourFilters = { ...state.tourFilters, ...partial };
    notify();
  },

  resetTourFilters() {
    state.tourFilters = getDefaultTourFilters();
    notify();
  },

  setLastRegistration(reg) {
    state.lastRegistration = reg;
    notify();
  },
};
