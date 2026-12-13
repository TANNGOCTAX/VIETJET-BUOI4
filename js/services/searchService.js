/**
 * Search service coordinating repositories and state filters.
 */

import { flightRepository } from '../repositories/flightRepository.js';
import { tourRepository } from '../repositories/tourRepository.js';
import { airlineRepository } from '../repositories/airlineRepository.js';
import { airportRepository } from '../repositories/airportRepository.js';

export const searchService = {
  getAirports() {
    return airportRepository.getAll();
  },

  getAirlines() {
    return airlineRepository.getAll();
  },

  getFeaturedTours() {
    return tourRepository.getFeatured(8);
  },

  searchFlights(flightSearch, flightFilters) {
    const query = {
      sortPrice: flightFilters.sortPrice,
      tripType: flightFilters.tripType,
      routeType: flightFilters.routeType,
      airlineIds: flightFilters.airlineIds,
      departureTimeRanges: flightFilters.departureTimeRanges,
      cabinClass: flightFilters.cabinClass,
    };

    if (flightSearch && flightSearch.active) {
      if (flightSearch.origin) query.origin = flightSearch.origin;
      if (flightSearch.destination) query.destination = flightSearch.destination;
      if (flightSearch.departureDate) query.departureDate = flightSearch.departureDate;
      // Apply tripType from search if sidebar hasn't narrowed it differently
      if (flightFilters.tripType === 'all' && flightSearch.tripType) {
        query.tripType = flightSearch.tripType;
      }
      if (flightFilters.cabinClass === 'all' && flightSearch.cabinClass) {
        query.cabinClass = flightSearch.cabinClass;
      }
    }

    return flightRepository.search(query);
  },

  getFlightDetail(id) {
    return flightRepository.getById(id);
  },

  searchTours(tourFilters) {
    return tourRepository.search(tourFilters);
  },

  getTourDetail(id) {
    const tour = tourRepository.getById(id);
    if (!tour) return null;
    const itinerary = tourRepository.getItinerary(id);
    return { ...tour, itinerary };
  },

  getTourOperators() {
    return tourRepository.getOperators();
  },

  getTourDestinations() {
    return tourRepository.getDestinations();
  },
};
