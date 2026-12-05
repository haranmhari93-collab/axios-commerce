
import React from "react";
import ProductList from "./ProductList";

function Products() {

    return (

        <div className="page-container">

            <h1 className="page-title">
                Our Products
            </h1>

            <p className="page-description">
                Explore our latest collection.
            </p>

            <ProductList isAdmin={false} />

        </div>

    );

}

export default Products;
