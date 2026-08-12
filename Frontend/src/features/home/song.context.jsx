import { createContext, useState } from "react";

export const songContext = createContext();

export const SongProvider = ({ children }) => {
  const [song, setSong] = useState({});
  const [playlist, setPlaylist] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const playSong = (songToPlay, list = null, index = -1) => {
    setSong(songToPlay);
    setIsPlaying(true);
    if (list) {
      setPlaylist(list);
      const foundIndex = index >= 0 ? index : list.findIndex(s => s._id === songToPlay._id);
      setCurrentIndex(foundIndex >= 0 ? foundIndex : 0);
    }
  };

  const playNextSong = (shuffle = false) => {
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
  };

  const playPrevSong = () => {
    if (playlist.length > 0 && currentIndex >= 0) {
      const prevIdx = (currentIndex - 1 + playlist.length) % playlist.length;
      setCurrentIndex(prevIdx);
      setSong(playlist[prevIdx]);
      setIsPlaying(true);
    }
  };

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
      setIsPlaying
    }}>
      {children}
    </songContext.Provider>
  );
};
