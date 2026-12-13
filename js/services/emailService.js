/**
 * Email service abstraction.
 *
 * Security & architecture notice:
 * - Frontend-only apps MUST NOT embed Gmail passwords, OAuth refresh tokens, or private API keys.
 * - Default mode is `not_configured`: builds the confirmation email preview and provides a `mailto:`
 *   link for manual sending in the user's local email client.
 * - Never claims an email was sent automatically unless an authenticated backend/serverless endpoint
 *   is configured and returns a verified success response.
 */

import { formatVnd } from '../utils/format.js';

const EMAIL_CONFIG = {
  // Set to a verified HTTPS backend/serverless endpoint in production to enable automatic sending.
  endpointUrl: null,
  plannedSenderAddress: 'nvhai061993@gmail.com',
};

export const emailService = {
  isConfigured() {
    return Boolean(EMAIL_CONFIG.endpointUrl);
  },

  getPlannedSender() {
    return EMAIL_CONFIG.plannedSenderAddress;
  },

  buildRegistrationEmail(registration) {
    const subject = `[Vietjet Demo] Xác nhận ghi nhận đăng ký ${registration.id}`;

    const itemLines = (registration.items || []).map((item, idx) => {
      const lineTotal = formatVnd(item.unit_price_vnd * item.quantity);
      const typeLabel = item.item_type === 'flight' ? 'Chuyến bay' : 'Tour du lịch';
      return `${idx + 1}. [${typeLabel}] ${item.item_name}\n   Chi tiết: ${item.item_details}\n   Số lượng: ${item.quantity} x ${formatVnd(item.unit_price_vnd)} = ${lineTotal}`;
    });

    const bodyLines = [
      `Xin chào ${registration.customer_name},`,
      '',
      'Đây là nội dung email xác nhận minh họa từ website Vietjet (Bản demo).',
      `Mã đăng ký demo: ${registration.id}`,
      `Thời gian ghi nhận: ${new Date(registration.created_at).toLocaleString('vi-VN')}`,
      '',
      '--- THÔNG TIN KHÁCH HÀNG ---',
      `Họ và tên: ${registration.customer_name}`,
      `Email: ${registration.customer_email}`,
      `Số điện thoại: ${registration.customer_phone}`,
      registration.note ? `Ghi chú: ${registration.note}` : 'Ghi chú: (Không có)',
      '',
      '--- DANH SÁCH ĐĂNG KÝ MINH HỌA ---',
      ...itemLines,
      '',
      `TỔNG TẠM TÍNH: ${formatVnd(registration.total_vnd)}`,
      '',
      'Lưu ý: Đây là bản demo trải nghiệm. Chưa phát sinh thanh toán hay giữ chỗ thật với hãng hàng không.',
      `Người gửi cấu hình dự kiến khi triển khai backend: ${EMAIL_CONFIG.plannedSenderAddress}`,
    ];

    return {
      to: registration.customer_email,
      plannedFrom: EMAIL_CONFIG.plannedSenderAddress,
      subject,
      body: bodyLines.join('\n'),
    };
  },

  buildMailtoUrl(registration) {
    const email = this.buildRegistrationEmail(registration);
    const params = new URLSearchParams({
      subject: email.subject,
      body: email.body,
    });
    return `mailto:${encodeURIComponent(email.to)}?${params.toString().replace(/\+/g, '%20')}`;
  },

  async sendRegistrationConfirmation(registration) {
    const preview = this.buildRegistrationEmail(registration);
    const mailtoUrl = this.buildMailtoUrl(registration);

    if (!this.isConfigured()) {
      return {
        status: 'not_configured',
        sent: false,
        message:
          'Đăng ký demo đã được ghi nhận trên thiết bị; email chưa được gửi tự động vì chưa cấu hình dịch vụ gửi email phía server.',
        preview,
        mailtoUrl,
      };
    }

    try {
      const response = await fetch(EMAIL_CONFIG.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          registrationId: registration.id,
          to: registration.customer_email,
          subject: preview.subject,
          body: preview.body,
        }),
      });

      if (!response.ok) {
        throw new Error(`Email endpoint error (${response.status})`);
      }

      return {
        status: 'sent',
        sent: true,
        message: 'Email xác nhận đã được gửi thành công qua dịch vụ email cấu hình.',
        preview,
        mailtoUrl,
      };
    } catch (err) {
      return {
        status: 'failed',
        sent: false,
        message: `Không thể gửi email tự động (${err.message}). Bạn có thể dùng nút mở ứng dụng email bên dưới.`,
        preview,
        mailtoUrl,
      };
    }
  },
};
