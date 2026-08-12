import axios from "axios"

const api = axios.create({
  baseURL: "http://localhost:3000/api/songs",
  withCredentials: true,
})

export async function fetchSongs(mood) {
  const response = await api.get(`/mood?mood=${encodeURIComponent(mood)}`)
  return response.data.songs
}

export async function fetchAllSongs() {
  const response = await api.get('/all')
  return response.data.songs
}