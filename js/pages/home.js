import { el, clearElement, createSafeImage } from '../utils/dom.js';
import { searchService } from '../services/searchService.js';
import { store, getDefaultFlightFilters } from '../state/store.js';
import { validateFlightSearch } from '../utils/validation.js';
import { getTodayIsoDate } from '../utils/dates.js';
import { createTourCard } from '../components/tourCard.js';

export function renderHomePage(container, { router }) {
  clearElement(container);

  const airports = searchService.getAirports();
  const airlines = searchService.getAirlines();
  const featuredTours = searchService.getFeaturedTours();
  const initialSearch = { ...store.getState().flightSearch };
  const todayIso = getTodayIsoDate();

  let tripType = initialSearch.tripType === 'round-trip' ? 'round-trip' : 'one-way';

  // --- Form Controls ---
  const oneWayRadio = el('input', {
    type: 'radio',
    name: 'tripType',
    value: 'one-way',
    checked: tripType === 'one-way',
  });
  const roundTripRadio = el('input', {
    type: 'radio',
    name: 'tripType',
    value: 'round-trip',
    checked: tripType === 'round-trip',
  });

  const oneWayLabel = el('label', {
    className: `trip-toggle__label ${tripType === 'one-way' ? 'trip-toggle__label--active' : ''}`,
  }, [oneWayRadio, 'Một chiều']);

  const roundTripLabel = el('label', {
    className: `trip-toggle__label ${tripType === 'round-trip' ? 'trip-toggle__label--active' : ''}`,
  }, [roundTripRadio, 'Khứ hồi']);

  const buildAirportOptions = (selectedId) =>
    airports.map((a) =>
      el(
        'option',
        { value: a.id, selected: a.id === selectedId },
        `${a.city} (${a.iata_code}) — ${a.country}`
      )
    );

  const originSelect = el('select', {
    id: 'search-origin',
    name: 'origin',
    className: 'field__select',
    required: true,
  }, buildAirportOptions(initialSearch.origin));

  const destSelect = el('select', {
    id: 'search-destination',
    name: 'destination',
    className: 'field__select',
    required: true,
  }, buildAirportOptions(initialSearch.destination));

  const depDateInput = el('input', {
    id: 'search-departure-date',
    name: 'departureDate',
    type: 'date',
    className: 'field__input',
    min: todayIso,
    value: initialSearch.departureDate >= todayIso ? initialSearch.departureDate : todayIso,
    required: true,
  });

  const returnDateInput = el('input', {
    id: 'search-return-date',
    name: 'returnDate',
    type: 'date',
    className: 'field__input',
    min: depDateInput.value,
    value: initialSearch.returnDate >= depDateInput.value ? initialSearch.returnDate : depDateInput.value,
  });

  const passengersSelect = el('select', {
    id: 'search-passengers',
    name: 'passengers',
    className: 'field__select',
  }, Array.from({ length: 9 }, (_, i) =>
    el('option', { value: String(i + 1), selected: Number(initialSearch.passengers) === i + 1 }, `${i + 1} hành khách`)
  ));

  const cabinSelect = el('select', {
    id: 'search-cabin',
    name: 'cabinClass',
    className: 'field__select',
  }, [
    el('option', { value: 'economy', selected: initialSearch.cabinClass !== 'business' }, 'Phổ thông (Economy)'),
    el('option', { value: 'business', selected: initialSearch.cabinClass === 'business' }, 'Thương gia (Business)'),
  ]);

  // Error containers
  const originError = el('span', { className: 'field__error', id: 'err-origin' });
  const destError = el('span', { className: 'field__error', id: 'err-dest' });
  const depDateError = el('span', { className: 'field__error', id: 'err-dep' });
  const returnDateError = el('span', { className: 'field__error', id: 'err-ret' });
  const formAlert = el('div', { className: 'search-form-error', role: 'alert', hidden: true });

  const returnField = el('div', { className: 'field', hidden: tripType !== 'round-trip' }, [
    el('label', { htmlFor: 'search-return-date', className: 'field__label' }, [
      'Ngày về ',
      el('span', { className: 'field__required' }, '*'),
    ]),
    returnDateInput,
    returnDateError,
  ]);

  const swapBtn = el('button', {
    type: 'button',
    className: 'icon-btn',
    ariaLabel: 'Hoán đổi điểm đi và điểm đến',
    title: 'Hoán đổi điểm đi và điểm đến',
  }, '⇄');

  swapBtn.addEventListener('click', () => {
    const prevOrigin = originSelect.value;
    originSelect.value = destSelect.value;
    destSelect.value = prevOrigin;
    clearErrors();
  });

  const searchGrid = el('div', {
    className: `search-grid ${tripType === 'one-way' ? 'search-grid--one-way' : ''}`,
  }, [
    el('div', { className: 'field' }, [
      el('label', { htmlFor: 'search-origin', className: 'field__label' }, [
        'Điểm đi ',
        el('span', { className: 'field__required' }, '*'),
      ]),
      originSelect,
      originError,
    ]),
    el('div', { className: 'swap-btn-wrap' }, [swapBtn]),
    el('div', { className: 'field' }, [
      el('label', { htmlFor: 'search-destination', className: 'field__label' }, [
        'Điểm đến ',
        el('span', { className: 'field__required' }, '*'),
      ]),
      destSelect,
      destError,
    ]),
    el('div', { className: 'field' }, [
      el('label', { htmlFor: 'search-departure-date', className: 'field__label' }, [
        'Ngày đi ',
        el('span', { className: 'field__required' }, '*'),
      ]),
      depDateInput,
      depDateError,
    ]),
    returnField,
  ]);

  function clearErrors() {
    originError.textContent = '';
    destError.textContent = '';
    depDateError.textContent = '';
    returnDateError.textContent = '';
    formAlert.textContent = '';
    formAlert.hidden = true;
    [originSelect, destSelect, depDateInput, returnDateInput].forEach((input) => {
      input.classList.remove('field__input--invalid', 'field__select--invalid');
    });
  }

  function updateTripTypeUI(nextType) {
    tripType = nextType;
    oneWayLabel.classList.toggle('trip-toggle__label--active', tripType === 'one-way');
    roundTripLabel.classList.toggle('trip-toggle__label--active', tripType === 'round-trip');
    returnField.hidden = tripType !== 'round-trip';
    searchGrid.classList.toggle('search-grid--one-way', tripType === 'one-way');
    if (tripType === 'round-trip' && returnDateInput.value < depDateInput.value) {
      returnDateInput.value = depDateInput.value;
    }
    clearErrors();
  }

  oneWayRadio.addEventListener('change', () => updateTripTypeUI('one-way'));
  roundTripRadio.addEventListener('change', () => updateTripTypeUI('round-trip'));

  depDateInput.addEventListener('change', () => {
    returnDateInput.min = depDateInput.value || todayIso;
    if (returnDateInput.value && depDateInput.value && returnDateInput.value < depDateInput.value) {
      returnDateInput.value = depDateInput.value;
    }
    clearErrors();
  });

  const searchForm = el('form', { className: 'search-panel', noValidate: true }, [
    el('div', { className: 'trip-toggle', role: 'radiogroup', ariaLabel: 'Loại hành trình' }, [
      oneWayLabel,
      roundTripLabel,
    ]),
    searchGrid,
    el('div', { className: 'search-bottom' }, [
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'search-passengers', className: 'field__label' }, 'Hành khách'),
        passengersSelect,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'search-cabin', className: 'field__label' }, 'Hạng dịch vụ'),
        cabinSelect,
      ]),
      el('div', { className: 'search-spacer' }),
      el('button', { type: 'submit', className: 'btn btn--primary' }, 'Tìm kiếm chuyến bay'),
    ]),
    formAlert,
  ]);

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    const values = {
      tripType,
      origin: originSelect.value,
      destination: destSelect.value,
      departureDate: depDateInput.value,
      returnDate: tripType === 'round-trip' ? returnDateInput.value : '',
      passengers: Number(passengersSelect.value),
      cabinClass: cabinSelect.value,
    };

    const { isValid, errors } = validateFlightSearch(values);
    if (!isValid) {
      if (errors.origin) {
        originError.textContent = errors.origin;
        originSelect.classList.add('field__select--invalid');
      }
      if (errors.destination) {
        destError.textContent = errors.destination;
        destSelect.classList.add('field__select--invalid');
      }
      if (errors.departureDate) {
        depDateError.textContent = errors.departureDate;
        depDateInput.classList.add('field__input--invalid');
      }
      if (errors.returnDate) {
        returnDateError.textContent = errors.returnDate;
        returnDateInput.classList.add('field__input--invalid');
      }
      formAlert.textContent = 'Vui lòng kiểm tra lại các trường thông tin tìm kiếm được đánh dấu.';
      formAlert.hidden = false;
      return;
    }

    store.setFlightSearch({
      ...values,
      active: true,
    });
    store.setFlightFilters({
      ...getDefaultFlightFilters(),
      tripType: values.tripType,
      cabinClass: values.cabinClass,
    });
    router.navigate('#/flights');
  });

  // --- Hero Section ---
  const heroSection = el('section', {
    className: 'hero',
    style: { backgroundImage: "url('./assets/images/hero-travel.jpg')" },
  }, [
    el('div', { className: 'container hero__content' }, [
      el('div', { className: 'hero__head' }, [
        el('span', { className: 'badge badge--demo' }, 'Nền tảng trải nghiệm • Dữ liệu minh họa'),
        el('h1', { className: 'hero__title' }, 'Khám phá hành trình của bạn'),
        el('p', { className: 'hero__subtitle' },
          'Tìm kiếm chuyến bay minh họa theo điểm đi, điểm đến, hạng dịch vụ và khám phá các tour du lịch trọn gói.'
        ),
      ]),
      searchForm,
    ]),
  ]);

  // --- Featured Tours Section (Exactly 8 cards) ---
  const toursSection = el('section', { className: 'section' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header' }, [
        el('div', {}, [
          el('h2', { className: 'section-title' }, 'Tour du lịch nổi bật'),
          el('p', { className: 'section-subtitle' },
            '8 hành trình gợi ý minh họa trong nước và quốc tế với lịch trình chi tiết từng ngày.'
          ),
        ]),
        el('a', { href: '#/tours', className: 'btn btn--secondary btn--sm' }, 'Xem tất cả tour →'),
      ]),
      featuredTours.length > 0
        ? el('div', { className: 'tour-grid-4' }, featuredTours.map((t) => createTourCard(t, { compact: true })))
        : el('div', { className: 'state-box' }, [
            el('p', { className: 'state-box__desc' }, 'Chưa có tour nổi bật trong dữ liệu.'),
          ]),
    ]),
  ]);

  // --- Partner Airlines Section ---
  const airlineCards = airlines.map((airline) => {
    const btn = el('button', {
      type: 'button',
      className: 'airline-card',
      ariaLabel: `Lọc chuyến bay theo hãng ${airline.name}`,
    }, [
      createSafeImage({
        src: airline.logo_url,
        alt: `Logo minh họa ${airline.name}`,
        className: 'airline-card__logo',
        lazy: true,
        fallbackSrc: './assets/logos/vietjet-brand.svg',
      }),
    ]);

    btn.addEventListener('click', () => {
      store.clearActiveFlightSearch();
      store.setFlightFilters({
        ...getDefaultFlightFilters(),
        airlineIds: [airline.id],
      });
      router.navigate(`#/flights?airline=${encodeURIComponent(airline.id)}`);
    });

    return btn;
  });

  const airlinesSection = el('section', { className: 'section section--white' }, [
    el('div', { className: 'container' }, [
      el('div', { className: 'section-header' }, [
        el('div', {}, [
          el('h2', { className: 'section-title' }, 'Hãng hàng không đối tác'),
          el('p', { className: 'section-subtitle' },
            'Logo minh họa phục vụ trải nghiệm lọc nhanh danh sách chuyến bay theo hãng.'
          ),
        ]),
        el('a', { href: '#/flights', className: 'btn btn--secondary btn--sm' }, 'Xem tất cả chuyến bay'),
      ]),
      el('div', { className: 'airline-grid' }, airlineCards),
    ]),
  ]);

  container.appendChild(heroSection);
  container.appendChild(toursSection);
  container.appendChild(airlinesSection);
}
