/**
 * Component Header: Phần đầu trang ứng dụng BookNest Admin
 * Chứa logo thương hiệu và tên ứng dụng theo yêu cầu đề bài.
 */

import React from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="app-header">
      <div className="header-inner">
        <Link to="/products" className="header-brand" title="Trang chủ BookNest Admin">
          <span className="brand-title">BookNest Admin</span>
        </Link>
      </div>
    </header>
  );
}
