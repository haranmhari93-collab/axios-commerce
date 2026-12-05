import React from "react";

function WishlistButton({ product, isWishlisted, onToggle, className = "" }) {
    return (
        <button
            type="button"
            className={`wishlist-toggle ${isWishlisted ? "is-active" : ""} ${className}`}
            aria-label={`${isWishlisted ? "Remove" : "Add"} ${product.title} ${isWishlisted ? "from" : "to"} wishlist`}
            aria-pressed={isWishlisted}
            onClick={() => onToggle(product)}
        >
            <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" />
            </svg>
        </button>
    );
}

export default WishlistButton;
