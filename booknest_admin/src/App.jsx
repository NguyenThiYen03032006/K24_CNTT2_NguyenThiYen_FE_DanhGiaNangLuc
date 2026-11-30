/**
 * App.jsx: Cấu hình định tuyến (Routing) chính của ứng dụng BookNest Admin.
 *
 * [GIẢI THÍCH CHO NGƯỜI MỚI HỌC REACT ROUTER 6]:
 * 1. Routes và Route:
 *    - <Routes> là vùng chứa để so khớp đường dẫn URL hiện tại của trình duyệt với danh sách các <Route>.
 *    - <Route path="..." element={<Component />} /> khai báo khi URL khớp với `path` thì render component tương ứng.
 *
 * 2. Navigate:
 *    - Dùng để chuyển hướng tự động. Ví dụ khi người dùng vào trang gốc `/`,
 *      ta dùng `<Navigate to="/products" replace />` để chuyển sang trang `/products` theo đúng yêu cầu đề bài.
 *
 * 3. Dynamic Route (:id):
 *    - Route `/products/:id/edit` là route động, phần `:id` sẽ được lấy ra bằng hook `useParams()` bên trong component con.
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';

export default function App() {
  return (
    <Routes>
      {/* 1. Tự động chuyển hướng từ trang chủ '/' sang '/products' */}
      <Route path="/" element={<Navigate to="/products" replace />} />

      {/* 2. Danh sách sản phẩm (Mục 4.1, 4.2, 4.3) */}
      <Route path="/products" element={<ProductListPage />} />

      {/* 3. Form thêm mới sản phẩm */}
      <Route path="/products/new" element={<ProductFormPage />} />

      {/* 4. Form sửa sản phẩm theo id */}
      <Route path="/products/:id/edit" element={<ProductFormPage />} />

      {/* 5. Mọi đường dẫn không hợp lệ đều chuyển về trang danh sách sản phẩm */}
      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  );
}
