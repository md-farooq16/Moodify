import { login, register, logout, getMe } from "../services/auth.api";
import { useContext, useEffect, useCallback } from "react";
import { AuthContext } from "../auth.context";

export const useAuth = () => {
    const { user, setUser, loading, setLoading } = useContext(AuthContext);

    async function handleRegister({ username, email, password }) {
        try {
            setLoading(true);
            const data = await register({ username, email, password });
            setUser(data.user);
        } catch (err) {
            console.error("Register error:", err.response?.data?.message || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }

    async function handleLogin({ email, password }) {
        try {  
            setLoading(true);
            const data = await login({ email, password });
            setUser(data.user);
        } catch (err) {
            console.error("Login error:", err.response?.data?.message || err.message);
            throw err;
        } finally {
            setLoading(false);
        }
    }

    const handleGetMe = useCallback(async () => {
        try {
            setLoading(true);
            const data = await getMe();
            setUser(data.user);
        } catch {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, [setUser, setLoading]);

    async function handleLogout() {
        try { 
            setLoading(true);
            await logout();
            setUser(null);
        } catch (err) {
            console.error("Logout error:", err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        handleGetMe();
    }, [handleGetMe]);

    return { user, loading, handleRegister, handleLogin, handleGetMe, handleLogout };
};