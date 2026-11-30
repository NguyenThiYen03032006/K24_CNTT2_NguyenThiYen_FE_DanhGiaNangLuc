/**
 * Component ProductForm: Dùng chung cho cả 2 chức năng Thêm mới và Sửa sản phẩm.
 *
 * [GIẢI THÍCH CHI TIẾT CÁC KHÁI NIỆM CHO NGƯỜI MỚI HỌC REACT]:
 * 1. Controlled Form (Form được kiểm soát):
 *    Mỗi thẻ <input>, <select> đều có thuộc tính `value` được liên kết với một React state
 *    và sự kiện `onChange` để cập nhật state tương ứng. React là "Single Source of Truth" quản lý dữ liệu form.
 *
 * 2. useParams dùng để làm gì?
 *    Là hook của React Router giúp lấy các tham số động từ URL. Ví dụ với route `/products/:id/edit`,
 *    `const { id } = useParams()` sẽ lấy được giá trị `id` của sản phẩm cần sửa.
 *
 * 3. useNavigate dùng để làm gì?
 *    Là hook cho phép lập trình viên điều hướng chuyển trang bằng code mà không cần người dùng click thẻ <Link>.
 *    Ví dụ: `navigate('/products')` sau khi lưu form thành công.
 *
 * 4. Validation (Kiểm tra tính hợp lệ của dữ liệu):
 *    Kiểm tra dữ liệu người dùng nhập trước khi gửi request tới API. Nếu có lỗi, ta lưu vào state `errors`
 *    và hiển thị ngay bên dưới từng trường nhập liệu tương ứng.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/axiosClient.js';
//import { categories as defaultCategories } from '../data/sample.js';

// Biểu thức chính quy kiểm tra định dạng SKU: 2 chữ cái in hoa + dấu gạch ngang + 5 chữ số (Ví dụ: VH-00001)
const SKU_REGEX = /^[A-Z]{2}-\d{5}$/;

export default function ProductForm({ onSuccess }) {
  const { id } = useParams(); // Nếu có id -> Chế độ Sửa (Edit), ngược lại là Thêm mới (New)
  const isEditMode = Boolean(id);
  const navigate = useNavigate();

  // Khởi tạo state lưu dữ liệu form
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    price: '',
    stock: '',
    status: 'active', // Mặc định là active theo đề bài
  });

  // State lưu lỗi validation của từng trường
  const [errors, setErrors] = useState({});

  // State danh mục lấy từ API
  const [categories, setCategories] = useState([]);

  // State trạng thái tải dữ liệu và gửi form
  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [serverError, setServerError] = useState(null);

  // 1. Tải danh sách danh mục từ API GET /api/categories
  useEffect(() => {
    let isMounted = true;
    async function loadCategories() {
      try {
        const res = await api.get('/categories');
        if (isMounted && Array.isArray(res.data)) {
          setCategories(res.data);
        }
      } catch (err) {
        console.error('Lỗi khi tải danh mục:', err);
        // Fallback danh mục mặc định nếu API lỗi
        if (isMounted) {
          setCategories([
            { id: 'novel', name: 'Văn học' },
            { id: 'comic', name: 'Truyện tranh' },
            { id: 'skill', name: 'Kỹ năng' },
            { id: 'science', name: 'Khoa học' },
            { id: 'kids', name: 'Thiếu nhi' },
          ]);
        }
      }
    }
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Nếu đang ở chế độ Sửa, tải dữ liệu sản phẩm hiện tại bằng GET /api/products/:id
  useEffect(() => {
    if (!isEditMode) return;

    let isMounted = true;
    async function loadProductDetail() {
      setLoadingInitial(true);
      setNotFound(false);
      setServerError(null);
      try {
        const res = await api.get(`/products/${id}`);
        if (isMounted && res.data) {
          const p = res.data;
          setFormData({
            name: p.name || '',
            sku: p.sku || '',
            category: p.category || '',
            price: p.price !== undefined ? String(p.price) : '',
            stock: p.stock !== undefined ? String(p.stock) : '',
            status: p.status || 'active',
          });
        }
      } catch (err) {
        if (isMounted) {
          if (err.response?.status === 404) {
            setNotFound(true);
          } else {
            setServerError('Lỗi khi tải thông tin sản phẩm. Vui lòng thử lại.');
          }
        }
      } finally {
        if (isMounted) {
          setLoadingInitial(false);
        }
      }
    }

    loadProductDetail();
    return () => {
      isMounted = false;
    };
  }, [id, isEditMode]);

  // Xử lý khi người dùng nhập dữ liệu vào ô input/select
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Xóa lỗi của trường đó khi người dùng bắt đầu chỉnh sửa lại
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  // Hàm validate toàn bộ form trước khi gửi
  const validateForm = () => {
    const newErrors = {};

    // 1. Tên sản phẩm: Bắt buộc, 3–100 ký tự sau khi trim
    const trimmedName = formData.name.trim();
    if (!trimmedName) {
      newErrors.name = 'Tên sản phẩm không được để trống';
    } else if (trimmedName.length < 3 || trimmedName.length > 100) {
      newErrors.name = 'Tên sản phẩm từ 3 đến 100 ký tự';
    }

    // 2. SKU: Bắt buộc, đúng định dạng AB-12345
    const trimmedSku = formData.sku.trim();
    if (!trimmedSku) {
      newErrors.sku = 'SKU không được để trống';
    } else if (!SKU_REGEX.test(trimmedSku)) {
      newErrors.sku = 'SKU có dạng AB-12345';
    }

    // 3. Danh mục: Bắt buộc chọn
    if (!formData.category) {
      newErrors.category = 'Vui lòng chọn danh mục';
    }

    // 4. Giá: Số lớn hơn 0
    if (formData.price === '' || formData.price === null || formData.price === undefined) {
      newErrors.price = 'Giá không được để trống';
    } else {
      const priceNum = Number(formData.price);
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.price = 'Giá phải lớn hơn 0';
      }
    }

    // 5. Tồn kho: Số nguyên không âm (>= 0)
    if (formData.stock === '' || formData.stock === null || formData.stock === undefined) {
      newErrors.stock = 'Tồn kho không được để trống';
    } else {
      const stockNum = Number(formData.stock);
      if (isNaN(stockNum) || !Number.isInteger(stockNum) || stockNum < 0) {
        newErrors.stock = 'Tồn kho là số nguyên không âm';
      }
    }

    // 6. Trạng thái: active hoặc inactive
    if (!['active', 'inactive'].includes(formData.status)) {
      newErrors.status = 'Trạng thái không hợp lệ';
    }

    return newErrors;
  };

  // Xử lý gửi Form (Submit)
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ngăn chặn bấm nút gửi nhiều lần liên tiếp khi đang xử lý
    if (submitting) return;

    // Tiến hành validate
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    // Chuẩn bị payload gửi lên server
    const payload = {
      name: formData.name.trim(),
      sku: formData.sku.trim(),
      category: formData.category,
      price: Number(formData.price),
      stock: Number(formData.stock),
      status: formData.status,
    };

    setSubmitting(true);
    setServerError(null);

    try {
      if (isEditMode) {
        // Gửi PUT /api/products/:id khi cập nhật
        await api.put(`/products/${id}`, payload);
        if (onSuccess) {
          onSuccess('Đã cập nhật sản phẩm');
        } else {
          navigate('/products', { state: { toastMessage: 'Đã cập nhật sản phẩm' } });
        }
      } else {
        // Gửi POST /api/products khi thêm mới
        await api.post('/products', payload);
        if (onSuccess) {
          onSuccess('Đã thêm sản phẩm');
        } else {
          navigate('/products', { state: { toastMessage: 'Đã thêm sản phẩm' } });
        }
      }
    } catch (err) {
      // Xử lý mã lỗi từ Server:
      // Nếu API trả về 409 (Conflict): SKU đã tồn tại
      if (err.response?.status === 409) {
        const errorMsg = err.response.data?.message || 'SKU đã tồn tại';
        setErrors((prev) => ({
          ...prev,
          sku: errorMsg,
        }));
        // GIỮ NGUYÊN DỮ LIỆU NGƯỜI DÙNG ĐÃ NHẬP theo yêu cầu đề bài
      } else if (err.response?.status === 400 && err.response.data?.field) {
        // Nếu server validate trả về lỗi cụ thể ở field nào
        const field = err.response.data.field;
        setErrors((prev) => ({
          ...prev,
          [field]: err.response.data.message,
        }));
      } else {
        setServerError(
          err.response?.data?.message || 'Có lỗi xảy ra khi lưu sản phẩm. Vui lòng thử lại.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Nếu đang tải thông tin ban đầu khi sửa
  if (loadingInitial) {
    return (
      <div className="form-card" data-testid="loading">
        <div className="loading-spinner-box">
          <div className="spinner"></div>
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  // Nếu không tìm thấy sản phẩm (lỗi 404)
  if (notFound) {
    return (
      <div className="form-card not-found-card">
        <div className="not-found-icon">⚠️</div>
        <h2 className="not-found-title">Không tìm thấy sản phẩm</h2>
        <p className="not-found-desc">
          Sản phẩm với mã ID <strong>#{id}</strong> không tồn tại hoặc đã bị xóa khỏi hệ thống.
        </p>
        <Link to="/products" className="btn btn-primary-solid">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  return (
    <div className="form-wrapper">
      <div className="form-header-bar">
        <h2>{isEditMode ? 'Sửa thông tin sản phẩm' : 'Thêm sản phẩm mới'}</h2>
        <Link to="/products" className="btn btn-outline">
          ← Quay lại danh sách
        </Link>
      </div>

      {serverError && (
        <div className="alert-box alert-danger" role="alert">
          <span>⚠️ {serverError}</span>
        </div>
      )}

      <form className="product-form" onSubmit={handleSubmit} noValidate>
        {/* 1. Tên sản phẩm */}
        <div className={`form-group ${errors.name ? 'has-error' : ''}`}>
          <label htmlFor="field-name">
            Tên sản phẩm <span className="required-star">*</span>
          </label>
          <input
            type="text"
            id="field-name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Ví dụ: Tiểu thuyết Mùa Gió Chướng"
            disabled={submitting}
          />
          {errors.name && (
            <span className="field-error-text" data-testid="field-error-name">
              {errors.name}
            </span>
          )}
        </div>

        {/* 2. SKU */}
        <div className={`form-group ${errors.sku ? 'has-error' : ''}`}>
          <label htmlFor="field-sku">
            Mã SKU <span className="required-star">*</span> (Định dạng: AB-12345)
          </label>
          <input
            type="text"
            id="field-sku"
            name="sku"
            value={formData.sku}
            onChange={handleChange}
            placeholder="Ví dụ: VH-00001"
            disabled={submitting}
          />
          {errors.sku && (
            <span className="field-error-text" data-testid="field-error-sku">
              {errors.sku}
            </span>
          )}
        </div>

        {/* 3. Danh mục */}
        <div className={`form-group ${errors.category ? 'has-error' : ''}`}>
          <label htmlFor="field-category">
            Danh mục sách <span className="required-star">*</span>
          </label>
          <select
            id="field-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="">-- Chọn danh mục --</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name} ({cat.id})
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error-text" data-testid="field-error-category">
              {errors.category}
            </span>
          )}
        </div>

        {/* 4. Giá */}
        <div className={`form-group ${errors.price ? 'has-error' : ''}`}>
          <label htmlFor="field-price">
            Giá bán (₫) <span className="required-star">*</span>
          </label>
          <input
            type="number"
            id="field-price"
            name="price"
            value={formData.price}
            onChange={handleChange}
            placeholder="Ví dụ: 135000"
            min="1"
            step="1000"
            disabled={submitting}
          />
          {errors.price && (
            <span className="field-error-text" data-testid="field-error-price">
              {errors.price}
            </span>
          )}
        </div>

        {/* 5. Tồn kho */}
        <div className={`form-group ${errors.stock ? 'has-error' : ''}`}>
          <label htmlFor="field-stock">
            Số lượng tồn kho <span className="required-star">*</span>
          </label>
          <input
            type="number"
            id="field-stock"
            name="stock"
            value={formData.stock}
            onChange={handleChange}
            placeholder="Ví dụ: 35"
            min="0"
            step="1"
            disabled={submitting}
          />
          {errors.stock && (
            <span className="field-error-text" data-testid="field-error-stock">
              {errors.stock}
            </span>
          )}
        </div>

        {/* 6. Trạng thái */}
        <div className={`form-group ${errors.status ? 'has-error' : ''}`}>
          <label htmlFor="field-status">
            Trạng thái phát hành <span className="required-star">*</span>
          </label>
          <select
            id="field-status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={submitting}
          >
            <option value="active">Đang phát hành (active)</option>
            <option value="inactive">Ngừng phát hành (inactive)</option>
          </select>
          {errors.status && (
            <span className="field-error-text" data-testid="field-error-status">
              {errors.status}
            </span>
          )}
        </div>

        {/* Nút thao tác */}
        <div className="form-actions">
          <Link to="/products" className="btn btn-secondary">
            Hủy bỏ
          </Link>
          <button
            type="submit"
            className="btn btn-primary-solid"
            data-testid="submit-button"
            disabled={submitting}
          >
            {submitting ? 'Đang lưu...' : isEditMode ? 'Cập nhật sản phẩm' : 'Lưu sản phẩm'}
          </button>
        </div>
      </form>
    </div>
  );
}
