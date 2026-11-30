/**
 * File chứa các hàm tiện ích định dạng dữ liệu (Utils)
 * Giúp chuẩn hóa việc hiển thị tiền tệ, tên danh mục trên toàn bộ ứng dụng.
 */

import { categoryNames as defaultCategoryNames } from '../data/sample.js';

/**
 * Định dạng số thành chuỗi tiền tệ Việt Nam giống ảnh mẫu đề bài.
 * Ví dụ: 135000 -> "135.000 đ"
 * @param {number|string} price - Số tiền cần định dạng
 * @returns {string} Chuỗi tiền tệ đã định dạng
 */
export function formatCurrency(price) {
  const num = Number(price) || 0;
  // Intl.NumberFormat('vi-VN') giúp định dạng dấu chấm ngăn cách hàng nghìn theo chuẩn Việt Nam
  return `${new Intl.NumberFormat('vi-VN').format(num)} đ`;
}

/**
 * Lấy tên hiển thị tiếng Việt của danh mục từ category ID.
 * Ví dụ: 'novel' -> 'Văn học'
 * @param {string} categoryId - Mã định danh của danh mục
 * @param {Array<{id: string, name: string}>} [categoriesList] - Danh sách danh mục từ API (nếu có)
 * @returns {string} Tên tiếng Việt của danh mục
 */
export function getCategoryName(categoryId, categoriesList) {
  if (Array.isArray(categoriesList) && categoriesList.length > 0) {
    const found = categoriesList.find((c) => c.id === categoryId);
    if (found) return found.name;
  }
  return defaultCategoryNames[categoryId] || categoryId || 'Không xác định';
}
