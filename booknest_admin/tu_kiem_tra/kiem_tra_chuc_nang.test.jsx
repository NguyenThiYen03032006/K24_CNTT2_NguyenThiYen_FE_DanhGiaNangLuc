import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React from 'react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import App from '../src/App.jsx';
import ProductTable from '../src/components/ProductTable.jsx';
import ProductRow from '../src/components/ProductRow.jsx';
import ProductForm from '../src/components/ProductForm.jsx';
import ConfirmDialog from '../src/components/ConfirmDialog.jsx';
import sampleProducts from '../src/data/sample.js';
import api from '../src/api/axiosClient.js';

describe('Kiểm thử chi tiết toàn bộ chức năng (Đề số 02)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('Mục 4.1 – Giao diện danh sách & định dạng', () => {
    it('Định dạng giá đúng chuẩn Việt Nam và hiển thị tên danh mục tiếng Việt', () => {
      const mockProduct = {
        id: 1,
        name: 'Tiểu thuyết Mùa Gió Chướng',
        sku: 'VH-00001',
        category: 'novel',
        price: 135000,
        stock: 0,
        status: 'active',
      };

      render(
        <MemoryRouter>
          <table>
            <tbody>
              <ProductRow product={mockProduct} />
            </tbody>
          </table>
        </MemoryRouter>
      );

      // Tên danh mục là Văn học
      expect(screen.getByText('Văn học')).toBeInTheDocument();
      // Giá hiển thị 135.000 đ
      expect(screen.getByText(/135\.000 [đ₫]/)).toBeInTheDocument();
      // Stock = 0 hiển thị Hết sách
      expect(screen.getByText('Hết sách')).toBeInTheDocument();
      // Status active hiển thị Đang phát hành
      const statusBadge = screen.getByTestId('product-status');
      expect(statusBadge).toHaveTextContent('Đang phát hành');
      expect(statusBadge).toHaveClass('status-active');
    });

    it('Trạng thái inactive hiển thị Ngừng phát hành', () => {
      const mockProduct = {
        id: 2,
        name: 'Sách A',
        sku: 'TT-00002',
        category: 'comic',
        price: 50000,
        stock: 10,
        status: 'inactive',
      };

      render(
        <MemoryRouter>
          <table>
            <tbody>
              <ProductRow product={mockProduct} />
            </tbody>
          </table>
        </MemoryRouter>
      );

      const statusBadge = screen.getByTestId('product-status');
      expect(statusBadge).toHaveTextContent('Ngừng phát hành');
      expect(statusBadge).toHaveClass('status-inactive');
      expect(screen.getByText('10')).toBeInTheDocument();
    });

    it('ProductTable có đúng 7 cột ở thead', () => {
      render(
        <MemoryRouter>
          <ProductTable products={sampleProducts} />
        </MemoryRouter>
      );

      const headers = screen.getAllByRole('columnheader');
      expect(headers).toHaveLength(7);
      expect(headers[0]).toHaveTextContent('Tên');
      expect(headers[1]).toHaveTextContent('SKU');
      expect(headers[2]).toHaveTextContent('Danh mục');
      expect(headers[3]).toHaveTextContent('Giá');
      expect(headers[4]).toHaveTextContent('Tồn kho');
      expect(headers[5]).toHaveTextContent('Trạng thái');
      expect(headers[6]).toHaveTextContent('Thao tác');
    });
  });

  describe('Mục 4.2 – Form thêm sản phẩm & Validation', () => {
    it('Validate các trường bắt buộc và không gọi API nếu dữ liệu không hợp lệ', async () => {
      const postSpy = vi.spyOn(api, 'post');
      vi.spyOn(api, 'get').mockResolvedValue({
        data: [{ id: 'novel', name: 'Văn học' }],
      });

      render(
        <MemoryRouter initialEntries={['/products/new']}>
          <Routes>
            <Route path="/products/new" element={<ProductForm />} />
          </Routes>
        </MemoryRouter>
      );

      const submitBtn = screen.getByTestId('submit-button');
      fireEvent.click(submitBtn);

      // Phải có thông báo lỗi
      await waitFor(() => {
        expect(screen.getByTestId('field-error-name')).toBeInTheDocument();
        expect(screen.getByTestId('field-error-sku')).toBeInTheDocument();
        expect(screen.getByTestId('field-error-category')).toBeInTheDocument();
        expect(screen.getByTestId('field-error-price')).toBeInTheDocument();
        expect(screen.getByTestId('field-error-stock')).toBeInTheDocument();
      });

      // API post không được gọi
      expect(postSpy).not.toHaveBeenCalled();
    });

    it('Hiển thị lỗi SKU khi không đúng định dạng AB-12345', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        data: [{ id: 'novel', name: 'Văn học' }],
      });

      render(
        <MemoryRouter initialEntries={['/products/new']}>
          <Routes>
            <Route path="/products/new" element={<ProductForm />} />
          </Routes>
        </MemoryRouter>
      );

      const skuInput = screen.getByLabelText(/Mã SKU/i);
      fireEvent.change(skuInput, { target: { value: 'invalid-sku' } });

      const submitBtn = screen.getByTestId('submit-button');
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId('field-error-sku')).toHaveTextContent('SKU có dạng AB-12345');
      });
    });

    it('Hiển thị lỗi từ server tại field-error-sku khi server trả 409', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        data: [{ id: 'novel', name: 'Văn học' }],
      });
      vi.spyOn(api, 'post').mockRejectedValue({
        response: {
          status: 409,
          data: { message: 'SKU đã tồn tại', field: 'sku' },
        },
      });

      render(
        <MemoryRouter initialEntries={['/products/new']}>
          <Routes>
            <Route path="/products/new" element={<ProductForm />} />
          </Routes>
        </MemoryRouter>
      );

      // Đợi danh mục load xong
      await waitFor(() => {
        expect(screen.getByText(/Văn học/i)).toBeInTheDocument();
      });

      // Điền đúng dữ liệu
      fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), { target: { value: 'Sách thử nghiệm' } });
      fireEvent.change(screen.getByLabelText(/Mã SKU/i), { target: { value: 'VH-12345' } });
      fireEvent.change(screen.getByLabelText(/Danh mục sách/i), { target: { value: 'novel' } });
      fireEvent.change(screen.getByLabelText(/Giá bán/i), { target: { value: '150000' } });
      fireEvent.change(screen.getByLabelText(/Số lượng tồn kho/i), { target: { value: '10' } });

      const submitBtn = screen.getByTestId('submit-button');
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId('field-error-sku')).toHaveTextContent('SKU đã tồn tại');
      });

      // Dữ liệu người dùng đã nhập phải được giữ nguyên
      expect(screen.getByLabelText(/Tên sản phẩm/i)).toHaveValue('Sách thử nghiệm');
      expect(screen.getByLabelText(/Mã SKU/i)).toHaveValue('VH-12345');
    });
  });

  describe('Mục 4.2 – Confirm Dialog Xóa', () => {
    it('Confirm dialog có đầy đủ confirm-dialog, confirm-yes, confirm-no', () => {
      const onConfirm = vi.fn();
      const onCancel = vi.fn();

      render(
        <ConfirmDialog
          isOpen={true}
          title="Xác nhận xóa"
          message="Bạn có chắc chắn?"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      );

      expect(screen.getByTestId('confirm-dialog')).toBeInTheDocument();
      expect(screen.getByTestId('confirm-yes')).toBeInTheDocument();
      expect(screen.getByTestId('confirm-no')).toBeInTheDocument();

      fireEvent.click(screen.getByTestId('confirm-no'));
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(onConfirm).not.toHaveBeenCalled();

      fireEvent.click(screen.getByTestId('confirm-yes'));
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });
  });

  describe('Mục 4.2 & 4.3 – Tải danh sách, Tìm kiếm, Lọc và Phân trang', () => {
    it('Chuyển hướng từ / sang /products', async () => {
      vi.spyOn(api, 'get').mockResolvedValue({
        data: { data: sampleProducts, total: 8 },
      });

      render(
        <MemoryRouter initialEntries={['/']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Sản phẩm');
      });
    });

    it('Hiển thị loading, sau đó hiển thị danh sách sản phẩm', async () => {
      vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') {
          return Promise.resolve({ data: [{ id: 'novel', name: 'Văn học' }] });
        }
        return Promise.resolve({
          data: { data: sampleProducts, total: 8 },
        });
      });

      render(
        <MemoryRouter initialEntries={['/products']}>
          <App />
        </MemoryRouter>
      );

      // Kiểm tra có ô search, filter, table
      await waitFor(() => {
        expect(screen.getByTestId('search-input')).toBeInTheDocument();
        expect(screen.getByTestId('category-filter')).toBeInTheDocument();
        expect(screen.getByTestId('status-filter')).toBeInTheDocument();
        expect(screen.getByTestId('product-table')).toBeInTheDocument();
        expect(screen.getAllByTestId('product-row')).toHaveLength(8);
      });
    });

    it('Hiển thị error-message và retry-button khi API trả lỗi 500', async () => {
      vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') return Promise.resolve({ data: [] });
        return Promise.reject(new Error('Lỗi máy chủ, vui lòng thử lại'));
      });

      render(
        <MemoryRouter initialEntries={['/products']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByTestId('error-message')).toBeInTheDocument();
        expect(screen.getByTestId('retry-button')).toBeInTheDocument();
      });
    });

    it('Hiển thị empty-state khi không có sản phẩm', async () => {
      vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') return Promise.resolve({ data: [] });
        return Promise.resolve({
          data: { data: [], total: 0 },
        });
      });

      render(
        <MemoryRouter initialEntries={['/products']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByTestId('empty-state')).toBeInTheDocument();
      });
    });

    it('Phân trang: hiển thị đúng dạng 1 / 2, nút Trước bị disabled ở trang 1', async () => {
      vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') return Promise.resolve({ data: [] });
        return Promise.resolve({
          data: { data: sampleProducts, total: 16 },
        });
      });

      render(
        <MemoryRouter initialEntries={['/products?page=1']}>
          <App />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByTestId('pagination')).toBeInTheDocument();
        expect(screen.getByTestId('page-current')).toHaveTextContent('1 / 2');
        expect(screen.getByTestId('page-prev')).toBeDisabled();
        expect(screen.getByTestId('page-next')).not.toBeDisabled();
      });
    });

    it('Sửa sản phẩm: tải thông tin cũ vào form và gửi PUT khi lưu', async () => {
      const getSpy = vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') {
          return Promise.resolve({ data: [{ id: 'novel', name: 'Văn học' }] });
        }
        if (url === '/products/1') {
          return Promise.resolve({
            data: {
              id: 1,
              name: 'Sách Cũ',
              sku: 'VH-00001',
              category: 'novel',
              price: 100000,
              stock: 5,
              status: 'active',
            },
          });
        }
        return Promise.resolve({ data: [] });
      });

      const putSpy = vi.spyOn(api, 'put').mockResolvedValue({
        data: { id: 1, name: 'Sách Đã Sửa', sku: 'VH-00001', category: 'novel', price: 120000, stock: 8, status: 'active' },
      });

      render(
        <MemoryRouter initialEntries={['/products/1/edit']}>
          <Routes>
            <Route path="/products" element={<div>Danh sách</div>} />
            <Route path="/products/:id/edit" element={<ProductForm />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByLabelText(/Tên sản phẩm/i)).toHaveValue('Sách Cũ');
        expect(screen.getByLabelText(/Mã SKU/i)).toHaveValue('VH-00001');
      });

      // Sửa tên
      fireEvent.change(screen.getByLabelText(/Tên sản phẩm/i), { target: { value: 'Sách Đã Sửa' } });
      fireEvent.click(screen.getByTestId('submit-button'));

      await waitFor(() => {
        expect(putSpy).toHaveBeenCalledWith('/products/1', expect.objectContaining({
          name: 'Sách Đã Sửa',
          sku: 'VH-00001',
        }));
      });
    });

    it('Sửa sản phẩm: hiển thị "Không tìm thấy sản phẩm" khi API trả 404', async () => {
      vi.spyOn(api, 'get').mockImplementation((url) => {
        if (url === '/categories') return Promise.resolve({ data: [] });
        return Promise.reject({
          response: { status: 404, data: { message: 'Không tìm thấy sản phẩm' } },
        });
      });

      render(
        <MemoryRouter initialEntries={['/products/9999/edit']}>
          <Routes>
            <Route path="/products/:id/edit" element={<ProductForm />} />
          </Routes>
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Không tìm thấy sản phẩm')).toBeInTheDocument();
      });
    });
  });

  describe('Mục VI – Custom Hook useProductSearch & Race Condition', () => {
    it('Hủy request cũ bằng AbortController khi tham số thay đổi và chuẩn hóa trường hợp biên', async () => {
      let abortedSignals = [];
      vi.spyOn(api, 'get').mockImplementation((url, config) => {
        if (config?.signal) {
          config.signal.addEventListener('abort', () => {
            abortedSignals.push(true);
          });
        }
        return new Promise((resolve) => {
          setTimeout(() => {
            resolve({ data: { data: [], total: 0 } });
          }, 100);
        });
      });

      const { renderHook, act } = await import('@testing-library/react');
      const useProductSearch = (await import('../src/hooks/useProductSearch.js')).default;

      // Test trường hợp biên: q = '   ', page = -3
      const { result, rerender } = renderHook(
        (props) => useProductSearch(props),
        { initialProps: { q: '   ', page: -3 } }
      );

      // Page phải được chuẩn hóa về 1
      expect(result.current.page).toBe(1);

      // Đổi tham số để trigger cleanup và abort request cũ
      rerender({ q: 'sach', page: 2 });

      expect(abortedSignals.length).toBeGreaterThanOrEqual(1);
    });
  });
});
