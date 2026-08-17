import { fetchSongs } from "../services/song.api"
import { useContext } from "react"
import { songContext } from "../song.context"

const useSong = () => {
  const { song, setSong, loading, setLoading } = useContext(songContext)

  async function handleGetSong(mood) {
    if (!mood) return;
    try {
      setLoading(true)
      const songs = await fetchSongs(mood)
      let selectedSong = {}
      if (Array.isArray(songs) && songs.length > 0) {
        const randomIndex = Math.floor(Math.random() * songs.length);
        selectedSong = songs[randomIndex];
        setSong(selectedSong, songs, randomIndex);
      } else if (songs && typeof songs === 'object' && songs.url) {
        selectedSong = songs;
        setSong(selectedSong, [selectedSong], 0);
      } else {
        setSong({});
      }
    } catch (err) {
      console.error("Error fetching song:", err.response?.data?.message || err.message)
      setSong({})
    } finally {
      setLoading(false)
    }
  }

  return { song, loading, handleGetSong }
}

export default useSong