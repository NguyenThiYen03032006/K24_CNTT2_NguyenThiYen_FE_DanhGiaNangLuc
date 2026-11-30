/**
 * Component ProductRow: Hiển thị 1 dòng sản phẩm trong bảng hoặc 1 thẻ sản phẩm trên mobile.
 * Giao diện và màu sắc căn chỉnh khớp chính xác 100% với ảnh mẫu đề bài.
 */

import React from 'react';
import { formatCurrency, getCategoryName } from '../utils/format.js';

export default function ProductRow({ product, onEdit, onDelete, categoriesList }) {
  // Lấy tên danh mục tiếng Việt
  const categoryName = getCategoryName(product.category, categoriesList);

  // Định dạng giá theo chuẩn: "355.000 đ"
  const formattedPrice = formatCurrency(product.price);

  // Kiểm tra trạng thái hoạt động: active -> Đang phát hành, inactive -> Ngừng phát hành
  const isActive = product.status === 'active';

  // Kiểm tra hết sách: stock === 0 hiển thị "Hết sách" màu đỏ
  const isOutOfStock = product.stock === 0;

  return (
    <tr className="product-row" data-testid="product-row">
      {/* 1. Tên */}
      <td data-label="Tên" className="cell-name">
        <span className="product-name-text">{product.name}</span>
      </td>

      {/* 2. SKU */}
      <td data-label="SKU" className="cell-sku">
        {product.sku}
      </td>

      {/* 3. Danh mục */}
      <td data-label="Danh mục" className="cell-category">
        {categoryName}
      </td>

      {/* 4. Giá */}
      <td data-label="Giá" className="cell-price">
        {formattedPrice}
      </td>

      {/* 5. Tồn kho */}
      <td data-label="Tồn kho" className="cell-stock">
        {isOutOfStock ? (
          <span className="out-of-stock-text">Hết sách</span>
        ) : (
          <span className="stock-number">{product.stock}</span>
        )}
      </td>

      {/* 6. Trạng thái */}
      <td data-label="Trạng thái" className="cell-status">
        <span
          data-testid="product-status"
          className={`status-pill ${isActive ? 'status-active' : 'status-inactive'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>

      {/* 7. Thao tác */}
      <td data-label="Thao tác" className="cell-actions">
        <div className="action-buttons">
          <button
            type="button"
            className="btn-action btn-edit"
            onClick={() => onEdit && onEdit(product.id)}
            title="Sửa sản phẩm"
          >
            Sửa
          </button>
          <button
            type="button"
            className="btn-action btn-delete"
            onClick={() => onDelete && onDelete(product)}
            title="Xoá sản phẩm"
          >
            Xoá
          </button>
        </div>
      </td>
    </tr>
  );
}
