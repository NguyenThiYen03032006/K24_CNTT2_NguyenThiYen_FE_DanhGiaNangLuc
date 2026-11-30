/**
 * Component ConfirmDialog: Hộp thoại xác nhận thao tác (Modal tự xây dựng)
 *
 * [NGUYÊN TẮC QUAN TRỌNG]:
 * Đề thi nghiêm cấm sử dụng `window.confirm` hoặc `window.alert`.
 * Do đó, ta phải xây dựng một component dialog riêng biệt bằng React.
 *
 * Các data-testid bắt buộc:
 * - data-testid="confirm-dialog"
 * - data-testid="confirm-yes"
 * - data-testid="confirm-no"
 */

import React from 'react';

export default function ConfirmDialog({
  isOpen,
  title = 'Xác nhận xóa',
  message = 'Bạn có chắc chắn muốn xóa sản phẩm này không? Thao tác này không thể hoàn tác.',
  onConfirm,
  onCancel,
  loading = false,
}) {
  if (!isOpen) return null;

  return (
    <div className="dialog-overlay" role="presentation">
      <div
        className="dialog-box"
        data-testid="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
      >
        <div className="dialog-header">
          <span className="dialog-warning-icon">⚠️</span>
          <h3 id="dialog-title" className="dialog-title">
            {title}
          </h3>
        </div>

        <div className="dialog-body">
          <p className="dialog-message">{message}</p>
        </div>

        <div className="dialog-footer">
          <button
            type="button"
            className="btn btn-secondary"
            data-testid="confirm-no"
            onClick={onCancel}
            disabled={loading}
          >
            Hủy
          </button>
          <button
            type="button"
            className="btn btn-danger-solid"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? 'Đang xóa...' : 'Đồng ý xóa'}
          </button>
        </div>
      </div>
    </div>
  );
}
