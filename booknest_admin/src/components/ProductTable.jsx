/**
 * Component ProductTable: Hiển thị bảng danh sách sản phẩm theo đề bài Mục 4.1.
 * Khớp chính xác thiết kế và thứ tự theo ảnh mẫu giao diện.
 */

import React from 'react';
import ProductRow from './ProductRow.jsx';

export default function ProductTable({ products = [], onEdit, onDelete, categoriesList }) {
  // Sắp xếp sản phẩm theo thời gian tạo mới nhất (hoặc id giảm dần) để sản phẩm mới luôn lên đầu
  // Khớp chính xác thứ tự hiển thị trong ảnh mẫu đề bài (KN-00008 lên đầu, VH-00001 ở cuối)
  const sortedProducts = React.useMemo(() => {
    return [...products].sort((a, b) => {
      if (b.createdAt && a.createdAt) {
        return b.createdAt.localeCompare(a.createdAt);
      }
      return (b.id || 0) - (a.id || 0);
    });
  }, [products]);

  return (
    <div className="table-responsive">
      <table className="product-table" data-testid="product-table">
        <thead>
          <tr>
            <th scope="col">Tên</th>
            <th scope="col">SKU</th>
            <th scope="col">Danh mục</th>
            <th scope="col">Giá</th>
            <th scope="col">Tồn kho</th>
            <th scope="col">Trạng thái</th>
            <th scope="col">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {sortedProducts.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              onEdit={onEdit}
              onDelete={onDelete}
              categoriesList={categoriesList}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
