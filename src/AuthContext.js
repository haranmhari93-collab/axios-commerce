import React, { createContext, useContext, useState } from "react";
import {
    getDemoSession,
    registerDemoUser,
    signInDemoUser,
    signOutDemoUser
} from "./authStorage";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(getDemoSession);

    const signUp = async (username, password) => {
        const session = await registerDemoUser(username, password);
        setUser(session);
        return session;
    };

    const signIn = async (username, password) => {
        const session = await signInDemoUser(username, password);
        setUser(session);
        return session;
    };

    const signOut = () => {
        signOutDemoUser();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, signUp, signIn, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside AuthProvider.");
    }
    return context;
}
