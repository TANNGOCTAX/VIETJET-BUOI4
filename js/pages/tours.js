import { el, clearElement } from '../utils/dom.js';
import { searchService } from '../services/searchService.js';
import { store } from '../state/store.js';
import { createTourCard } from '../components/tourCard.js';
import { DEPARTURE_TIME_SLOTS } from '../utils/dates.js';

export function renderToursPage(container) {
  clearElement(container);

  const operators = searchService.getTourOperators();
  const destinations = searchService.getTourDestinations();
  const airlines = searchService.getAirlines();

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

  function countActiveFilters(f) {
    let c = 0;
    c += f.operatorIds.length;
    if (f.destination !== 'all') c += 1;
    if (f.duration !== 'all') c += 1;
    if (f.departureFrom) c += 1;
    if (f.airlineId !== 'all') c += 1;
    if (f.flightTimeSlot !== 'all') c += 1;
    return c;
  }

  function buildSidebar(filters) {
    const resetBtn = el('button', {
      type: 'button',
      className: 'btn btn--soft btn--sm',
    }, 'Xóa tất cả');
    resetBtn.addEventListener('click', () => {
      store.resetTourFilters();
      renderView();
    });

    const closeDrawerBtn = drawerOpen
      ? el('button', {
          type: 'button',
          className: 'icon-btn',
          ariaLabel: 'Đóng bộ lọc tour',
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
      id: 'tour-sort-price',
      className: 'field__select',
      ariaLabel: 'Sắp xếp giá tour',
    }, [
      el('option', { value: 'asc', selected: filters.sortPrice === 'asc' }, 'Giá thấp đến cao'),
      el('option', { value: 'desc', selected: filters.sortPrice === 'desc' }, 'Giá cao đến thấp'),
    ]);
    sortSelect.addEventListener('change', () => {
      store.setTourFilters({ sortPrice: sortSelect.value });
      renderView();
    });

    // Destination select
    const destSelect = el('select', {
      id: 'tour-destination',
      className: 'field__select',
      ariaLabel: 'Lọc theo điểm đến',
    }, [
      el('option', { value: 'all', selected: filters.destination === 'all' }, 'Tất cả điểm đến'),
      ...destinations.map((dest) =>
        el('option', { value: dest, selected: filters.destination === dest }, dest)
      ),
    ]);
    destSelect.addEventListener('change', () => {
      store.setTourFilters({ destination: destSelect.value });
      renderView();
    });

    // Duration radios
    const durationOpts = [
      { value: 'all', label: 'Tất cả thời lượng' },
      { value: '3', label: '3 ngày' },
      { value: '4', label: '4 ngày' },
      { value: '5+', label: 'Từ 5 ngày trở lên' },
    ];
    const durationRadios = durationOpts.map((opt) => {
      const radio = el('input', {
        type: 'radio',
        name: 'tour-duration',
        value: opt.value,
        checked: filters.duration === opt.value,
      });
      radio.addEventListener('change', () => {
        store.setTourFilters({ duration: opt.value });
        renderView();
      });
      return el('label', { className: 'check-option' }, [radio, opt.label]);
    });

    // Departure date from
    const depFromInput = el('input', {
      id: 'tour-departure-from',
      type: 'date',
      className: 'field__input',
      value: filters.departureFrom || '',
    });
    depFromInput.addEventListener('change', () => {
      store.setTourFilters({ departureFrom: depFromInput.value });
      renderView();
    });

    // Tour operator checkboxes
    const operatorChecks = operators.map((op) => {
      const checked = filters.operatorIds.includes(op.id);
      const cb = el('input', {
        type: 'checkbox',
        value: op.id,
        checked,
      });
      cb.addEventListener('change', () => {
        const next = cb.checked
          ? [...new Set([...filters.operatorIds, op.id])]
          : filters.operatorIds.filter((id) => id !== op.id);
        store.setTourFilters({ operatorIds: next });
        renderView();
      });
      return el('label', { className: 'check-option' }, [cb, op.name]);
    });

    // Optional flight info filter group (only applies to flight-included tours)
    const airlineSelect = el('select', {
      id: 'tour-flight-airline',
      className: 'field__select',
      ariaLabel: 'Hãng bay kèm tour',
    }, [
      el('option', { value: 'all', selected: filters.airlineId === 'all' }, 'Không lọc theo hãng bay'),
      ...airlines.map((a) =>
        el('option', { value: a.id, selected: filters.airlineId === a.id }, `${a.name} (${a.code})`)
      ),
    ]);
    airlineSelect.addEventListener('change', () => {
      store.setTourFilters({ airlineId: airlineSelect.value });
      renderView();
    });

    const flightSlotSelect = el('select', {
      id: 'tour-flight-slot',
      className: 'field__select',
      ariaLabel: 'Khung giờ bay kèm tour',
    }, [
      el('option', { value: 'all', selected: filters.flightTimeSlot === 'all' }, 'Mọi khung giờ bay'),
      ...DEPARTURE_TIME_SLOTS.map((slot) =>
        el('option', { value: slot.id, selected: filters.flightTimeSlot === slot.id }, slot.label)
      ),
    ]);
    flightSlotSelect.addEventListener('change', () => {
      store.setTourFilters({ flightTimeSlot: flightSlotSelect.value });
      renderView();
    });

    const hasFlightFilter = filters.airlineId !== 'all' || filters.flightTimeSlot !== 'all';
    const flightDetailsGroup = el('details', { open: hasFlightFilter }, [
      el('summary', {
        className: 'filter-group__title',
        style: { cursor: 'pointer', listStyle: 'auto' },
      }, 'Thông tin chuyến bay (tùy chọn)'),
      el('p', { className: 'filter-group__hint', style: { marginTop: '6px' } },
        'Chỉ áp dụng cho các tour có bao gồm vé máy bay.'
      ),
      el('div', { className: 'field', style: { marginBottom: '10px' } }, [
        el('label', { htmlFor: 'tour-flight-airline', className: 'field__label' }, 'Hãng bay'),
        airlineSelect,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'tour-flight-slot', className: 'field__label' }, 'Khung giờ cất cánh'),
        flightSlotSelect,
      ]),
    ]);

    const sidebar = el('aside', { className: 'listing-sidebar', ariaLabel: 'Bộ lọc tour du lịch' }, [
      el('div', { className: 'filter-head' }, [
        el('h2', { className: 'filter-head__title' }, 'Bộ lọc tour'),
        el('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, [
          resetBtn,
          closeDrawerBtn,
        ]),
      ]),

      el('div', { className: 'filter-group' }, [
        el('label', { htmlFor: 'tour-sort-price', className: 'filter-group__title', style: { display: 'block' } }, 'Sắp xếp giá'),
        sortSelect,
      ]),

      el('div', { className: 'filter-group' }, [
        el('label', { htmlFor: 'tour-destination', className: 'filter-group__title', style: { display: 'block' } }, 'Điểm đến'),
        destSelect,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Thời lượng tour'),
        ...durationRadios,
      ]),

      el('div', { className: 'filter-group' }, [
        el('label', { htmlFor: 'tour-departure-from', className: 'filter-group__title', style: { display: 'block' } }, 'Khởi hành từ ngày'),
        depFromInput,
      ]),

      el('div', { className: 'filter-group' }, [
        el('div', { className: 'filter-group__title' }, 'Đơn vị tổ chức'),
        ...operatorChecks,
      ]),

      el('div', { className: 'filter-group' }, [flightDetailsGroup]),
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
    const { tourFilters } = store.getState();
    const tours = searchService.searchTours(tourFilters);
    const activeCount = countActiveFilters(tourFilters);

    pageRoot.appendChild(
      el('div', { className: 'section-header', style: { marginBottom: '16px' } }, [
        el('div', {}, [
          el('h1', { className: 'section-title' }, 'Khám phá Tour du lịch'),
          el('p', { className: 'section-subtitle' },
            'Lọc theo điểm đến, thời lượng, đơn vị tổ chức hoặc thông tin chuyến bay đi kèm.'
          ),
        ]),
        el('span', { className: 'badge badge--demo' }, 'Dữ liệu minh họa (Demo)'),
      ])
    );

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
        el('span', { className: 'results-header__count' }, `${tours.length} tour`),
      ])
    );

    const resetEmptyBtn = el('button', {
      type: 'button',
      className: 'btn btn--primary',
    }, 'Xóa tất cả bộ lọc');
    resetEmptyBtn.addEventListener('click', () => {
      store.resetTourFilters();
      renderView();
    });

    const contentNode = tours.length > 0
      ? el('div', { className: 'tour-grid-list' }, tours.map((t) => createTourCard(t)))
      : el('div', { className: 'state-box' }, [
          el('div', { className: 'state-box__icon', 'aria-hidden': 'true' }, '🗺'),
          el('h2', { className: 'state-box__title' }, 'Không có tour phù hợp bộ lọc'),
          el('p', { className: 'state-box__desc' },
            'Hãy thử bỏ bớt điều kiện lọc để xem thêm các tour du lịch minh họa.'
          ),
          el('div', { className: 'state-box__actions' }, [resetEmptyBtn]),
        ]);

    const mainCol = el('div', { className: 'listing-main' }, [
      el('div', { className: 'results-header' }, [
        el('span', { className: 'results-header__count' }, `Hiển thị ${tours.length} tour du lịch`),
        el('span', { className: 'field__hint' },
          `Sắp xếp: ${tourFilters.sortPrice === 'asc' ? 'Giá thấp đến cao' : 'Giá cao đến thấp'}`
        ),
      ]),
      contentNode,
    ]);

    pageRoot.appendChild(
      el('div', { className: 'listing-layout' }, [
        buildSidebar(tourFilters),
        mainCol,
      ])
    );
  }

  renderView();

  return () => {
    document.removeEventListener('keydown', onKeyDown);
  };
}
