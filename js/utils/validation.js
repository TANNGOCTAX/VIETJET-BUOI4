/**
 * Client-side form validation helpers.
 * Note: Client validation improves UX and does not replace server-side validation in production.
 */

import { getTodayIsoDate } from './dates.js';

export function validateFlightSearch(values) {
  const errors = {};
  const today = getTodayIsoDate();

  if (!values.origin) {
    errors.origin = 'Vui lòng chọn điểm đi.';
  }

  if (!values.destination) {
    errors.destination = 'Vui lòng chọn điểm đến.';
  }

  if (values.origin && values.destination && values.origin === values.destination) {
    errors.destination = 'Điểm đến không được trùng với điểm đi.';
  }

  if (!values.departureDate) {
    errors.departureDate = 'Vui lòng chọn ngày đi.';
  } else if (values.departureDate < today) {
    errors.departureDate = 'Ngày đi không được ở trong quá khứ.';
  }

  if (values.tripType === 'round-trip') {
    if (!values.returnDate) {
      errors.returnDate = 'Vui lòng chọn ngày về cho vé khứ hồi.';
    } else if (values.departureDate && values.returnDate < values.departureDate) {
      errors.returnDate = 'Ngày về phải bằng hoặc sau ngày đi.';
    }
  }

  const passengers = Number(values.passengers);
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 9) {
    errors.passengers = 'Số hành khách phải từ 1 đến 9.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegistrationForm(values, cartItemCount) {
  const errors = {};

  if (!cartItemCount || cartItemCount <= 0) {
    errors.cart = 'Giỏ hàng đang trống. Vui lòng chọn ít nhất một chuyến bay hoặc tour.';
  }

  const name = (values.customerName || '').trim();
  if (!name) {
    errors.customerName = 'Vui lòng nhập họ và tên.';
  } else if (name.length < 2) {
    errors.customerName = 'Họ và tên cần ít nhất 2 ký tự.';
  }

  const email = (values.customerEmail || '').trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.customerEmail = 'Vui lòng nhập địa chỉ email.';
  } else if (!emailRegex.test(email)) {
    errors.customerEmail = 'Định dạng email không hợp lệ.';
  }

  const phone = (values.customerPhone || '').trim();
  const allowedCharsRegex = /^[+\d\s\-()]+$/;
  const digitsOnly = phone.replace(/\D/g, '');
  if (!phone) {
    errors.customerPhone = 'Vui lòng nhập số điện thoại.';
  } else if (!allowedCharsRegex.test(phone) || digitsOnly.length < 8 || digitsOnly.length > 15) {
    errors.customerPhone = 'Số điện thoại cần từ 8–15 chữ số (có thể chứa +, khoảng trắng hoặc dấu gạch).';
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'Vui lòng xác nhận đồng ý với điều khoản bản demo.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
