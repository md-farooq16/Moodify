import axios from "axios";

const LOCAL_URL = "http://localhost:3000";
const PROD_URL = "https://moodify-backend-psi.vercel.app";

const API_BASE = (import.meta.env.VITE_API_URL || LOCAL_URL).replace(/\/$/, "");

const api = axios.create({
    baseURL: `${API_BASE}/api/auth`,
    withCredentials: true,
    timeout: 8000
});

const fallbackApi = axios.create({
    baseURL: `${PROD_URL}/api/auth`,
    withCredentials: true,
    timeout: 8000
});

async function callWithFallback(requestFn) {
    try {
        return await requestFn(api);
    } catch (err) {
        // If network error (no response) and not already on prod, retry with production backend
        if (!err.response && API_BASE !== PROD_URL) {
            console.warn("Local backend unreachable, trying production backend fallback...");
            return await requestFn(fallbackApi);
        }
        throw err;
    }
}

export async function register({ username, email, password }) {
    const response = await callWithFallback(client => client.post("/register", { username, email, password }));
    return response.data;
}

export async function login({ email, password }) {
    const response = await callWithFallback(client => client.post("/login", { email, password }));
    return response.data;
}

export async function getMe() {
    const response = await callWithFallback(client => client.get("/get-me"));
    return response.data;
}

export async function logout() {
    const response = await callWithFallback(client => client.get("/logout"));
    return response.data;
}