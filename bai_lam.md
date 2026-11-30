# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 02
- **Họ tên:** [HỌC VIÊN TỰ ĐIỀN HỌ TÊN]
- **Lớp:** [HỌC VIÊN TỰ ĐIỀN LỚP]
- **Link repository:** [HỌC VIÊN TỰ ĐIỀN LINK GITHUB/GITLAB]
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** [HỌC VIÊN TỰ ĐIỀN MÃ COMMIT]
- **Phiên bản Node.js (gõ `node -v`):** v24.15.0

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động API mock ở chế độ chậm: npm run api:cham (chế độ này quy định từ khoá tìm kiếm bắt đầu bằng "tieu" sẽ bị trễ 2,5 giây, các từ khoá khác chỉ trễ 0,1 giây).
2. Mở trình duyệt truy cập vào trang danh sách sản phẩm: http://localhost:5173/products
3. Nhập từ khoá "tieu" vào ô tìm kiếm (data-testid="search-input").
4. Ngay lập tức (trong vòng chưa đầy 1 giây), xoá nhanh từ khoá và nhập sang từ khoá khác: "truyen".
```

Kết quả hiển thị:

```text
- Sau 100ms, request tìm kiếm "truyen" trả về kết quả trước, bảng hiển thị danh sách các cuốn truyện tranh (Truyện tranh Thám Tử Mèo, Truyện tranh Siêu Nhân Lúa...).
- Tuy nhiên sau 2,5 giây, request cũ của từ khoá "tieu" mới phản hồi xong. Hook useProductSearch_ai thực thi setData(res.data.data) của request cũ, đè lên kết quả đang hiển thị.
- Hậu quả: Trên ô tìm kiếm và URL hiển thị q="truyen", nhưng bảng danh sách bên dưới lại hiển thị các cuốn tiểu thuyết của từ khoá "tieu" (Tiểu thuyết Mùa Gió Chướng, Tiểu thuyết Phố Cũ...).
```

Kết quả đúng:

```text
- Bảng danh sách phải hiển thị đúng kết quả tìm kiếm của từ khoá hiện tại trên ô tìm kiếm và URL là "truyen".
- Request cũ của từ khoá "tieu" phải bị huỷ bỏ (abort) ngay khi người dùng gõ từ khoá mới, và không được phép cập nhật state hay ghi đè dữ liệu lên giao diện.
```

#### b) Vì sao hook hiển thị sai

Hook AI `src/ai/useProductSearch_ai.js` bị lỗi **Race Condition (Xung đột thứ tự phản hồi bất đồng bộ)**. Trong môi trường mạng, các request có độ trễ không đồng đều (như request trước gặp mạng chậm phản hồi sau, request sau phản hồi trước). Do hook AI không sử dụng `AbortController` để hủy request cũ đang pending và không có cờ kiểm tra hiệu lực (`isActive`) trong cleanup function của `useEffect`, nên khi request cũ về sau cùng, nó vẫn gọi `setData()` và ghi đè kết quả cũ lên kết quả mới của người dùng. Ngoài ra khi component unmount, promise cũ vẫn cố gắng cập nhật state gây rò rỉ bộ nhớ (memory leak).

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Các điểm đã được khắc phục trong `src/hooks/useProductSearch.js`:
1. Sử dụng đối tượng `AbortController` của trình duyệt, truyền `signal: controller.signal` vào cấu hình axios `api.get('/products', { params, signal })`.
2. Trả về hàm dọn dẹp (cleanup function) trong `useEffect` để kích hoạt `controller.abort()` và gắn cờ `isActive = false` ngay khi tham số thay đổi hoặc component unmount.
3. Bắt lỗi và bỏ qua ngoại lệ do request bị hủy chủ động (`axios.isCancel(err)` / `AbortError`), không hiển thị thông báo lỗi sai lên giao diện.
4. Bổ sung chuẩn hóa các trường hợp biên (`trim()` từ khóa, ép `page < 1` về 1, fallback `limit=8`).
5. Cung cấp hàm `refetch` để hỗ trợ tải lại danh sách khi người dùng bấm "Thử lại" hoặc sau khi xóa sản phẩm.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook useProductSearch hỗ trợ tìm kiếm, lọc, phân trang và khắc phục lỗi race condition bằng AbortController | `src/hooks/useProductSearch.js`: Sinh khung hook sử dụng `useEffect`, khởi tạo `const controller = new AbortController()`, truyền `signal` vào axios `api.get` và dọn dẹp bằng `controller.abort()`. | Sửa | Giữ lại cấu trúc logic dùng `AbortController` và cờ `isActive`. Sửa và bổ sung: chuẩn hóa tham số biên (`page < 1`, trim từ khóa `q`), xử lý không set error khi lỗi là `isCancel(err)`, bổ sung trigger `refetch()`, viết chú thích tiếng Việt giải thích chi tiết. | Chạy `npm run tu-kiem-tra` vượt qua test race condition và kiểm thử thực tế với `npm run api:cham` không còn hiện tượng dữ liệu cũ đè dữ liệu mới. |
| 2 | Viết CSS responsive cho ProductTable dưới 768px chuyển mỗi sản phẩm thành 1 thẻ và đảm bảo ở 375px không xuất hiện thanh cuộn ngang | `src/App.css`: Dùng media query `@media (max-width: 768px)` chuyển `display: block` cho table, tr, td; ẩn thead; dùng `td::before { content: attr(data-label); }` để hiển thị nhãn dọc. | Sửa | Giữ ý tưởng chuyển table thành card bằng CSS mà không phá vỡ cấu trúc thẻ `<table>` trong HTML. Bổ sung chỉnh sửa các nút thao tác (`.cell-actions`) dùng flexbox co giãn linh hoạt, căn chỉnh padding và margin để ở chiều rộng 375px hoàn toàn không bị tràn ngang. | Mở DevTools ở chế độ mobile kích thước iPhone SE (375px x 667px), kiểm tra không có thanh cuộn ngang, tất cả các nút Thao tác nằm gọn gàng trong thẻ. |

## Ghi chú (không tính điểm)

Các trường hợp biên đã được dự phòng và xử lý triệt để:
1. **Từ khoá chỉ chứa khoảng trắng (`q = "   "`):** Được tự động `trim()` và coi như rỗng, không gửi param rỗng lên server hoặc xóa `q` khỏi URL.
2. **Trang âm hoặc không hợp lệ (`page = -3`, `page = 0`, `page = "abc"`):** Được tự động ép kiểu và đưa về giá trị mặc định hợp lệ là `page = 1`.
3. **Trang vượt quá tổng số trang (`page = 999`):** Bộ điều khiển phân trang khóa nút "Sau →" (disabled) khi `page >= totalPages`, không cho phép người dùng chuyển tiếp.
4. **Không có sản phẩm nào (empty state):** Hiển thị màn hình rỗng trực quan (`data-testid="empty-state"`) kèm nút bấm "Xóa tất cả bộ lọc" để người dùng quay lại trạng thái ban đầu.
5. **API máy chủ lỗi 500 (`npm run api:loi`):** Bắt lỗi chính xác và hiển thị thông báo lỗi tại `data-testid="error-message"` kèm nút "Thử lại" (`data-testid="retry-button"`).
6. **Mạng chậm hoặc request cũ trả về sau (`npm run api:cham`):** Hủy request cũ thông qua `AbortController` và cờ `isActive`, triệt tiêu hoàn toàn lỗi Race Condition.
7. **Đổi bộ lọc khi đang ở trang cuối:** Khi người dùng thay đổi từ khóa tìm kiếm hoặc chọn danh mục/trạng thái mới, hệ thống tự động reset `page` về 1 trên URL.
8. **Trùng mã SKU khi thêm mới hoặc sửa (Lỗi 409 Conflict):** Hiển thị trực tiếp thông báo lỗi từ server tại `data-testid="field-error-sku"` và giữ nguyên toàn bộ dữ liệu người dùng đã nhập trên form.
9. **Khóa nút Submit khi đang gửi form:** Thêm cờ `submitting` vô hiệu hóa nút submit (`disabled`), ngăn chặn người dùng bấm liên tục tạo ra nhiều request trùng lặp.
10. **Xóa sản phẩm:** Tự xây dựng hộp thoại xác nhận Modal (`data-testid="confirm-dialog"`, `confirm-yes`, `confirm-no`), tuyệt đối không dùng `window.confirm` hay `window.alert`.
