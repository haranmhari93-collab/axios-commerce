
import React, { useEffect, useState } from "react";
import { useParams, Link, useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "./api/axiosInstance";
import WishlistButton from "./WishlistButton";
import { addToCart, getWishlist, toggleWishlist } from "./shopStorage";
import { useAuth } from "./AuthContext";

function ProductDetails() {

    const { id } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [wishlist, setWishlist] = useState(getWishlist);
    const [cartFeedback, setCartFeedback] = useState("");

    const requireSignIn = () => {
        navigate("/login", { state: { from: location } });
    };

    // FETCH SINGLE PRODUCT
    useEffect(() => {

        axiosInstance.get(`/products/${id}`)
            .then((response) => {
                setProduct(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.log("API Error:", error);
                setLoading(false);
            });

    }, [id]);

    // ADD TO CART
    const handleAddToCart = () => {
        const added = addToCart(product);
        setCartFeedback(added ? "Added to cart" : "Already in cart");
    };

    const handleWishlistToggle = (item) => {
        if (!user) {
            requireSignIn();
            return;
        }
        setWishlist(toggleWishlist(item));
    };

    if (loading) {
        return (
            <main className="page-state" role="status">
                <h2>Loading Product...</h2>
            </main>
        );
    }

    if (!product) {
        return (
            <main className="page-state page-state--error" role="alert">
                <h2>Product Not Found!</h2>
                <Link to="/products" className="text-link">Browse products</Link>
            </main>
        );
    }

    return (

        <div className="product-details-page">

            <div className="details-image">
                <WishlistButton
                    product={product}
                    isWishlisted={wishlist.some(
                        (item) => String(item.id) === String(product.id)
                    )}
                    onToggle={handleWishlistToggle}
                    className="details-wishlist-toggle"
                />

                <img
                    src={product.image}
                    alt={product.title}
                />

            </div>

            <div className="details-content">

                <span className="small-heading">
                    {product.category}
                </span>

                <h1>{product.title}</h1>

                <h2>₹{product.price}</h2>

                <p>{product.description}</p>

                <div className="details-actions">
                    <button
                        type="button"
                        className="add-cart-btn"
                        onClick={handleAddToCart}
                    >
                        {cartFeedback || "Add to Cart"}
                    </button>
                    <Link to="/products" className="details-back-link">
                        Back to products
                    </Link>
                </div>

            </div>

        </div>

    );

}

export default ProductDetails;
