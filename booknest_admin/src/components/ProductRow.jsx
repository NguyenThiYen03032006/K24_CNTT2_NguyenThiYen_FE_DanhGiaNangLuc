import {categoryNames} from "../data/sample";
export default function ProductRow({product}) {
    const category=categoryNames[product.category];
    const formatPrice= new Intl.NumberFormat('vi-VN').format(product.price)+' đ';
    return(
        <tr>
            <td>{product.name}</td>
            <td>{product.sku}</td>
            <td>{category}</td>
            <td>{formatPrice}</td>
            <td>{product.stock==0?<span style={{color: 'red'}}>Hết sạch</span>: product.stock}</td>
            <td>{
                product.status==='active'?<span style={{color: 'green',backgroundColor:"lightgreen"}}>Đang phát hành</span>:<span style={{backgroundColor:"#eeeeee"}}>Ngừng phát hành</span>}</td>
            <td>
                <button className="btn btn-primary" >Sửa</button>
                <button className="btn btn-danger" >Xóa</button>
            </td>
        </tr>
    )
}