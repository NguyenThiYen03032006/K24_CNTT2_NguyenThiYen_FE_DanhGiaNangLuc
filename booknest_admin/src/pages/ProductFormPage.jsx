/**
 * Trang Thêm mới / Sửa thông tin sản phẩm (ProductFormPage)
 */

import React from 'react';
import Header from '../components/Header.jsx';
import ProductForm from '../components/ProductForm.jsx';

export default function ProductFormPage() {
  return (
    <div className="app-layout">
      <Header />
      <main className="main-content">
        <div className="page-container">
          <ProductForm />
        </div>
      </main>
    </div>
  );
}
