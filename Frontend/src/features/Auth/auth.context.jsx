import { createContext, useState, useEffect, useCallback } from "react";
import { login, register, logout, getMe } from "./services/auth.api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const handleGetMe = useCallback(async () => {
        try {
            const data = await getMe();
            setUser(data?.user || null);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleRegister = async ({ username, email, password }) => {
        try {
            setLoading(true);
            const data = await register({ username, email, password });
            setUser(data.user);
            return data;
        } catch (err) {
            console.error("Register error:", err.response?.data?.message || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async ({ email, password }) => {
        try {
            setLoading(true);
            const data = await login({ email, password });
            setUser(data.user);
            return data;
        } catch (err) {
            console.error("Login error:", err.response?.data?.message || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            setLoading(true);
            await logout();
            setUser(null);
        } catch (err) {
            console.error("Logout error:", err.message);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        handleGetMe();
    }, [handleGetMe]);

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                loading,
                setLoading,
                handleRegister,
                handleLogin,
                handleLogout,
                handleGetMe
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

