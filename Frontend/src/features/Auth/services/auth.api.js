import axios from "axios";

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const api = axios.create({
    baseURL: `${API_BASE}/api/auth`,
    withCredentials: true,
    timeout: 7000
});

export async function register({username,email,password}){
    const response = await api.post("/register",{username,email,password});
    return response.data;
}

export async function login({email,password}){
    const response = await api.post("/login",{email,password});
    return response.data;
}

export async function getMe(){
    const response = await api.get("/get-me");
    return response.data;
}

export async function logout(){
    const response = await api.get("/logout");
    return response.data;
}