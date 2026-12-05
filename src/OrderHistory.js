import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getOrderHistory } from "./shopStorage";

function OrderHistory({ embedded = false }) {
    const [orders] = useState(getOrderHistory);
    const Container = embedded ? "section" : "main";
    const Heading = embedded ? "h2" : "h1";

    return (
        <Container className={`order-history-page${embedded ? " order-history-embedded" : ""}`}>
            <header className="order-history-heading">
                <span className="small-heading">YOUR SHOPPING ACTIVITY</span>
                <Heading>Purchase history</Heading>
                <p>Your recently placed demo orders appear here.</p>
            </header>

            {orders.length === 0 ? (
                <section className="order-history-empty">
                    <h2>No purchases yet</h2>
                    <p>
                        Place a demo order from your cart to see it in your history.
                    </p>
                    <Link to="/products" className="hero-button">
                        Explore products
                    </Link>
                </section>
            ) : (
                <div className="order-history-list">
                    {orders.map((order) => (
                        <article className="order-history-card" key={order.id}>
                            <header className="order-history-card-heading">
                                <div>
                                    <span className="order-history-label">ORDER</span>
                                    <h2>{order.id}</h2>
                                </div>
                                <time dateTime={order.purchasedAt}>
                                    {new Date(order.purchasedAt).toLocaleString()}
                                </time>
                            </header>

                            {order.paymentMethodLabel && (
                                <div className="order-history-payment">
                                    <span>Payment method</span>
                                    <strong>{order.paymentMethodLabel}</strong>
                                    <span className="order-payment-status">{order.paymentStatus}</span>
                                </div>
                            )}

                            <div className="order-history-items">
                                {order.items.map((item) => (
                                    <div
                                        className="order-history-item"
                                        key={`${order.id}-${item.id}`}
                                    >
                                        <img src={item.image} alt="" />
                                        <div>
                                            <h3>{item.title}</h3>
                                            <p>Qty {item.quantity}</p>
                                        </div>
                                        <strong>
                                            ₹{item.price * item.quantity}
                                        </strong>
                                    </div>
                                ))}
                            </div>

                            <div className="order-history-total">
                                <span>Order total</span>
                                <strong>₹{order.total}</strong>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </Container>
    );
}

export default OrderHistory;
