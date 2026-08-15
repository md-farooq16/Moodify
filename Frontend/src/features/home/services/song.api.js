import axios from "axios"

const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");

const api = axios.create({
  baseURL: `${API_BASE}/api/songs`,
  withCredentials: true,
  timeout: 7000
});

export async function fetchSongs(mood) {
  const response = await api.get(`/mood?mood=${encodeURIComponent(mood)}`)
  return response.data.songs
}

export async function fetchAllSongs() {
  const response = await api.get('/all')
  return response.data.songs
}