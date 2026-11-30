/**
 * Custom Hook: useProductSearch
 * Quản lý việc gọi API tìm kiếm, lọc và phân trang danh sách sản phẩm.
 *
 * [GIẢI THÍCH CÁC KHÁI NIỆM REACT CHO NGƯỜI MỚI HỌC]:
 * 1. Custom Hook là gì?
 *    Là một hàm JavaScript bắt đầu bằng tiền tố `use`, cho phép tái sử dụng logic có chứa
 *    các React Hooks (như useState, useEffect) giữa nhiều component khác nhau.
 *
 * 2. useState hoạt động thế nào?
 *    Giúp lưu trữ trạng thái cục bộ của dữ liệu trong component/hook. Khi state thay đổi qua hàm setter,
 *    React sẽ tự động kích hoạt quá trình re-render để cập nhật giao diện.
 *
 * 3. useEffect chạy lúc nào?
 *    Chạy sau khi component được render ra màn hình. Nếu có Dependency Array, nó chỉ chạy lại
 *    khi một trong các phần tử trong Dependency Array thay đổi giá trị.
 *
 * 4. Cleanup function là gì?
 *    Là hàm được trả về từ callback của useEffect (`return () => { ... }`).
 *    Nó được gọi ngay trước khi effect chạy lần tiếp theo hoặc khi component bị unmount khỏi DOM.
 *    Rất quan trọng để dọn dẹp các tác vụ bất đồng bộ, hủy event listener hoặc hủy HTTP request.
 *
 * 5. AbortController và Race Condition là gì?
 *    - Race Condition (Xung đột thứ tự phản hồi): Xảy ra khi request cũ (gửi trước) trả về sau
 *      request mới (gửi sau) do độ trễ mạng khác nhau. Nếu không xử lý, kết quả cũ sẽ ghi đè lên kết quả mới.
 *    - AbortController: Đối tượng chuẩn của trình duyệt cho phép phát tín hiệu (signal) hủy
 *      một HTTP request đang chạy dở dang. Khi tham số thay đổi hoặc component unmount, ta gọi `controller.abort()`.
 */

import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import api from '../api/axiosClient.js';

export default function useProductSearch(params = {}) {
  // Trạng thái dữ liệu danh sách sản phẩm
  const [data, setData] = useState([]);
  // Tổng số lượng sản phẩm khớp điều kiện (phục vụ phân trang)
  const [total, setTotal] = useState(0);
  // Trạng thái đang tải dữ liệu
  const [loading, setLoading] = useState(false);
  // Trạng thái thông báo lỗi khi gọi API thất bại
  const [error, setError] = useState(null);
  // State phụ để kích hoạt tải lại (manual refetch)
  const [reloadTrigger, setReloadTrigger] = useState(0);

  // Chuẩn hóa và làm sạch các tham số đầu vào
  const rawQ = typeof params.q === 'string' ? params.q.trim() : '';
  const category = params.category && params.category !== 'all' ? params.category : '';
  const status = params.status && params.status !== 'all' ? params.status : '';

  // Xử lý trường hợp biên của page: nếu page < 1 hoặc không hợp lệ thì đưa về 1
  const parsedPage = parseInt(params.page, 10);
  const page = !isNaN(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  // Giới hạn số lượng sản phẩm mỗi trang theo đề bài (8 sản phẩm/trang)
  const limit = params.limit ? Math.max(1, parseInt(params.limit, 10)) : 8;

  // Hàm thủ công kích hoạt fetch lại dữ liệu (ví dụ nút "Thử lại" hoặc sau khi xóa)
  const refetch = useCallback(() => {
    setReloadTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    // 1. Tạo AbortController để quản lý việc hủy request
    const controller = new AbortController();

    // 2. Cờ isActive để ngăn cập nhật state nếu effect đã bị hủy hoặc component unmount
    let isActive = true;

    async function fetchProducts() {
      setLoading(true);
      setError(null);

      // Chuẩn bị query params gửi lên API
      const queryParams = {
        page,
        limit,
      };
      if (rawQ) queryParams.q = rawQ;
      if (category) queryParams.category = category;
      if (status) queryParams.status = status;

      try {
        // Gửi GET request kèm signal của AbortController
        const response = await api.get('/products', {
          params: queryParams,
          signal: controller.signal,
        });

        // Chỉ cập nhật state nếu request này vẫn còn hiệu lực (không bị hủy / effect chưa chạy lần mới)
        if (isActive) {
          setData(response.data.data || []);
          setTotal(typeof response.data.total === 'number' ? response.data.total : 0);
          setError(null);
        }
      } catch (err) {
        // [XỬ LÝ HỦY REQUEST CHỦ ĐỘNG]:
        // Nếu lỗi xảy ra do request bị hủy (abort) bởi người dùng chuyển trang hoặc gõ tiếp,
        // ta KHÔNG coi đó là lỗi và KHÔNG hiển thị thông báo lỗi lên giao diện.
        const isCanceled =
          axios.isCancel(err) ||
          err.name === 'CanceledError' ||
          err.name === 'AbortError' ||
          err.code === 'ERR_CANCELED';

        if (isCanceled) {
          // Request bị hủy có chủ đích, không làm gì cả
          return;
        }

        // Nếu là lỗi mạng thật hoặc server trả mã 500, 404...
        if (isActive) {
          const serverMessage =
            err.response?.data?.message || err.message || 'Không thể tải danh sách sản phẩm. Vui lòng thử lại.';
          setError(serverMessage);
        }
      } finally {
        // Chỉ tắt loading nếu effect này vẫn đang hoạt động
        if (isActive) {
          setLoading(false);
        }
      }
    }

    fetchProducts();

    // [CLEANUP FUNCTION]:
    // Chạy khi tham số thay đổi (params đổi) hoặc khi component unmount
    return () => {
      // Đánh dấu request này không còn hiệu lực
      isActive = false;
      // Phát tín hiệu hủy request mạng ngay lập tức
      controller.abort();
    };
  }, [rawQ, category, status, page, limit, reloadTrigger]);

  return { data, total, loading, error, refetch, page, limit };
}
