
export default function ProductForm() {

    const handleSubmit = (e) => {
        e.preventDefault();
    }
    return (
        <form onSubmit={handleSubmit}>
            <label>Form Thêm sản phẩm</label>
            <div>
                <label>Tên sản phẩm</label>
                <input type={"text"} placeholder="Tên sản phẩm" />
            </div>
            <div>
                <label>SKU</label>
                <input type={"text"} placeholder="SKU" />
            </div>
            <div>
                <label>Danh mục</label>
                <select name="category" >
                    <option value="">-- Chọn danh mục --</option>
                    <option value="keyboard">Văn họcl (novel)</option>
                    <option value="mouse">Truyện tranh (comic)</option>
                    <option value="monitor">Kỹ năng (skill)</option>
                    <option value="desk">Khoa học (science)</option>
                    <option value="chair">Thiếu nhi (kids)</option>
                </select>
            </div>
            <div>
                <label>Giá</label>
                <input type={"number"} placeholder="Giá" />
            </div>
            <div>
                <label>Tồn kho</label>
                <input type={"number"} placeholder="Tồn kho" />
            </div>
            <div>
                <label>Trạng thái</label>
                <select>
                    <option>Hoạt động</option>
                    <option>Không hoạt động</option>
                </select>
            </div>
            <button type="submit">Thêm sản phẩm</button>
        </form>
    )
}