import React, { useState } from "react";
import { Link } from "react-router-dom";
import WishlistButton from "./WishlistButton";
import ProductDescription from "./ProductDescription";
import { addToCart, getWishlist, toggleWishlist } from "./shopStorage";

function Wishlist() {
    const [products, setProducts] = useState(getWishlist);
    const [cartFeedback, setCartFeedback] = useState({});

    const handleWishlistToggle = (product) => {
        setProducts(toggleWishlist(product));
    };

    const handleAddToCart = (product) => {
        const added = addToCart(product);
        setCartFeedback((previous) => ({
            ...previous,
            [product.id]: added ? "Added to cart" : "Already in cart"
        }));
    };

    return (
        <main className="wishlist-page">
            <header className="wishlist-heading">
                <span className="small-heading">YOUR SAVED FINDS</span>
                <h1>Liked Products</h1>
                <p>Keep the pieces you love close by.</p>
            </header>

            {products.length === 0 ? (
                <section className="wishlist-empty">
                    <span className="wishlist-empty-icon" aria-hidden="true">♡</span>
                    <h2>Your wishlist is waiting</h2>
                    <p>Tap the heart on a product to save it here.</p>
                    <Link to="/products" className="hero-button">
                        Explore products
                    </Link>
                </section>
            ) : (
                <div className="product-container wishlist-grid">
                    {products.map((product) => (
                        <article className="product-card" key={product.id}>
                            <WishlistButton
                                product={product}
                                isWishlisted
                                onToggle={handleWishlistToggle}
                            />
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
                            <ProductDescription description={product.description} />
                            <div className="product-card-actions">
                                <button
                                    type="button"
                                    className="card-add-cart"
                                    onClick={() => handleAddToCart(product)}
                                >
                                    {cartFeedback[product.id] || "Add to cart"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </main>
    );
}

export default Wishlist;
