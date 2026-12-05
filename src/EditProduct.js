
import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axiosInstance from "./api/axiosInstance";

function EditProduct() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState({
        title: "",
        price: "",
        category: "",
        image: "",
        description: ""
    });

    const [loading, setLoading] = useState(true);

    // GET SINGLE PRODUCT
    useEffect(() => {

        axiosInstance.get(`/products/${id}`)
            .then((response) => {
                setProduct(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.log("Product Error:", error);
                setLoading(false);
            });

    }, [id]);

    // INPUT CHANGE
    const handleChange = (e) => {

        setProduct({
            ...product,
            [e.target.name]: e.target.value
        });

    };

    // UPDATE PRODUCT
    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            await axiosInstance.put(
                `/products/${id}`,
                {
                    ...product,
                    price: Number(product.price)
                }
            );

            alert("Product Updated Successfully!");

            navigate("/admin");

        } catch (error) {

            console.log("Update Error:", error);
            alert("Unable to update product!");

        }

    };

    if (loading) {
        return (
            <main className="page-state" role="status">
                <h2>Loading Product...</h2>
            </main>
        );
    }

    if (!product.title) {
        return (
            <main className="page-state page-state--error" role="alert">
                <h2>Product Not Found!</h2>
                <Link to="/admin" className="text-link">Back to dashboard</Link>
            </main>
        );
    }

    return (

        <div className="edit-product-page">

            <h1 className="page-title">
                Edit Product
            </h1>

            <p className="page-description">
                Update your product information.
            </p>

            <form
                className="edit-product-form"
                onSubmit={handleSubmit}
            >

                <label>Product Name</label>

                <input
                    type="text"
                    name="title"
                    value={product.title}
                    onChange={handleChange}
                    required
                />

                <label>Product Price</label>

                <input
                    type="number"
                    name="price"
                    value={product.price}
                    onChange={handleChange}
                    required
                />

                <label>Category</label>

                <select
                    name="category"
                    value={product.category}
                    onChange={handleChange}
                    required
                >
                    <option value="">Select Category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Bags">Bags</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Beauty">Beauty</option>
                </select>

                <label>Product Image URL</label>

                <input
                    type="url"
                    name="image"
                    value={product.image}
                    onChange={handleChange}
                    required
                />

                <label>Product Description</label>

                <textarea
                    name="description"
                    value={product.description}
                    onChange={handleChange}
                    rows="5"
                    required
                />

                <button
                    type="submit"
                    className="update-btn"
                >
                    Update Product
                </button>

                <Link
                    to="/admin"
                    className="cancel-link"
                >
                    Cancel
                </Link>

            </form>

        </div>

    );

}

export default EditProduct;
