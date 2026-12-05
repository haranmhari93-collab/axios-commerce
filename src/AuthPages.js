import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";

function getReturnPath(location, fallback) {
    const from = location.state && location.state.from;
    if (!from || typeof from.pathname !== "string" || !from.pathname.startsWith("/") || from.pathname.startsWith("//")) {
        return fallback;
    }

    return `${from.pathname}${from.search || ""}${from.hash || ""}`;
}

function AuthPage({ mode }) {
    const isSignUp = mode === "signup";
    const { user, signIn, signUp } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [wasAlreadySignedIn] = useState(Boolean(user));
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (wasAlreadySignedIn) {
            navigate(isSignUp ? "/profile" : "/", { replace: true });
        }
    }, [isSignUp, navigate, wasAlreadySignedIn]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setErrorMessage("");

        if (isSignUp && password !== confirmPassword) {
            setErrorMessage("Passwords do not match.");
            return;
        }

        setIsSubmitting(true);
        try {
            if (isSignUp) {
                await signUp(username, password);
            } else {
                await signIn(username, password);
            }

            navigate(
                getReturnPath(location, isSignUp ? "/profile" : "/"),
                { replace: true }
            );
        } catch (error) {
            setErrorMessage(error.message || "Unable to complete sign in. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="auth-page">
            <section className="auth-card">
                <span className="small-heading">SHOPZONE ACCOUNT</span>
                <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
                <p className="auth-intro">
                    {isSignUp
                        ? "Sign up with a username and password to manage your account."
                        : "Sign in to continue to your account."}
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <label htmlFor="auth-username">Username</label>
                    <input
                        id="auth-username"
                        name="username"
                        type="text"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        autoComplete="username"
                        autoCapitalize="none"
                        spellCheck="false"
                        minLength={3}
                        maxLength={30}
                        required
                    />

                    <label htmlFor="auth-password">Password</label>
                    <input
                        id="auth-password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete={isSignUp ? "new-password" : "current-password"}
                        minLength={8}
                        required
                    />

                    {isSignUp && (
                        <>
                            <label htmlFor="auth-confirm-password">Confirm password</label>
                            <input
                                id="auth-confirm-password"
                                name="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(event) => setConfirmPassword(event.target.value)}
                                autoComplete="new-password"
                                minLength={8}
                                required
                            />
                        </>
                    )}

                    {errorMessage && (
                        <p className="auth-error" role="alert">{errorMessage}</p>
                    )}

                    <button className="auth-submit" type="submit" disabled={isSubmitting}>
                        {isSubmitting
                            ? "Please wait..."
                            : isSignUp
                                ? "Create account"
                                : "Sign in"}
                    </button>
                </form>

                <p className="auth-switch">
                    {isSignUp ? "Already have an account?" : "New to SHOPZONE?"}{" "}
                    <Link
                        to={isSignUp ? "/login" : "/signup"}
                        state={location.state}
                    >
                        {isSignUp ? "Sign in" : "Create an account"}
                    </Link>
                </p>

                <p className="auth-demo-notice">
                    Demo authentication only: accounts are stored in this browser. Do not use a real password.
                </p>
            </section>
        </main>
    );
}

export function LoginPage() {
    return <AuthPage mode="login" />;
}

export function SignupPage() {
    return <AuthPage mode="signup" />;
}
