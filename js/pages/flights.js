import { el, clearElement } from '../utils/dom.js';
import { searchService } from '../services/searchService.js';
import { store, getDefaultFlightFilters } from '../state/store.js';
import { createFlightCard } from '../components/flightCard.js';
import { DEPARTURE_TIME_SLOTS, formatDateVi } from '../utils/dates.js';
import { formatTripType, formatCabinClass } from '../utils/format.js';

export function renderFlightsPage(container, { query = {} } = {}) {
  clearElement(container);

  // Apply airline query param if navigated directly via #/flights?airline=airline-vj
  if (query.airline) {
    const current = store.getState().flightFilters;
    if (!current.airlineIds.includes(query.airline) || current.airlineIds.length !== 1) {
      store.clearActiveFlightSearch();
      store.setFlightFilters({
        ...getDefaultFlightFilters(),
        airlineIds: [query.airline],
      });
    }
  }

  const airlines = searchService.getAirlines();
  const airports = searchService.getAirports();
  const airportById = new Map(airports.map((a) => [a.id, a]));

  let drawerOpen = false;

  const onKeyDown = (event) => {
    if (event.key === 'Escape' && drawerOpen) {
      drawerOpen = false;
      renderView();
    }
  };
  document.addEventListener('keydown', onKeyDown);

  const pageRoot = el('section', { className: 'container section section--tight' });
  container.appendChild(pageRoot);

  function countActiveFilters(filters, search) {
    let count = 0;
    if (search.active) count += 1;
    if (filters.tripType !== 'all') count += 1;
    if (filters.routeType !== 'all') count += 1;
    if (filters.cabinClass !== 'all') count += 1;
    count += filters.airlineIds.length;
    count += filters.departureTimeRanges.length;
    return count;
  }

  function buildSearchSummary(search) {
    if (!search.active) return null;

    const originApt = airportById.get(search.origin);
    const destApt = airportById.get(search.destination);
    const routeLabel = `${originApt ? `${originApt.city} (${originApt.iata_code})` : search.origin} → ${destApt ? `${destApt.city} (${destApt.iata_code})` : search.destination}`;

    const clearSearchBtn = el('button', {
      type: 'button',
      className: 'btn btn--secondary btn--sm',
    }, 'Xem tất cả chặng bay');
    clearSearchBtn.addEventListener('click', () => {
      store.clearActiveFlightSearch();
      store.setFlightFilters({
        ...store.getState().flightFilters,
        tripType: 'all',
        cabinClass: 'all',
      });
      renderView();
    });

    const editLink = el('a', { href: '#/', className: 'btn btn--soft btn--sm' }, 'Đổi tìm kiếm');

    const chips = [
      el('strong', {}, routeLabel),
      el('span', { className: 'badge badge--neutral' }, `Ngày đi: ${formatDateVi(search.departureDate)}`),
    ];

    if (search.tripType === 'round-trip' && search.returnDate) {
      chips.push(el('span', { className: 'badge badge--neutral' }, `Ngày về: ${formatDateVi(search.returnDate)}`));
    }
    chips.push(el('span', { className: 'badge badge--neutral' }, formatTripType(search.tripType)));
    chips.push(el('span', { className: 'badge badge--neutral' }, `${search.passengers} hành khách`));
    chips.push(el('span', { className: 'badge badge--primary' }, formatCabinClass(search.cabinClass)));

    return el('div', { className: 'search-summary-bar' }, [
      el('div', { className: 'search-summary-bar__items' }, chips),
      el('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [editLink, clearSearchBtn]),
    ]);
  }

  function buildSidebar(filters) {
    const resetBtn = el('button', {
      type: 'button',
      className: 'btn btn--soft btn--sm',
    }, 'Xóa tất cả');
    resetBtn.addEventListener('click', () => {
      store.resetFlightFilters();
      if (window.location.hash.includes('?')) {
        window.history.replaceState(null, '', '#/flights');
      }
      renderView();
    });

    const closeDrawerBtn = drawerOpen
      ? el('button', {
          type: 'button',
          className: 'icon-btn',
          ariaLabel: 'Đóng bộ lọc',
        }, '✕')
      : null;

    if (closeDrawerBtn) {
      closeDrawerBtn.addEventListener('click', () => {
        drawerOpen = false;
        renderView();
      });
    }

    // Sort price
    const sortSelect = el('select', {
      id: 'flight-sort-price',
      className: 'field__select',
      ariaLabel: 'Sắp xếp giá chuyến bay',
    }, [
      el('option', { value: 'asc', selected: filters.sortPrice === 'asc' }, 'Giá thấp đến cao'),
      el('option', { value: 'desc', selected: filters.sortPrice === 'desc' }, 'Giá cao đến thấp'),
    ]);
    sortSelect.addEventListener('change', () => {
      store.setFlightFilters({ sortPrice: sortSelect.value });
      renderView();
    });

    // Trip type radios
    const tripTypes = [
      { value: 'all', label: 'Tất cả loại vé' },
      { value: 'one-way', label: 'Một chiều' },
      { value: 'round-trip', label: 'Khứ hồi' },
    ];
    const tripRadios = tripTypes.map((opt) => {
      const radio = el('input', {
        type: 'radio',
        name: 'filter-trip-type',
        value: opt.value,
        checked: filters.tripType === opt.value,
      });
      radio.addEventListener('change', () => {
        store.setFlightFilters({ tripType: opt.value });
        renderView();
      });
      return el('label', { className: 'check-option' }, [radio, opt.label]);
    });

    // Route type radios
    const routeTypes = [
      { value: 'all', label: 'Tất cả hành trình' },
      { value: 'direct', label: 'Bay thẳng' },
      { value: 'connecting', label: 'Quá cảnh' },
      { value: 'multi-city', label: 'Nhiều thành phố' },
    ];
    const routeRadios = routeTypes.map((opt) => {
      const radio = el('input', {
        type: 'radio',
        name: 'filter-route-type',
        value: opt.value,
        checked: filters.routeType === opt.value,
      });
      radio.addEventListener('change', () => {
        store.setFlightFilters({ routeType: opt.value });
        renderView();
      });
      return el('label', { className: 'check-option' }, [radio, opt.label]);
    });

    // Airline checkboxes
    const airlineChecks = airlines.map((al) => {
      const checked = filters.airlineIds.includes(al.id);
      const cb = el('input', {
        type: 'checkbox',
        value: al.id,
        checked,
      });
      cb.addEventListener('change', () => {
        const next = cb.checked
          ? [...new Set([...filters.airlineIds, al.id])]
          : filters.airlineIds.filter((id) => id !== al.id);
        store.setFlightFilters({ airlineIds: next });
        renderView();
      });
      return el('label', { className: 'check-option' }, [cb, `${al.name} (${al.code})`]);
    });

    // Departure time ranges
    const timeChecks = DEPARTURE_TIME_SLOTS.map((slot) => {
      const checked = filters.departureTimeRanges.includes(slot.id);
      const cb = el('input', {
        type: 'checkbox',
        value: slot.id,
        checked,
      });
      cb.addEventListener('change', () => {
        const next = cb.checked
          ? [...new Set([...filters.departureTimeRanges, slot.id])]
          : filters.departureTimeRanges.filter((id) => id !== slot.id);
        store.setFlightFilters({ departureTimeRanges: next });
        renderView();
      });
      return el('label', { className: 'check-option' }, [cb, slot.label]);
    });

    // Cabin class radios
    const cabins = [
      { value: 'all', label: 'Tất cả hạng dịch vụ' },
      { value: 'economy', label: 'Phổ thông (Economy)' },
      { value: 'business', label: 'Thương gia (Business)' },
    ];
    const cabinRadios = cabins.map((opt) => {
      const radio = el('input', {
        type: 'radio',
        name: 'filter-cabin',
        value: opt.value,
        checked: filters.cabinClass === opt.value,
      });
      radio.addEventListener('change', () => {
        store.setFlightFilters({ cabinClass: opt.value });
        renderView();
      });
      return el('label', { className: 'check-option' }, [radio, opt.label]);
    });

    const sidebar = el('aside', { className: 'listing-sidebar', ariaLabel: 'Bộ lọc chuyến bay' }, [
      el('div', { className: 'filter-head' }, [
        el('h2', { className: 'filter-head__title' }, 'Bộ lọc chuyến bay'),
        el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
          resetBtn,
          closeDrawerBtn,
        ]),
      ]),

      el('div', { className: 'filter-group' }, [
        el('label', { htmlFor: 'flight-sort-price', className: 'filter-group__title', style: { display: 'block' } }, 'Sắp xếp theo giá'),
        sortSelect,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Loại vé'),
        ...tripRadios,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Kiểu hành trình'),
        ...routeRadios,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Hãng hàng không'),
        ...airlineChecks,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Giờ cất cánh'),
        ...timeChecks,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Hạng dịch vụ'),
        ...cabinRadios,
      ]),
    ]);

    const wrapper = el('div', {
      className: `listing-sidebar-wrap ${drawerOpen ? 'listing-sidebar-wrap--open' : ''}`,
    }, [sidebar]);

    wrapper.addEventListener('click', (event) => {
      if (drawerOpen && event.target === wrapper) {
        drawerOpen = false;
        renderView();
      }
    });

    return wrapper;
  }

  function renderView() {
    clearElement(pageRoot);
    const { flightSearch, flightFilters } = store.getState();
    const results = searchService.searchFlights(flightSearch, flightFilters);
    const activeCount = countActiveFilters(flightFilters, flightSearch);

    // Header
    pageRoot.appendChild(
      el('div', { className: 'section-header', style: { marginBottom: '16px' } }, [
        el('div', {}, [
          el('h1', { className: 'section-title' }, 'Danh sách chuyến bay'),
          el('p', { className: 'section-subtitle' },
            'Kết hợp nhiều tiêu chí lọc cùng lúc. Toàn bộ lịch bay và giá vé bên dưới là dữ liệu minh họa.'
          ),
        ]),
        el('span', { className: 'badge badge--demo' }, 'Dữ liệu demo • Không phải giá trực tiếp'),
      ])
    );

    const summaryBar = buildSearchSummary(flightSearch);
    if (summaryBar) {
      pageRoot.appendChild(summaryBar);
    }

    // Mobile filter button
    const openFilterBtn = el('button', {
      type: 'button',
      className: 'btn btn--secondary btn--sm',
    }, `Bộ lọc${activeCount > 0 ? ` (${activeCount})` : ''}`);
    openFilterBtn.addEventListener('click', () => {
      drawerOpen = true;
      renderView();
    });

    pageRoot.appendChild(
      el('div', { className: 'mobile-filter-bar' }, [
        openFilterBtn,
        el('span', { className: 'results-header__count' }, `${results.length} chuyến bay`),
      ])
    );

    const resetEmptyBtn = el('button', {
      type: 'button',
      className: 'btn btn--primary',
    }, 'Xóa toàn bộ bộ lọc');
    resetEmptyBtn.addEventListener('click', () => {
      store.resetFlightFilters();
      renderView();
    });

    const resultsContent = results.length > 0
      ? results.map((flight) => createFlightCard(flight))
      : [
          el('div', { className: 'state-box' }, [
            el('div', { className: 'state-box__icon', 'aria-hidden': 'true' }, '✈'),
            el('h2', { className: 'state-box__title' }, 'Không tìm thấy chuyến bay phù hợp'),
            el('p', { className: 'state-box__desc' },
              'Không có chuyến bay demo nào khớp đồng thời với các điều kiện tìm kiếm và bộ lọc hiện tại. Hãy thử xóa bớt bộ lọc hoặc chọn ngày bay khác.'
            ),
            el('div', { className: 'state-box__actions' }, [
              resetEmptyBtn,
              el('a', { href: '#/', className: 'btn btn--secondary' }, 'Chỉnh sửa tìm kiếm'),
            ]),
          ]),
        ];

    const mainColumn = el('div', { className: 'listing-main' }, [
      el('div', { className: 'results-header' }, [
        el('span', { className: 'results-header__count' }, `Tìm thấy ${results.length} chuyến bay minh họa`),
        el('span', { className: 'field__hint' },
          `Đang sắp xếp: ${flightFilters.sortPrice === 'asc' ? 'Giá thấp đến cao' : 'Giá cao đến thấp'}`
        ),
      ]),
      ...resultsContent,
    ]);

    pageRoot.appendChild(
      el('div', { className: 'listing-layout' }, [
        buildSidebar(flightFilters),
        mainColumn,
      ])
    );
  }

  renderView();

  return () => {
    document.removeEventListener('keydown', onKeyDown);
  };
}
