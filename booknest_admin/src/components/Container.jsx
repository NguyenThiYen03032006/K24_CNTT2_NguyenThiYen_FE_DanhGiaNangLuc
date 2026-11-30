import TableProduct from "./TableProduct.jsx";
import sampleProducts from "../data/sample.js";
import {useEffect, useState} from "react";
import axios from "../api/axiosClient.js";
import ProductForm from "./ProductForm.jsx";
export default function Container(){
    const [products, setProducts] = useState([]);
    const [openForm, setOpenForm] = useState(false);
    const fetchProducts = async () => {
        try {
            const res=await axios.get('/products');
            setProducts(res.data.data || []);
        }catch (error) {
            console.error('Loi, Khong lay duoc danh sach: ',error);
        }
    }
    useEffect(()=>{
        fetchProducts();
    },[]);
    return (
        <div className='container'>
            <div className='container-header'>
                <h2>
                    Sản Phẩm
                </h2>
                <button className='btn-add' onClick={() => setOpenForm(true)}>
                    Thêm sản phẩm
                </button>
            </div>

            {openForm ? <div>
                <button onClick={() => setOpenForm(false)}> Đóng</button>
                <ProductForm/>
            </div> : null}
            {/*<TableProduct products={sampleProducts} />*/}
            <TableProduct products={products} />
        </div>
    )
}