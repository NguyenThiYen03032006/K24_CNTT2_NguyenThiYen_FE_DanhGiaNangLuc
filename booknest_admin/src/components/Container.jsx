import TableProduct from "./TableProduct.jsx";
import sampleProducts from "../data/sample.js";
export default function Container(){
    return (
        <div className='container'>
            <div className='container-header'>
                <h2>
                    Sản Phẩm
                </h2>
                <button className='btn-add'>Thêm sản phẩm</button>
            </div>
            <TableProduct products={sampleProducts} />
        </div>
    )
}