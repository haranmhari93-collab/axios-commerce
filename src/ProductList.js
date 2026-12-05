
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "./api/axiosInstance";
import WishlistButton from "./WishlistButton";
import ProductDescription from "./ProductDescription";
import { addToCart, getWishlist, toggleWishlist } from "./shopStorage";
import { useAuth } from "./AuthContext";

function CategoryIcon({ category }) {
    const normalizedCategory = String(category).toLowerCase();
    let icon;

    if (category === "All") {
        icon = <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" />;
    } else if (normalizedCategory.includes("elect")) {
        icon = <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>;
    } else if (normalizedCategory.includes("jewel")) {
        icon = <path d="m6 3-4 6 10 12L22 9l-4-6H6ZM2 9h20M10 3l-2 6 4 12 4-12-4-6" />;
    } else if (normalizedCategory.includes("cloth") || normalizedCategory.includes("apparel")) {
        icon = <path d="m8 4 4-2 4 2 5 3-2 5-3-1v11H8V11l-3 1-2-5 5-3Z" />;
    } else {
        icon = <path d="M4 5h16v14H4zM8 9h8M8 13h5" />;
    }

    return (
        <svg viewBox="0 0 24 24" aria-hidden="true">
            {icon}
        </svg>
    );
}

function ProductList({ isAdmin = false, refreshSignal = 0 }) {

    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [expandedProductId, setExpandedProductId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [wishlist, setWishlist] = useState(getWishlist);
    const [cartFeedback, setCartFeedback] = useState({});

    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();

    const requireSignIn = () => {
        navigate("/login", { state: { from: location } });
    };

    // GET PRODUCTS
    useEffect(() => {

        setLoading(true);
        setError("");

        axiosInstance.get("/products")
            .then((response) => {
                setProducts(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.log("API Error:", error);
                setError("Unable to load products. Start the app with `npm start` to run the products API.");
                setLoading(false);
            });

    }, [refreshSignal]);

    // DELETE PRODUCT
    const handleDelete = async (id) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this product?"
        );

        if (confirmDelete) {

            try {

                await axiosInstance.delete(`/products/${id}`);

                setProducts((prevProducts) =>
                    prevProducts.filter(
                        (product) => product.id.toString() !== id.toString()
                    )
                );

                alert("Product Deleted Successfully!");

            } catch (error) {

                console.log("Delete Error:", error);
                alert("Unable to delete product!");

            }

        }

    };

    // EDIT PRODUCT
    const handleEdit = (id) => {
        navigate(`/admin/edit/${id}`);
    };

    const handleWishlistToggle = (product) => {
        if (!user) {
            requireSignIn();
            return;
        }
        setWishlist(toggleWishlist(product));
    };

    const handleAddToCart = (product) => {
        const added = addToCart(product);
        setCartFeedback((previous) => ({
            ...previous,
            [product.id]: added ? "Added to cart" : "Already in cart"
        }));
    };

    const handleSearchChange = (event) => {
        setSearch(event.target.value);
        setExpandedProductId(null);
    };

    const handleCategoryChange = (nextCategory) => {
        setCategory(nextCategory);
        setExpandedProductId(null);
    };

    // CATEGORY LIST
    const categories = [
        "All",
        ...new Set(
            products.map((product) => product.category)
        )
    ];

    // SEARCH AND FILTER
    const filteredProducts = products.filter((product) => {

        const searchMatch = product.title
            .toLowerCase()
            .includes(search.toLowerCase());

        const categoryMatch =
            category === "All" ||
            product.category === category;

        return searchMatch && categoryMatch;

    });

    if (loading) {
        return (
            <div className="product-list-state" role="status">
                <h2>Loading Products...</h2>
            </div>
        );
    }

    if (error) {
        return (
            <div className="product-list-state product-list-state--error" role="alert">
                <p>{error}</p>
            </div>
        );
    }

    const productGrid = (
        <div className={`product-container${isAdmin ? "" : " product-container-catalog"}`}>
            {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                    const isDescriptionExpanded = expandedProductId === product.id;

                    return (
                        <div
                            className={`product-card${isDescriptionExpanded ? " product-card-description-expanded" : ""}`}
                            key={product.id}
                        >
                            {!isAdmin && (
                                <WishlistButton
                                    product={product}
                                    isWishlisted={wishlist.some(
                                        (item) => String(item.id) === String(product.id)
                                    )}
                                    onToggle={handleWishlistToggle}
                                />
                            )}

                            <Link
                                to={`/product/${product.id}`}
                                className="product-link"
                            >
                                <img
                                    src={product.image}
                                    alt={product.title}
                                    className="product-image"
                                />
                                <h3>{product.title}</h3>
                                <h4>₹{product.price}</h4>
                                <span>{product.category}</span>
                            </Link>

                            <ProductDescription
                                description={product.description}
                                expanded={isDescriptionExpanded}
                                onToggle={() => setExpandedProductId(
                                    isDescriptionExpanded ? null : product.id
                                )}
                            />

                            {!isAdmin && (
                                <div className="product-card-actions">
                                    <button
                                        type="button"
                                        className="card-add-cart"
                                        onClick={() => handleAddToCart(product)}
                                    >
                                        {cartFeedback[product.id] || "Add to cart"}
                                    </button>
                                </div>
                            )}

                            {isAdmin && (
                                <div className="admin-product-actions">
                                    <button
                                        className="delete-btn"
                                        onClick={() => handleDelete(product.id)}
                                    >
                                        Delete Product
                                    </button>
                                    <button
                                        className="edit-btn"
                                        onClick={() => handleEdit(product.id)}
                                    >
                                        Edit Product
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })
            ) : (
                <p className="no-products">
                    No Products Found!
                </p>
            )}
        </div>
    );

    return (
        <div className={`product-list${isAdmin ? " product-list-admin" : ""}`}>
            {isAdmin ? (
                <>
                    <div className="product-toolbar">
                        <input
                            type="search"
                            aria-label="Search products"
                            placeholder="Search products..."
                            value={search}
                            onChange={handleSearchChange}
                        />
                        <select
                            aria-label="Filter products by category"
                            value={category}
                            onChange={(event) => handleCategoryChange(event.target.value)}
                        >
                            {categories.map((item, index) => (
                                <option key={index} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>
                    {productGrid}
                </>
            ) : (
                <section className="product-results" aria-label="Products">
                    <div className="product-toolbar product-catalog-toolbar">
                        <label className="product-search-field">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10.8" cy="10.8" r="6.8" />
                                <path d="m16 16 5 5" />
                            </svg>
                            <input
                                type="search"
                                aria-label="Search products"
                                placeholder="Search products by name..."
                                value={search}
                                onChange={handleSearchChange}
                            />
                        </label>
                    </div>
                    <nav className="product-category-toolbar" aria-label="Product categories">
                        <h2>Categories</h2>
                        <div className="product-category-list">
                            {categories.map((item) => (
                                <button
                                    type="button"
                                    className={`product-category-button${category === item ? " is-active" : ""}`}
                                    aria-pressed={category === item}
                                    key={item}
                                    onClick={() => handleCategoryChange(item)}
                                >
                                    <CategoryIcon category={item} />
                                    <span>{item}</span>
                                </button>
                            ))}
                        </div>
                    </nav>
                    {productGrid}
                </section>
            )}
        </div>
    );
}

export default ProductList;
