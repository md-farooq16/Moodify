import { fetchSongs } from "../services/song.api"
import { useContext } from "react"
import { songContext } from "../song.context"

const useSong = () => {
  const { song, setSong, loading, setLoading, setSelectedMood } = useContext(songContext)

  async function handleGetSong(mood, autoPlay = true) {
    if (!mood) return [];
    try {
      setLoading(true)
      if (setSelectedMood) setSelectedMood(mood)
      const songs = await fetchSongs(mood)
      let selectedSong = {}
      if (Array.isArray(songs) && songs.length > 0) {
        const randomIndex = Math.floor(Math.random() * songs.length);
        selectedSong = songs[randomIndex];
        if (autoPlay) {
          setSong(selectedSong, songs, randomIndex);
        }
      } else if (songs && typeof songs === 'object' && songs.url) {
        selectedSong = songs;
        if (autoPlay) {
          setSong(selectedSong, [selectedSong], 0);
        }
      }
      return Array.isArray(songs) ? songs : (songs ? [songs] : []);
    } catch (err) {
      console.error("Error fetching song:", err.response?.data?.message || err.message)
      return []
    } finally {
      setLoading(false)
    }
  }

  return { song, loading, handleGetSong }
}

export default useSong