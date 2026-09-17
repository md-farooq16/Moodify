import { createContext, useState, useCallback } from "react";

export const songContext = createContext();

export const isAudioFile = (url) => {
  if (!url || typeof url !== 'string') return false;
  // If it is an ImageKit CDN URL or direct audio extension or blob
  if (url.includes('imagekit.io') || url.startsWith('blob:')) return true;
  if (url.match(/\.(mp3|wav|ogg|m4a|aac|flac)(\?.*)?$/i)) return true;
  // If it's a URL but NOT youtube
  if ((url.startsWith('http://') || url.startsWith('https://')) && !url.includes('youtube.com') && !url.includes('youtu.be')) {
    return true;
  }
  return false;
};

export const SongProvider = ({ children }) => {
  const [song, setSong] = useState({});
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedMood, setSelectedMood] = useState("All");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const playSong = useCallback((songToPlay, list = null, index = -1) => {
    if (!songToPlay) return;
    setSong(songToPlay);
    setIsPlaying(true);
    if (list && Array.isArray(list) && list.length > 0) {
      setPlaylist(list);
      const foundIndex = index >= 0 ? index : list.findIndex(s => (s._id && s._id === songToPlay._id) || s.url === songToPlay.url);
      setCurrentIndex(foundIndex >= 0 ? foundIndex : 0);
    }
  }, []);

  const playNextSong = useCallback((shuffle = false) => {
    if (playlist.length > 0) {
      let nextIdx;
      if (shuffle && playlist.length > 1) {
        do {
          nextIdx = Math.floor(Math.random() * playlist.length);
        } while (nextIdx === currentIndex);
      } else {
        nextIdx = (currentIndex + 1) % playlist.length;
      }
      setCurrentIndex(nextIdx);
      setSong(playlist[nextIdx]);
      setIsPlaying(true);
    }
  }, [currentIndex, playlist]);

  const playPrevSong = useCallback(() => {
    if (playlist.length > 0 && currentIndex >= 0) {
      const prevIdx = (currentIndex - 1 + playlist.length) % playlist.length;
      setCurrentIndex(prevIdx);
      setSong(playlist[prevIdx]);
      setIsPlaying(true);
    }
  }, [currentIndex, playlist]);

  return (
    <songContext.Provider value={{
      song,
      setSong: playSong,
      playlist,
      setPlaylist,
      currentIndex,
      playNextSong,
      playPrevSong,
      loading,
      setLoading,
      isPlaying,
      setIsPlaying,
      selectedMood,
      setSelectedMood,
      isAddModalOpen,
      setIsAddModalOpen,
      isAudioFile
    }}>
      {children}
    </songContext.Provider>
  );
};
