import ProductRow from "./ProductRow.jsx";

export default function TableProduct({products}) {
    return (
        <div>
            <table className='tableProduct'>
                <thead>
                    <tr>
                        <th>Tên</th>
                        <th>SKU</th>
                        <th>Danh mục</th>
                        <th>Giá</th>
                        <th>Tồn kho</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                    </tr>
                </thead>
                <tbody>
                {products.map((product)=>(
                    <ProductRow
                        key={product.id}
                        product={product}

                    />
                ))}
                </tbody>
            </table>
        </div>
    );
}