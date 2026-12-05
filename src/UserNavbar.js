
import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";


function UserNavbar() {

    const [menuOpen, setMenuOpen] = useState(false);
    const { user, signOut } = useAuth();
    const navigate = useNavigate();

    const closeMenu = () => {
        setMenuOpen(false);
    };

    const handleSignOut = () => {
        signOut();
        closeMenu();
        navigate("/");
    };

    return (
        <header className="shopzone-navbar">

            <div className="navbar-container">

                {/* SHOPZONE LOGO */}
                <Link to="/" className="navbar-logo" onClick={closeMenu}>
                    <span className="brand-wordmark" aria-label="SHOPZONE">
                        <span className="brand-wordmark-main">
                            SHOP<span>ZONE</span>
                        </span>
                        <span className="brand-wordmark-caption">
                            CURATED EVERYDAY LIVING
                        </span>
                    </span>
                </Link>

                {/* CENTER NAVIGATION */}
                <nav className={`navbar-links ${menuOpen ? "active" : ""}`}>

                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            isActive ? "nav-link active-link" : "nav-link"
                        }
                        onClick={closeMenu}
                    >
                        Home
                    </NavLink>

                    <NavLink
                        to="/products"
                        className={({ isActive }) =>
                            isActive ? "nav-link active-link" : "nav-link"
                        }
                        onClick={closeMenu}
                    >
                        Products
                    </NavLink>

                    <NavLink
                        to="/about"
                        className={({ isActive }) =>
                            isActive ? "nav-link active-link" : "nav-link"
                        }
                        onClick={closeMenu}
                    >
                        About
                    </NavLink>

                    {user ? (
                        <>
                            <span className="nav-user-greeting">Hi, {user.username}</span>
                            <button
                                type="button"
                                className="nav-link nav-signout"
                                onClick={handleSignOut}
                            >
                                Sign out
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink
                                to="/login"
                                className={({ isActive }) =>
                                    isActive ? "nav-link active-link" : "nav-link"
                                }
                                onClick={closeMenu}
                            >
                                Sign in
                            </NavLink>
                            <NavLink
                                to="/signup"
                                className={({ isActive }) =>
                                    isActive ? "nav-link active-link" : "nav-link"
                                }
                                onClick={closeMenu}
                            >
                                Sign up
                            </NavLink>
                        </>
                    )}

                </nav>

                {/* RIGHT SIDE ICONS */}
                <div className="navbar-actions">

                    {/* WISHLIST */}
                    <Link
                        to="/wishlist"
                        className="navbar-icon wishlist-icon"
                        title="Liked Products"
                        aria-label="Liked products"
                        onClick={closeMenu}
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.8 2.3Z" />
                        </svg>
                    </Link>

                    {/* CART */}
                    <Link
                        to="/cart"
                        className="navbar-icon cart-icon"
                        title="Shopping Cart"
                        onClick={closeMenu}
                    >
                        <svg viewBox="0 0 24 24">
                            <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 8H6" />
                            <circle cx="10" cy="20" r="1.5" />
                            <circle cx="18" cy="20" r="1.5" />
                        </svg>
                    </Link>

                    {/* ADMIN SETTINGS */}
                    <Link
                        to="/admin"
                        className="navbar-icon settings-icon"
                        title="Admin Dashboard"
                        onClick={closeMenu}
                    >
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="12" r="3" />
                            <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.8 1.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.1h-2.6v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-1.8-1.8.1-.1A1.7 1.7 0 0 0 8 15a1.7 1.7 0 0 0-1.5-1H6.4v-2.6h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 1.8-1.8.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.1H15v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.8 1.8-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.1v2.6h-.1a1.7 1.7 0 0 0-1.5 1z" />
                        </svg>
                    </Link>

                    {/* PROFILE */}
                    <Link
                        to="/profile"
                        className="navbar-icon profile-icon"
                        title="My Profile"
                        onClick={closeMenu}
                    >
                        <svg viewBox="0 0 24 24">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4 21a8 8 0 0 1 16 0" />
                        </svg>
                    </Link>

                </div>

                {/* MOBILE MENU BUTTON */}
                <button
                    className={`mobile-menu-btn ${menuOpen ? "open" : ""}`}
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation menu"
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

            </div>

        </header>
    );
}

export default UserNavbar;
