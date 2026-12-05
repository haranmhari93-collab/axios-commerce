
import React, { useState } from "react";
import AddProduct from "./AddProduct";
import PaymentSettings from "./PaymentSettings";
import ProductList from "./ProductList";

function Admin() {

    const [refreshSignal, setRefreshSignal] = useState(0);

    const handleProductAdded = () => {
        setRefreshSignal((prev) => prev + 1);
    };

    return (
        <div className="admin-page">

            <div className="admin-header">
                <div>
                    <h1>Admin Dashboard</h1>
                    <p>Manage your SHOPZONE products</p>
                </div>

                <div className="admin-header-icon">
                    ⚙️
                </div>
            </div>

            <div className="admin-content">

                <section className="admin-add-section">
                    <h2>➕ Add New Product</h2>

                    <AddProduct
                        onProductAdded={handleProductAdded}
                    />
                </section>

                <PaymentSettings />

                <section className="admin-products-section">
                    <h2>📦 Manage Products</h2>

                    <ProductList
                        isAdmin={true}
                        refreshSignal={refreshSignal}
                    />
                </section>

            </div>

        </div>
    );
}

export default Admin;
