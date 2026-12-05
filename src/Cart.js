
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getPaymentSettings, placeDemoOrder } from "./shopStorage";
import { getUserStorageKey } from "./authStorage";
import { useAuth } from "./AuthContext";

function Cart() {

    const location = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [cart, setCart] = useState([]);
    const [orderNotice, setOrderNotice] = useState("");
    const [paymentSettings] = useState(getPaymentSettings);
    const [checkoutOpen, setCheckoutOpen] = useState(
        () => new URLSearchParams(location.search).get("checkout") === "1"
    );
    const [selectedPayment, setSelectedPayment] = useState(
        () => new URLSearchParams(location.search).get("payment") || ""
    );
    const [paymentError, setPaymentError] = useState("");

    // LOAD CART DATA
    useEffect(() => {

        const savedCart =
            JSON.parse(localStorage.getItem(getUserStorageKey("cart")) || "[]");

        setCart(savedCart);

    }, []);

    // UPDATE CART
    const updateCart = (updatedCart) => {

        setCart(updatedCart);

        localStorage.setItem(
            getUserStorageKey("cart"),
            JSON.stringify(updatedCart)
        );

    };

    // INCREASE QUANTITY
    const increaseQuantity = (id) => {

        const updatedCart = cart.map((item) => {

            if (item.id === id) {
                return {
                    ...item,
                    quantity: item.quantity + 1
                };
            }

            return item;

        });

        updateCart(updatedCart);

    };

    // DECREASE QUANTITY
    const decreaseQuantity = (id) => {

        const updatedCart = cart.map((item) => {

            if (item.id === id && item.quantity > 1) {
                return {
                    ...item,
                    quantity: item.quantity - 1
                };
            }

            return item;

        });

        updateCart(updatedCart);

    };

    // REMOVE PRODUCT
    const removeProduct = (id) => {

        const updatedCart = cart.filter(
            (item) => item.id !== id
        );

        updateCart(updatedCart);

    };

    const isGpayAvailable = Boolean(
        paymentSettings.gpayQr || paymentSettings.gpayNumber || paymentSettings.gpayUpiId
    );
    const isPhonePeAvailable = Boolean(
        paymentSettings.phonepeQr || paymentSettings.phonepeNumber || paymentSettings.phonepeUpiId
    );

    const selectedProvider = selectedPayment === "gpay"
        ? {
            label: "Google Pay",
            qr: paymentSettings.gpayQr,
            number: paymentSettings.gpayNumber,
            upiId: paymentSettings.gpayUpiId
        }
        : selectedPayment === "phonepe"
            ? {
                label: "PhonePe",
                qr: paymentSettings.phonepeQr,
                number: paymentSettings.phonepeNumber,
                upiId: paymentSettings.phonepeUpiId
            }
            : null;

    const handlePaymentSelection = (method) => {
        setSelectedPayment(method);
        setPaymentError("");
    };

    const handlePlaceOrder = () => {
        if (!user) {
            navigate("/login", {
                state: {
                    from: {
                        pathname: "/cart",
                        search: `?checkout=1&payment=${encodeURIComponent(selectedPayment)}`
                    }
                }
            });
            return;
        }

        if (!selectedPayment) {
            setPaymentError("Choose a payment method to continue.");
            return;
        }

        if (
            (selectedPayment === "gpay" && !isGpayAvailable) ||
            (selectedPayment === "phonepe" && !isPhonePeAvailable)
        ) {
            setPaymentError("This payment method has not been configured yet.");
            return;
        }

        const methodLabel = selectedPayment === "cod"
            ? "Cash on delivery"
            : selectedProvider.label;

        let order;
        try {
            order = placeDemoOrder(cart, {
                method: selectedPayment,
                label: methodLabel
            });
        } catch (error) {
            setPaymentError(error.message);
            return;
        }

        setCart([]);
        setCheckoutOpen(false);
        setSelectedPayment("");
        setOrderNotice(selectedPayment === "cod"
            ? `COD order ${order.id} saved. Pay when it is delivered.`
            : `${methodLabel} order ${order.id} saved. Payment has not been verified by this demo.`);
    };

    // TOTAL PRICE
    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (

        <div className="cart-page">

            <h1 className="page-title">Shopping Cart</h1>

            <p className="page-description">
                Review your selected products.
            </p>

            {orderNotice && (
                <p className="order-notice" role="status">
                    {orderNotice}{" "}
                    <Link to="/history">View purchase history</Link>
                </p>
            )}

            {cart.length === 0 ? (

                <div className="empty-cart">

                    <h2>Your Cart is Empty!</h2>

                    <p>Discover something special for yourself.</p>

                    <Link to="/products" className="hero-button">
                        Continue Shopping
                    </Link>

                </div>

            ) : (

                <div className="cart-layout">

                    {/* CART PRODUCTS */}

                    <div className="cart-items">

                        {cart.map((item) => (

                            <div className="cart-item" key={item.id}>

                                <img
                                    src={item.image}
                                    alt={item.title}
                                />

                                <div className="cart-item-info">

                                    <h3>{item.title}</h3>

                                    <p>₹{item.price}</p>

                                    <div className="quantity-control">

                                        <button
                                            onClick={() => decreaseQuantity(item.id)}
                                        >
                                            −
                                        </button>

                                        <span>{item.quantity}</span>

                                        <button
                                            onClick={() => increaseQuantity(item.id)}
                                        >
                                            +
                                        </button>

                                    </div>

                                    <button
                                        className="remove-btn"
                                        onClick={() => removeProduct(item.id)}
                                    >
                                        Remove
                                    </button>

                                </div>

                                <h4>
                                    ₹{item.price * item.quantity}
                                </h4>

                            </div>

                        ))}

                    </div>

                    {/* CART SUMMARY */}

                    <div className="cart-summary">

                        <h2>Order Summary</h2>

                        <div>
                            <span>Total Items</span>
                            <span>
                                {cart.reduce(
                                    (total, item) => total + item.quantity,
                                    0
                                )}
                            </span>
                        </div>

                        <div>
                            <span>Subtotal</span>
                            <span>₹{totalPrice}</span>
                        </div>

                        <div className="cart-total">
                            <span>Total Amount</span>
                            <h3>₹{totalPrice}</h3>
                        </div>

                        {!checkoutOpen ? (
                            <>
                                <p className="checkout-note">
                                    Select a payment method on the next step. You can add items as a guest; sign in is required to confirm the order.
                                </p>
                                <button
                                    type="button"
                                    className="checkout-btn"
                                    onClick={() => {
                                        setCheckoutOpen(true);
                                        setPaymentError("");
                                    }}
                                >
                                    Continue to payment
                                </button>
                            </>
                        ) : (
                            <section className="payment-checkout">
                                <div className="payment-checkout-heading">
                                    <h3>Choose payment method</h3>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCheckoutOpen(false);
                                            setSelectedPayment("");
                                            setPaymentError("");
                                        }}
                                    >
                                        Back
                                    </button>
                                </div>

                                <div className="payment-method-options">
                                    <button
                                        type="button"
                                        className={`payment-method-option${selectedPayment === "gpay" ? " is-selected" : ""}`}
                                        aria-pressed={selectedPayment === "gpay"}
                                        disabled={!isGpayAvailable}
                                        onClick={() => handlePaymentSelection("gpay")}
                                    >
                                        <span className="payment-method-icon payment-gpay-icon" aria-hidden="true">G</span>
                                        <span className="payment-method-copy">
                                            <strong>Google Pay</strong>
                                            <small>{isGpayAvailable ? "UPI payment" : "Not set up by admin"}</small>
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`payment-method-option${selectedPayment === "phonepe" ? " is-selected" : ""}`}
                                        aria-pressed={selectedPayment === "phonepe"}
                                        disabled={!isPhonePeAvailable}
                                        onClick={() => handlePaymentSelection("phonepe")}
                                    >
                                        <span className="payment-method-icon payment-phonepe-icon" aria-hidden="true">P</span>
                                        <span className="payment-method-copy">
                                            <strong>PhonePe</strong>
                                            <small>{isPhonePeAvailable ? "UPI payment" : "Not set up by admin"}</small>
                                        </span>
                                    </button>
                                    <button
                                        type="button"
                                        className={`payment-method-option${selectedPayment === "cod" ? " is-selected" : ""}`}
                                        aria-pressed={selectedPayment === "cod"}
                                        onClick={() => handlePaymentSelection("cod")}
                                    >
                                        <span className="payment-method-icon payment-cod-icon" aria-hidden="true">
                                            <svg viewBox="0 0 24 24">
                                                <path d="M3 8.5 12 4l9 4.5v11H3v-11Z" />
                                                <path d="M3 8.5 12 13l9-4.5M12 13v6.5" />
                                            </svg>
                                        </span>
                                        <span className="payment-method-copy">
                                            <strong>Cash on delivery</strong>
                                            <small>Pay when your order arrives</small>
                                        </span>
                                    </button>
                                </div>

                                {selectedProvider && (
                                    <div className="payment-instructions">
                                        <h4>Pay with {selectedProvider.label}</h4>
                                        {selectedProvider.qr ? (
                                            <figure className="payment-qr-display">
                                                <img src={selectedProvider.qr} alt={`${selectedProvider.label} payment QR code`} />
                                                <figcaption>Scan this QR using {selectedProvider.label}</figcaption>
                                            </figure>
                                        ) : (
                                            <p className="payment-qr-missing">
                                                No QR uploaded. Use the account details below in your payment app.
                                            </p>
                                        )}
                                        <dl className="payment-recipient-details">
                                            {paymentSettings.payeeName && (
                                                <div>
                                                    <dt>Payee name</dt>
                                                    <dd>{paymentSettings.payeeName}</dd>
                                                </div>
                                            )}
                                            {selectedProvider.upiId && (
                                                <div>
                                                    <dt>UPI ID</dt>
                                                    <dd>{selectedProvider.upiId}</dd>
                                                </div>
                                            )}
                                            {selectedProvider.number && (
                                                <div>
                                                    <dt>Phone number</dt>
                                                    <dd>{selectedProvider.number}</dd>
                                                </div>
                                            )}
                                            {paymentSettings.accountNumber && (
                                                <div>
                                                    <dt>Bank account</dt>
                                                    <dd>{paymentSettings.accountNumber}</dd>
                                                </div>
                                            )}
                                            {paymentSettings.bankName && (
                                                <div>
                                                    <dt>Bank</dt>
                                                    <dd>{paymentSettings.bankName}</dd>
                                                </div>
                                            )}
                                            {paymentSettings.ifscCode && (
                                                <div>
                                                    <dt>IFSC</dt>
                                                    <dd>{paymentSettings.ifscCode}</dd>
                                                </div>
                                            )}
                                        </dl>
                                        <p className="payment-demo-warning">
                                            Manual demo only: this app cannot confirm whether a UPI transfer succeeded.
                                        </p>
                                    </div>
                                )}

                                {selectedPayment === "cod" && (
                                    <div className="payment-cod-message">
                                        <strong>Cash on delivery selected</strong>
                                        <p>You will pay the delivery person when your order arrives.</p>
                                    </div>
                                )}

                                {paymentError && <p className="payment-checkout-error" role="alert">{paymentError}</p>}

                                {selectedPayment && (
                                    <button
                                        type="button"
                                        className="checkout-btn"
                                        onClick={handlePlaceOrder}
                                    >
                                        {!user
                                            ? "Sign in to confirm order"
                                            : selectedPayment === "cod"
                                                ? "Place COD order"
                                                : "I have paid — save demo order"}
                                    </button>
                                )}
                            </section>
                        )}

                        <Link to="/products" className="continue-link">
                            Continue Shopping
                        </Link>

                    </div>

                </div>

            )}

        </div>

    );

}

export default Cart;
