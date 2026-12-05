
import React from "react";
import { BrowserRouter, Routes, Route, Link, Navigate, useLocation } from "react-router-dom";

import Home from "./Home";
import Products from "./Products";
import About from "./About";
import Admin from "./Admin";
import ProductDetails from "./ProductDetails";
import Cart from "./Cart";
import EditProduct from "./EditProduct";
import Profile from "./Profile";
import Wishlist from "./Wishlist";
import OrderHistory from "./OrderHistory";
import UserNavbar from "./UserNavbar";
import { AuthProvider, useAuth } from "./AuthContext";
import { LoginPage, SignupPage } from "./AuthPages";

import "./App.css";

function RequireAuth({ children }) {
    const { user } = useAuth();
    const location = useLocation();

    return user
        ? children
        : <Navigate to="/login" replace state={{ from: location }} />;
}

function App() {

    return (

        <BrowserRouter>
            <AuthProvider>

                <div className="App">

                    <UserNavbar />

                    <Routes>

                        <Route path="/" element={<Home />} />

                        <Route path="/products" element={<Products />} />

                        <Route path="/about" element={<About />} />

                        <Route path="/admin" element={<Admin />} />

                        <Route path="/product/:id" element={<ProductDetails />} />

                        <Route path="/cart" element={<Cart />} />

                        <Route path="/admin/edit/:id" element={<EditProduct />} />

                        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />

                        <Route path="/wishlist" element={<RequireAuth><Wishlist /></RequireAuth>} />

                        <Route path="/history" element={<RequireAuth><OrderHistory /></RequireAuth>} />

                        <Route path="/login" element={<LoginPage />} />

                        <Route path="/signup" element={<SignupPage />} />

                        <Route
                            path="*"
                            element={
                                <main className="page-state page-state--error">
                                    <span className="small-heading">404</span>
                                    <h1>Page not found</h1>
                                    <p>This page may have moved or no longer exists.</p>
                                    <Link to="/" className="hero-button">
                                        Return to home
                                    </Link>
                                </main>
                            }
                        />

                    </Routes>

                </div>
            </AuthProvider>

        </BrowserRouter>
    );
}

export default App;
