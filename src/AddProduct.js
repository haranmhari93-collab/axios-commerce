
import React, { useState } from "react";
import axiosInstance from "./api/axiosInstance";

function AddProduct({ onProductAdded }) {

    const [title, setTitle] = useState("");
    const [price, setPrice] = useState("");
    const [category, setCategory] = useState("");
    const [image, setImage] = useState("");
    const [description, setDescription] = useState("");

    const handleSubmit = async (e) => {

        e.preventDefault();

        const newProduct = {
            title,
            price: Number(price),
            category,
            image,
            description
        };

        try {

            await axiosInstance.post("/products", newProduct);

            alert("Product Added Successfully!");

            setTitle("");
            setPrice("");
            setCategory("");
            setImage("");
            setDescription("");

            if (onProductAdded) {
                onProductAdded();
            }

        } catch (error) {

            console.error("Add Product Error:", error);
            alert("Product Add Failed!");

        }

    };

    return (

        <form
            className="admin-product-form"
            onSubmit={handleSubmit}
        >

            {/* PRODUCT TITLE */}

            <div className="admin-form-group">

                <label>Product Title</label>

                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter product title"
                    required
                />

            </div>

            {/* PRODUCT PRICE */}

            <div className="admin-form-group">

                <label>Product Price</label>

                <input
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Enter product price"
                    min="0"
                    required
                />

            </div>

            {/* CATEGORY */}

            <div className="admin-form-group">

                <label>Category</label>

                <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Enter product category"
                    required
                />

            </div>

            {/* PRODUCT IMAGE URL */}

            <div className="admin-form-group">

                <label>Product Image URL</label>

                <input
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="Paste product image URL"
                    required
                />

            </div>

            {/* DESCRIPTION */}

            <div className="admin-form-group">

                <label>Description</label>

                <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter product description"
                    required
                />

            </div>

            {/* ADD BUTTON */}

            <button
                type="submit"
                className="admin-add-btn"
            >
                + Add Product
            </button>

        </form>

    );

}

export default AddProduct;
