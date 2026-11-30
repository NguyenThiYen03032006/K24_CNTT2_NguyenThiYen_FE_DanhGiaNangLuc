/**
 * Trang Danh sách sản phẩm (ProductListPage)
 * Đáp ứng đầy đủ toàn bộ yêu cầu Mục 4.1, 4.2 và 4.3.
 *
 * [GIẢI THÍCH CHI TIẾT CHO NGƯỜI MỚI HỌC REACT]:
 * 1. useSearchParams dùng để làm gì?
 *    Là hook của React Router giúp đọc và ghi các tham số truy vấn (query parameters) trên thanh địa chỉ URL.
 *    Ví dụ: /products?q=truyen&category=comic&page=2
 *    Giúp người dùng có thể copy đường link chia sẻ, refresh trang hoặc dùng nút Back/Forward của trình duyệt mà không mất trạng thái lọc.
 *
 * 2. Debounce 500ms là gì và tại sao cần dùng?
 *    Khi người dùng gõ chữ vào ô tìm kiếm, sự kiện gõ diễn ra liên tục từng mili-giây.
 *    Nếu mỗi lần gõ đều gọi API ngay lập tức sẽ làm quá tải server và gây lỗi race condition.
 *    Debounce giúp trì hoãn việc gọi API / cập nhật URL cho đến khi người dùng ngừng gõ đủ 500ms.
 *
 * 3. Loading, Error, Empty State, Pagination là gì?
 *    - Loading: Trạng thái hiển thị vòng xoay chờ khi đang fetch dữ liệu từ API.
 *    - Error: Trạng thái hiển thị thông báo lỗi khi API lỗi (ví dụ 500), kèm nút "Thử lại".
 *    - Empty State: Trạng thái hiển thị khi không tìm thấy sản phẩm nào khớp bộ lọc.
 *    - Pagination: Bộ điều khiển phân trang (trang trước, trang sau, trang hiện tại).
 */

import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import Header from '../components/Header.jsx';
import ProductTable from '../components/ProductTable.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Toast from '../components/Toast.jsx';
import useProductSearch from '../hooks/useProductSearch.js';
import api from '../api/axiosClient.js';

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Đọc các giá trị lọc và trang hiện tại từ URL query parameters
  const queryQ = searchParams.get('q') || '';
  const queryCategory = searchParams.get('category') || '';
  const queryStatus = searchParams.get('status') || '';
  const queryPageRaw = parseInt(searchParams.get('page') || '1', 10);
  const queryPage = !isNaN(queryPageRaw) && queryPageRaw >= 1 ? queryPageRaw : 1;

  // 2. State cục bộ cho ô tìm kiếm (để áp dụng Debounce 500ms)
  const [searchInput, setSearchInput] = useState(queryQ);

  // Đồng bộ ô search input khi URL thay đổi từ bên ngoài (ví dụ người dùng bấm Back/Forward)
  useEffect(() => {
    setSearchInput(queryQ);
  }, [queryQ]);

  // 3. State danh mục từ API GET /api/categories
  const [categories, setCategories] = useState([]);
  useEffect(() => {
    let isMounted = true;
    async function fetchCategories() {
      try {
        const res = await api.get('/categories');
        if (isMounted && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh mục:', err);
      }
    }
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // 4. Cơ chế Debounce 500ms cho ô tìm kiếm
  useEffect(() => {
    // Nếu giá trị đang gõ trùng khớp với query params hiện tại trên URL thì không làm gì
    if (searchInput.trim() === queryQ.trim()) return;

    // Thiết lập bộ đếm thời gian 500ms
    const timer = setTimeout(() => {
      const newParams = new URLSearchParams(searchParams);
      const cleanTerm = searchInput.trim();

      if (cleanTerm) {
        newParams.set('q', cleanTerm);
      } else {
        newParams.delete('q');
      }

      // Theo yêu cầu đề bài: Khi đổi từ khóa hoặc bộ lọc, phải trở về trang 1
      newParams.set('page', '1');

      setSearchParams(newParams);
    }, 500);

    // Dọn dẹp timer nếu người dùng tiếp tục gõ trước khi hết 500ms
    return () => clearTimeout(timer);
  }, [searchInput, queryQ, searchParams, setSearchParams]);

  // 5. Sử dụng Custom Hook useProductSearch để tải dữ liệu
  const { data: products, total, loading, error, refetch, page, limit } = useProductSearch({
    q: queryQ,
    category: queryCategory,
    status: queryStatus,
    page: queryPage,
    limit: 8, // Cố định 8 sản phẩm/trang theo đề bài
  });

  // 6. Tính toán tổng số trang
  const totalPages = useMemo(() => {
    if (total <= 0) return 1;
    return Math.ceil(total / limit);
  }, [total, limit]);

  // 7. Xử lý thay đổi bộ lọc danh mục
  const handleCategoryChange = (e) => {
    const val = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    if (val && val !== 'all') {
      newParams.set('category', val);
    } else {
      newParams.delete('category');
    }
    // Khi đổi bộ lọc phải trở về trang 1
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  // 8. Xử lý thay đổi bộ lọc trạng thái
  const handleStatusChange = (e) => {
    const val = e.target.value;
    const newParams = new URLSearchParams(searchParams);
    if (val && val !== 'all') {
      newParams.set('status', val);
    } else {
      newParams.delete('status');
    }
    // Khi đổi bộ lọc phải trở về trang 1
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  // 9. Xử lý chuyển trang
  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', String(newPage));
    setSearchParams(newParams);
  };

  // 10. Quản lý Toast thông báo
  const [toastMessage, setToastMessage] = useState(null);

  // Hiển thị toast nếu được chuyển trang từ Thêm / Sửa qua location.state
  useEffect(() => {
    if (location.state?.toastMessage) {
      setToastMessage(location.state.toastMessage);
      // Xóa state để không hiển thị lại khi reload
      navigate(location.pathname + location.search, { replace: true, state: {} });
    }
  }, [location, navigate]);

  // 11. Quản lý Modal xác nhận xóa sản phẩm
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleOpenDelete = (product) => {
    setProductToDelete(product);
  };

  const handleCancelDelete = () => {
    setProductToDelete(null);
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setDeleting(true);
    try {
      // Gọi DELETE /api/products/:id
      await api.delete(`/products/${productToDelete.id}`);
      setProductToDelete(null);
      setToastMessage('Đã xoá sản phẩm');
      // Tải lại danh sách
      refetch();
    } catch (err) {
      console.error('Lỗi khi xóa sản phẩm:', err);
      alert('Không thể xóa sản phẩm. Vui lòng thử lại.');
    } finally {
      setDeleting(false);
    }
  };

  // Chuyển tới trang sửa
  const handleEdit = (id) => {
    navigate(`/products/${id}/edit`);
  };

  return (
    <div className="app-layout">
      {/* Header hệ thống */}
      <Header />

      {/* Thông báo Toast */}
      {toastMessage && (
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setToastMessage(null)}
        />
      )}

      {/* Modal xác nhận xóa */}
      <ConfirmDialog
        isOpen={Boolean(productToDelete)}
        title="Xác nhận xóa sản phẩm"
        message={`Bạn có chắc chắn muốn xóa sản phẩm "${productToDelete?.name}" (SKU: ${productToDelete?.sku}) không? Hành động này sẽ không thể hoàn tác.`}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        loading={deleting}
      />

      <main className="main-content">
        <div className="page-container">
          {/* Thanh tiêu đề trang và nút Thêm sản phẩm */}
          <div className="page-header-row">
            <h1 className="page-title">Sản phẩm</h1>
            <Link to="/products/new" className="btn btn-primary-solid btn-add-product">
              <span className="btn-icon"></span> Thêm sản phẩm
            </Link>
          </div>

          {/* Thanh công cụ tìm kiếm và bộ lọc */}
          <div className="filter-toolbar">
            {/* Ô tìm kiếm theo tên hoặc SKU */}
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                className="search-input"
                data-testid="search-input"
                placeholder="Tìm kiếm theo tên hoặc SKU..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setSearchInput('')}
                  title="Xóa từ khóa"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Bộ lọc danh mục */}
            <div className="filter-select-group">
              <label htmlFor="category-filter-select" className="filter-label">
                Danh mục:
              </label>
              <select
                id="category-filter-select"
                className="filter-select"
                data-testid="category-filter"
                value={queryCategory}
                onChange={handleCategoryChange}
              >
                <option value="">Tất cả</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Bộ lọc trạng thái */}
            <div className="filter-select-group">
              <label htmlFor="status-filter-select" className="filter-label">
                Trạng thái:
              </label>
              <select
                id="status-filter-select"
                className="filter-select"
                data-testid="status-filter"
                value={queryStatus}
                onChange={handleStatusChange}
              >
                <option value="">Tất cả</option>
                <option value="active">Đang phát hành</option>
                <option value="inactive">Ngừng phát hành</option>
              </select>
            </div>
          </div>

          {/* Vùng hiển thị trạng thái và nội dung chính */}
          <div className="content-area">
            {/* 1. Trạng thái Loading */}
            {loading && (
              <div className="state-box loading-state" data-testid="loading">
                <div className="spinner"></div>
                <p className="state-text">Đang tải danh sách sản phẩm...</p>
              </div>
            )}

            {/* 2. Trạng thái Lỗi */}
            {!loading && error && (
              <div className="state-box error-state">
                <div className="state-icon">⚠️</div>
                <p className="state-text error-text" data-testid="error-message">
                  {error}
                </p>
                <button
                  type="button"
                  className="btn btn-primary-solid"
                  data-testid="retry-button"
                  onClick={refetch}
                >
                  Thử lại
                </button>
              </div>
            )}

            {/* 3. Trạng thái Rỗng (Không có sản phẩm nào) */}
            {!loading && !error && products.length === 0 && (
              <div className="state-box empty-state" data-testid="empty-state">
                <div className="state-icon">📦</div>
                <h3 className="empty-title">Không tìm thấy sản phẩm</h3>
                <p className="empty-subtitle">
                  Không có sản phẩm nào phù hợp với bộ lọc hoặc từ khóa tìm kiếm của bạn.
                </p>
                {(queryQ || queryCategory || queryStatus) && (
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      setSearchInput('');
                      setSearchParams(new URLSearchParams());
                    }}
                  >
                    Xóa tất cả bộ lọc
                  </button>
                )}
              </div>
            )}

            {/* 4. Trạng thái Hiển thị Bảng danh sách sản phẩm */}
            {!loading && !error && products.length > 0 && (
              <>
                <ProductTable
                  products={products}
                  onEdit={handleEdit}
                  onDelete={handleOpenDelete}
                  categoriesList={categories}
                />

                {/* Thanh phân trang (Pagination) */}
                <div className="pagination-bar" data-testid="pagination">
                  <div className="pagination-info">
                    Tổng cộng: <strong>{total}</strong> sản phẩm
                  </div>

                  <div className="pagination-controls">
                    <button
                      type="button"
                      className="btn pagination-btn"
                      data-testid="page-prev"
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page <= 1}
                      title="Trang trước"
                    >
                      ← Trước
                    </button>

                    <span className="page-current-display" data-testid="page-current">
                      {page} / {totalPages}
                    </span>

                    <button
                      type="button"
                      className="btn pagination-btn"
                      data-testid="page-next"
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page >= totalPages}
                      title="Trang tiếp theo"
                    >
                      Sau →
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
