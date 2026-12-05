
import React from "react";
import { Link } from "react-router-dom";

function Home() {

    return (

        <div className="home-page">

            <section className="luxury-hero">

                <div className="hero-image"></div>

                <div className="hero-content">

                    <span className="hero-tag">
                        THE NEW COLLECTION — 2026
                    </span>

                    <h1>
                        Elevate Your
                        <br />
                        Everyday <span>Living.</span>
                    </h1>

                    <p>
                        Discover thoughtfully selected products
                        that bring style, quality and comfort
                        into your everyday life.
                    </p>

                    <Link to="/products" className="hero-button">
                        Explore Collection
                        <span> → </span>
                    </Link>

                    <div className="hero-bottom">
                        <span>QUALITY</span>
                        <span>·</span>
                        <span>STYLE</span>
                        <span>·</span>
                        <span>EXPERIENCE</span>
                    </div>

                </div>

                <div className="hero-number">
                    01 / 04
                </div>

            </section>

            <section className="home-intro">

                <div>
                    <span className="small-heading">
                        CURATED FOR YOU
                    </span>

                    <h2>
                        Less ordinary.
                        <br />
                        <span>More extraordinary.</span>
                    </h2>
                </div>

                <p>
                    We believe great products make everyday
                    moments better. Explore our collection
                    and discover something special.
                </p>

            </section>

            <section className="home-feature">

                <div className="feature-image">
                    <img
                        src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=85"
                        alt="Premium fashion collection"
                    />
                </div>

                <div className="feature-content">

                    <span className="small-heading">
                        OUR PHILOSOPHY
                    </span>

                    <h2>
                        Made for
                        <br />
                        <span>your lifestyle.</span>
                    </h2>

                    <p>
                        From everyday essentials to distinctive
                        finds, SHOPZONE brings together products
                        chosen with quality and style in mind.
                    </p>

                    <Link to="/about" className="text-link">
                        Discover Our Story →
                    </Link>

                </div>

            </section>

            <section className="home-cta">

                <span>YOUR NEXT FAVOURITE IS HERE</span>

                <h2>
                    Find something
                    <br />
                    <em>exceptional.</em>
                </h2>

                <Link to="/products" className="hero-button">
                    Shop Now →
                </Link>

            </section>

            <footer className="home-footer">

                <h2>SHOPZONE</h2>

                <p>
                    Quality for everyday living.
                </p>

                <span>© 2026 SHOPZONE. All rights reserved.</span>

            </footer>

        </div>
    );
}

export default Home;
