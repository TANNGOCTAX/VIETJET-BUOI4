import { el, clearElement } from '../utils/dom.js';
import { cartService } from '../services/cartService.js';
import { registrationRepository } from '../repositories/registrationRepository.js';
import { emailService } from '../services/emailService.js';
import { validateRegistrationForm } from '../utils/validation.js';
import { formatVnd, generateDemoId } from '../utils/format.js';
import { showToast } from '../components/toast.js';
import { openConfirmModal } from '../components/confirmModal.js';

export function renderCartPage(container) {
  clearElement(container);

  const pageRoot = el('section', { className: 'container section section--tight' });
  container.appendChild(pageRoot);

  let latestConfirmation = null;

  const unsubscribe = cartService.subscribe(() => {
    if (!latestConfirmation) {
      renderView();
    }
  });

  function renderItemRow(item) {
    const minusBtn = el('button', {
      type: 'button',
      className: 'qty-control__btn',
      ariaLabel: `Giảm số lượng ${item.title}`,
      disabled: item.quantity <= 1,
    }, '−');
    const plusBtn = el('button', {
      type: 'button',
      className: 'qty-control__btn',
      ariaLabel: `Tăng số lượng ${item.title}`,
      disabled: item.quantity >= 20,
    }, '+');

    minusBtn.addEventListener('click', () => {
      cartService.updateQuantity(item.key, item.quantity - 1);
    });
    plusBtn.addEventListener('click', () => {
      cartService.updateQuantity(item.key, item.quantity + 1);
    });

    const removeBtn = el('button', {
      type: 'button',
      className: 'btn btn--danger-outline btn--sm',
      ariaLabel: `Xóa ${item.title} khỏi giỏ hàng`,
    }, 'Xóa');

    removeBtn.addEventListener('click', () => {
      cartService.removeItem(item.key);
      showToast(`Đã xóa "${item.title}" khỏi giỏ hàng.`, 'info');
    });

    const lineTotal = Math.round(item.unitPriceVnd) * item.quantity;

    return el('div', { className: 'cart-item' }, [
      el('div', { className: 'cart-item__main' }, [
        el('div', { className: 'cart-item__title' }, item.title),
        el('div', { className: 'cart-item__meta' }, item.subtitle),
        el('div', { className: 'cart-item__meta' }, `${item.dateLabel} • ${item.optionLabel}`),
        el('div', { className: 'cart-item__meta' }, `Đơn giá: ${formatVnd(item.unitPriceVnd)}`),
      ]),
      el('div', { className: 'cart-item__right' }, [
        el('div', { className: 'cart-item__price' }, formatVnd(lineTotal)),
        el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
          el('div', { className: 'qty-control' }, [
            minusBtn,
            el('span', { className: 'qty-control__value' }, String(item.quantity)),
            plusBtn,
          ]),
          removeBtn,
        ]),
      ]),
    ]);
  }

  function renderConfirmationView(confirmation) {
    const { registration, emailResult } = confirmation;

    const newBookingBtn = el('button', {
      type: 'button',
      className: 'btn btn--secondary',
    }, 'Quay lại giỏ hàng');
    newBookingBtn.addEventListener('click', () => {
      latestConfirmation = null;
      renderView();
    });

    const itemRows = (registration.items || []).map((item) =>
      el('div', { className: 'fare-card__row' }, [
        el('div', {}, [
          el('strong', {}, item.item_name),
          el('div', { className: 'field__hint' }, `${item.item_details} • SL: ${item.quantity}`),
        ]),
        el('strong', { style: { whiteSpace: 'nowrap' } }, formatVnd(item.unit_price_vnd * item.quantity)),
      ])
    );

    const statusBannerClass = emailResult.sent ? 'notice-banner--success' : 'notice-banner--info';

    pageRoot.appendChild(
      el('div', { className: 'card', style: { padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' } }, [
        el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' } }, [
          el('div', {}, [
            el('span', { className: 'badge badge--success' }, 'Đăng ký demo thành công'),
            el('h1', { className: 'section-title', style: { marginTop: '8px' } },
              `Mã đăng ký: ${registration.id}`
            ),
          ]),
          el(
            'span',
            { className: registration.synced_to_supabase ? 'badge badge--success' : 'badge badge--demo' },
            registration.synced_to_supabase ? 'Đã lưu lên Supabase' : 'Lưu cục bộ trên trình duyệt'
          ),
        ]),

        el('div', { className: `notice-banner ${statusBannerClass}`, role: 'status' }, [
          el('div', {}, [
            el('strong', {}, emailResult.sent ? 'Trạng thái email: Đã gửi' : 'Trạng thái email: Chưa gửi tự động'),
            el('p', { style: { marginTop: '4px' } }, emailResult.message),
          ]),
        ]),

        el('div', { className: 'include-grid' }, [
          el('div', {}, [
            el('h2', { style: { fontSize: '1rem', fontWeight: '700', marginBottom: '10px' } }, 'Thông tin khách hàng'),
            el('div', { className: 'fare-card__list' }, [
              el('div', { className: 'fare-card__row' }, [el('span', {}, 'Họ và tên'), el('strong', {}, registration.customer_name)]),
              el('div', { className: 'fare-card__row' }, [el('span', {}, 'Email'), el('strong', {}, registration.customer_email)]),
              el('div', { className: 'fare-card__row' }, [el('span', {}, 'Số điện thoại'), el('strong', {}, registration.customer_phone)]),
              el('div', { className: 'fare-card__row' }, [el('span', {}, 'Ghi chú'), el('span', {}, registration.note || '(Không có)')]),
            ]),
          ]),
          el('div', {}, [
            el('h2', { style: { fontSize: '1rem', fontWeight: '700', marginBottom: '10px' } }, 'Dịch vụ đã đăng ký'),
            el('div', { className: 'fare-card__list' }, [
              ...itemRows,
              el('div', { className: 'summary-row summary-row--total' }, [
                el('span', {}, 'Tổng tạm tính'),
                el('span', { style: { color: 'var(--color-primary)' } }, formatVnd(registration.total_vnd)),
              ]),
            ]),
          ]),
        ]),

        el('div', {}, [
          el('h2', { style: { fontSize: '1rem', fontWeight: '700', marginBottom: '8px' } },
            'Nội dung email xác nhận dự kiến'
          ),
          el('p', { className: 'field__hint', style: { marginBottom: '10px' } },
            `Người nhận: ${emailResult.preview.to} • Người gửi cấu hình dự kiến (khi có backend): ${emailResult.preview.plannedFrom}. Lưu ý: nút "Mở ứng dụng email" sử dụng mailto: và không tự gửi email.`
          ),
          el('pre', { className: 'email-preview' }, `Tiêu đề: ${emailResult.preview.subject}\n\n${emailResult.preview.body}`),
          el('div', { style: { marginTop: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap' } }, [
            el('a', {
              href: emailResult.mailtoUrl,
              className: 'btn btn--primary',
            }, 'Mở ứng dụng email (mailto:)'),
            el('a', { href: '#/', className: 'btn btn--secondary' }, 'Về trang chủ'),
            newBookingBtn,
          ]),
        ]),
      ])
    );
  }

  function renderLocalHistory() {
    const history = registrationRepository.getAllRegistrations();
    if (!history || history.length === 0) return null;

    const rows = history.map((reg) =>
      el('div', { className: 'fare-card__row', style: { alignItems: 'center' } }, [
        el('div', {}, [
          el('strong', {}, `${reg.id} — ${reg.customer_name}`),
          el('div', { className: 'field__hint' },
            `${new Date(reg.created_at).toLocaleString('vi-VN')} • ${(reg.items || []).length} mục • Email: ${reg.email_status === 'sent' ? 'Đã gửi' : 'Chưa gửi tự động'}`
          ),
        ]),
        el('strong', { style: { color: 'var(--color-primary)', whiteSpace: 'nowrap' } }, formatVnd(reg.total_vnd)),
      ])
    );

    return el('section', { className: 'detail-section' }, [
      el('details', {}, [
        el('summary', { style: { fontWeight: '700', cursor: 'pointer' } },
          `Lịch sử đăng ký demo đã lưu cục bộ trên trình duyệt (${history.length})`
        ),
        el('p', { className: 'field__hint', style: { margin: '8px 0 12px' } },
          'Các bản ghi này được lưu trong SQLite WASM / IndexedDB của trình duyệt bạn và vẫn còn sau khi tải lại trang.'
        ),
        el('div', { className: 'fare-card__list' }, rows),
      ]),
    ]);
  }

  function renderView() {
    clearElement(pageRoot);

    pageRoot.appendChild(
      el('div', { className: 'section-header', style: { marginBottom: '20px' } }, [
        el('div', {}, [
          el('h1', { className: 'section-title' }, 'Giỏ hàng & Đăng ký'),
          el('p', { className: 'section-subtitle' },
            'Quản lý chuyến bay, tour du lịch đã chọn và gửi đăng ký thông tin demo.'
          ),
        ]),
        el('span', { className: 'badge badge--demo' }, 'Không thu thập thông tin thẻ thanh toán'),
      ])
    );

    if (latestConfirmation) {
      renderConfirmationView(latestConfirmation);
      const historyBlock = renderLocalHistory();
      if (historyBlock) pageRoot.appendChild(historyBlock);
      return;
    }

    const snapshot = cartService.getSnapshot();
    const flightItems = snapshot.items.filter((i) => i.itemType === 'flight');
    const tourItems = snapshot.items.filter((i) => i.itemType === 'tour');

    if (snapshot.items.length === 0) {
      pageRoot.appendChild(
        el('div', { className: 'state-box' }, [
          el('div', { className: 'state-box__icon', 'aria-hidden': 'true' }, '🛒'),
          el('h2', { className: 'state-box__title' }, 'Giỏ hàng của bạn đang trống'),
          el('p', { className: 'state-box__desc' },
            'Hãy tìm kiếm chuyến bay hoặc khám phá các tour du lịch minh họa rồi thêm vào giỏ hàng để tiến hành đăng ký.'
          ),
          el('div', { className: 'state-box__actions' }, [
            el('a', { href: '#/flights', className: 'btn btn--primary' }, 'Tìm chuyến bay'),
            el('a', { href: '#/tours', className: 'btn btn--secondary' }, 'Xem tour du lịch'),
          ]),
        ])
      );

      const historyBlock = renderLocalHistory();
      if (historyBlock) pageRoot.appendChild(historyBlock);
      return;
    }

    // Left column: Grouped items
    const clearAllBtn = el('button', {
      type: 'button',
      className: 'btn btn--danger-outline btn--sm',
    }, 'Xóa toàn bộ giỏ hàng');

    clearAllBtn.addEventListener('click', async () => {
      const confirmed = await openConfirmModal({
        title: 'Xóa toàn bộ giỏ hàng?',
        message: 'Tất cả chuyến bay và tour đang chọn trong giỏ hàng sẽ bị xóa. Bạn có muốn tiếp tục?',
        confirmLabel: 'Xóa tất cả',
        cancelLabel: 'Giữ lại',
        danger: true,
      });
      if (confirmed) {
        cartService.clearCart();
        showToast('Đã xóa toàn bộ giỏ hàng.', 'info');
      }
    });

    const leftColChildren = [
      el('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          marginBottom: '14px',
          flexWrap: 'wrap',
        },
      }, [
        el('strong', {}, `Tổng số mục đã chọn: ${snapshot.totalCount}`),
        clearAllBtn,
      ]),
    ];

    if (flightItems.length > 0) {
      leftColChildren.push(
        el('div', { className: 'cart-group' }, [
          el('h2', { className: 'cart-group__title' }, `Chuyến bay (${flightItems.length})`),
          ...flightItems.map(renderItemRow),
        ])
      );
    }

    if (tourItems.length > 0) {
      leftColChildren.push(
        el('div', { className: 'cart-group' }, [
          el('h2', { className: 'cart-group__title' }, `Tour du lịch (${tourItems.length})`),
          ...tourItems.map(renderItemRow),
        ])
      );
    }

    // Right column: Summary + Customer Form
    const nameInput = el('input', {
      id: 'reg-name',
      name: 'customerName',
      type: 'text',
      className: 'field__input',
      placeholder: 'Ví dụ: Nguyễn Văn An',
      autocomplete: 'name',
      required: true,
    });
    const emailInput = el('input', {
      id: 'reg-email',
      name: 'customerEmail',
      type: 'email',
      className: 'field__input',
      placeholder: 'Ví dụ: khachhang@example.com',
      autocomplete: 'email',
      required: true,
    });
    const phoneInput = el('input', {
      id: 'reg-phone',
      name: 'customerPhone',
      type: 'tel',
      className: 'field__input',
      placeholder: 'Ví dụ: +84 912 345 678',
      autocomplete: 'tel',
      required: true,
    });
    const noteInput = el('textarea', {
      id: 'reg-note',
      name: 'note',
      className: 'field__textarea',
      placeholder: 'Yêu cầu bổ sung về suất ăn, ghế ngồi hoặc lịch trình (tùy chọn)',
    });
    const termsCheckbox = el('input', {
      id: 'reg-terms',
      name: 'acceptTerms',
      type: 'checkbox',
    });

    const errName = el('span', { className: 'field__error' });
    const errEmail = el('span', { className: 'field__error' });
    const errPhone = el('span', { className: 'field__error' });
    const errTerms = el('span', { className: 'field__error' });
    const submitBtn = el('button', { type: 'submit', className: 'btn btn--primary btn--full' }, 'Đăng ký thông tin');

    const regForm = el('form', { className: 'checkout-card', noValidate: true }, [
      el('h2', { style: { fontSize: '1.125rem', fontWeight: '700' } }, 'Tóm tắt & Thông tin đăng ký'),

      el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } }, [
        el('div', { className: 'summary-row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Chuyến bay'),
          el('span', {}, `${flightItems.reduce((s, i) => s + i.quantity, 0)} vé`),
        ]),
        el('div', { className: 'summary-row' }, [
          el('span', { style: { color: 'var(--color-text-muted)' } }, 'Tour du lịch'),
          el('span', {}, `${tourItems.reduce((s, i) => s + i.quantity, 0)} suất`),
        ]),
        el('div', { className: 'summary-row summary-row--total' }, [
          el('span', {}, 'Tổng tạm tính'),
          el('span', { style: { color: 'var(--color-primary)' } }, formatVnd(snapshot.totalVnd)),
        ]),
      ]),

      el('div', { className: 'notice-banner notice-banner--demo' },
        'Phiên bản demo chỉ lưu đăng ký cục bộ trên thiết bị của bạn và không yêu cầu thông tin thẻ ngân hàng.'
      ),

      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'reg-name', className: 'field__label' }, ['Họ và tên ', el('span', { className: 'field__required' }, '*')]),
        nameInput,
        errName,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'reg-email', className: 'field__label' }, ['Email ', el('span', { className: 'field__required' }, '*')]),
        emailInput,
        errEmail,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'reg-phone', className: 'field__label' }, ['Số điện thoại ', el('span', { className: 'field__required' }, '*')]),
        phoneInput,
        errPhone,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'reg-note', className: 'field__label' }, 'Ghi chú (tùy chọn)'),
        noteInput,
      ]),
      el('div', { className: 'field' }, [
        el('label', { htmlFor: 'reg-terms', className: 'check-option', style: { alignItems: 'flex-start' } }, [
          termsCheckbox,
          el('span', { style: { fontSize: '0.8125rem' } },
            'Tôi hiểu đây là bản demo trải nghiệm, dữ liệu đăng ký được lưu cục bộ trên trình duyệt và không phát sinh đặt chỗ thật.'
          ),
        ]),
        errTerms,
      ]),

      submitBtn,
    ]);

    regForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      errName.textContent = '';
      errEmail.textContent = '';
      errPhone.textContent = '';
      errTerms.textContent = '';
      [nameInput, emailInput, phoneInput].forEach((i) => i.classList.remove('field__input--invalid'));

      const liveCart = cartService.getSnapshot();
      const formValues = {
        customerName: nameInput.value,
        customerEmail: emailInput.value,
        customerPhone: phoneInput.value,
        note: noteInput.value,
        acceptTerms: termsCheckbox.checked,
      };

      const { isValid, errors } = validateRegistrationForm(formValues, liveCart.items.length);
      if (!isValid) {
        if (errors.customerName) {
          errName.textContent = errors.customerName;
          nameInput.classList.add('field__input--invalid');
        }
        if (errors.customerEmail) {
          errEmail.textContent = errors.customerEmail;
          emailInput.classList.add('field__input--invalid');
        }
        if (errors.customerPhone) {
          errPhone.textContent = errors.customerPhone;
          phoneInput.classList.add('field__input--invalid');
        }
        if (errors.acceptTerms) {
          errTerms.textContent = errors.acceptTerms;
        }
        if (errors.cart) {
          showToast(errors.cart, 'error');
        }
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang ghi nhận đăng ký...';

      try {
        const regId = generateDemoId('VJ-DEMO');
        const createdAt = new Date().toISOString();

        const savedReg = await registrationRepository.createRegistration({
          id: regId,
          customerName: formValues.customerName,
          customerEmail: formValues.customerEmail,
          customerPhone: formValues.customerPhone,
          note: formValues.note,
          items: liveCart.items,
          createdAt,
          emailStatus: emailService.isConfigured() ? 'pending' : 'not_configured',
        });

        const emailResult = await emailService.sendRegistrationConfirmation(savedReg);

        latestConfirmation = {
          registration: savedReg,
          emailResult,
        };

        cartService.clearCart();
        showToast(`Đã ghi nhận đăng ký demo ${savedReg.id}!`, 'success');
        renderView();
      } catch (err) {
        console.error('[Cart] Registration failed:', err);
        showToast('Không thể lưu đăng ký cục bộ. Vui lòng thử lại.', 'error');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Đăng ký thông tin';
      }
    });

    pageRoot.appendChild(
      el('div', { className: 'cart-layout' }, [
        el('div', {}, leftColChildren),
        regForm,
      ])
    );

    const historyBlock = renderLocalHistory();
    if (historyBlock) pageRoot.appendChild(historyBlock);
  }

  renderView();

  return () => {
    unsubscribe();
  };
}
