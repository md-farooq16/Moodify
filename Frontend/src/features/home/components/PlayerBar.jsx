import React, { useEffect, useState, useRef, useContext } from 'react'
import YouTube from 'react-youtube'
import { songContext } from '../song.context'
import './PlayerBar.scss'

const PlayerBar = () => {
  const { 
    song, 
    loading, 
    playlist, 
    currentIndex, 
    playNextSong, 
    playPrevSong,
    setIsPlaying
  } = useContext(songContext)

  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState('0:00')
  const [duration, setDuration] = useState('0:00')
  const [volume, setVolume] = useState(80)
  const [muted, setMuted] = useState(false)
  const [isShuffle, setIsShuffle] = useState(false)
  const [isRepeat, setIsRepeat] = useState(false)
  const [ytPlayer, setYtPlayer] = useState(null)
  
  const progressInterval = useRef(null)
  const progressBarRef = useRef(null)

  // Reset state when song changes
  useEffect(() => {
    if (!song?.url) {
      setProgress(0)
      setCurrentTime('0:00')
      setDuration('0:00')
      setPlaying(false)
      if (setIsPlaying) setIsPlaying(false)
      if (ytPlayer) {
        try { ytPlayer.pauseVideo() } catch (e) {}
      }
    }
  }, [song])

  // Progress sync loop
  useEffect(() => {
    if (playing && ytPlayer) {
      progressInterval.current = setInterval(() => {
        try {
          const cur = ytPlayer.getCurrentTime()
          const dur = ytPlayer.getDuration()
          if (dur > 0) {
            setProgress((cur / dur) * 100)
            setCurrentTime(formatTime(cur))
            setDuration(formatTime(dur))
          }
        } catch (e) {}
      }, 350)
    } else {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
  }, [playing, ytPlayer])

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00'
    const m = Math.floor(seconds / 60)
    const s = Math.floor(seconds % 60)
    return `${m}:${String(s).padStart(2, '0')}`
  }

  const togglePlay = () => {
    if (!ytPlayer) return
    if (playing) {
      ytPlayer.pauseVideo()
    } else {
      ytPlayer.playVideo()
    }
  }

  const handleYtReady = (event) => {
    setYtPlayer(event.target)
    try {
      event.target.setVolume(volume)
    } catch (e) {}
  }

  const handleYtStateChange = (event) => {
    if (event.data === 1) {
      setPlaying(true)
      if (setIsPlaying) setIsPlaying(true)
    } else if (event.data === 2) {
      setPlaying(false)
      if (setIsPlaying) setIsPlaying(false)
    } else if (event.data === 0) {
      setPlaying(false)
      if (setIsPlaying) setIsPlaying(false)
      setProgress(0)
      setCurrentTime('0:00')
      
      if (isRepeat && ytPlayer) {
        ytPlayer.seekTo(0, true)
        ytPlayer.playVideo()
      } else {
        playNextSong(isShuffle)
      }
    }
  }

  const handleSeek = (e) => {
    if (!ytPlayer || !progressBarRef.current) return
    const rect = progressBarRef.current.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const dur = ytPlayer.getDuration()
    if (dur > 0) {
      ytPlayer.seekTo(ratio * dur, true)
      setProgress(ratio * 100)
    }
  }

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value)
    setVolume(val)
    setMuted(val === 0)
    if (ytPlayer) {
      try {
        ytPlayer.setVolume(val)
      } catch (err) {}
    }
  }

  const toggleMute = () => {
    if (!ytPlayer) return
    if (muted) {
      ytPlayer.unMute()
      ytPlayer.setVolume(volume || 80)
      setMuted(false)
    } else {
      ytPlayer.mute()
      setMuted(true)
    }
  }

  const hasSong = !!song?.url
  const hasPlaylist = playlist.length > 1

  return (
    <div className="player-bar">
      {/* Hidden YouTube Audio Engine */}
      {hasSong && (
        <YouTube
          videoId={song.url}
          opts={{ height: '0', width: '0', playerVars: { autoplay: 1, controls: 0, disablekb: 1 } }}
          onReady={handleYtReady}
          onStateChange={handleYtStateChange}
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none', width: 0, height: 0 }}
        />
      )}

      {/* Left: Song Artwork & Metadata */}
      <div className="player-bar__left">
        {song?.posterUrl ? (
          <div className="player-bar__thumb-wrapper">
            <img className="player-bar__thumb" src={song.posterUrl} alt={song.title || 'Album Art'} />
            {playing && <div className="player-bar__thumb-glow" />}
          </div>
        ) : (
          <div className="player-bar__thumb player-bar__thumb--empty">
            <span>🎧</span>
          </div>
        )}
        
        <div className="player-bar__song-info">
          <span className="player-bar__song-title" title={song?.title}>
            {song?.title || 'No Track Selected'}
          </span>
          <span className="player-bar__song-artist">
            {song?.mood ? `${song.mood} Mood Track` : 'Choose a vibe or scan face'}
          </span>
        </div>
      </div>

      {/* Center: Controls + Progress Bar */}
      <div className="player-bar__center">
        <div className="player-bar__controls">
          {/* Shuffle Toggle */}
          <button 
            className={`player-bar__ctrl-btn ${isShuffle ? 'is-active' : ''}`}
            onClick={() => setIsShuffle(!isShuffle)}
            title="Toggle Shuffle"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.45 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.13-3.13z"/>
            </svg>
          </button>

          {/* Previous Track */}
          <button 
            className="player-bar__ctrl-btn" 
            onClick={playPrevSong}
            disabled={!hasPlaylist || loading}
            title="Previous Song"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
            </svg>
          </button>

          {/* Play/Pause Main Button */}
          <button
            className={`player-bar__play-btn ${playing ? 'player-bar__play-btn--playing' : ''}`}
            onClick={togglePlay}
            disabled={!hasSong || loading}
            title={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </button>

          {/* Next Track */}
          <button 
            className="player-bar__ctrl-btn" 
            onClick={() => playNextSong(isShuffle)}
            disabled={!hasPlaylist || loading}
            title="Next Song"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
            </svg>
          </button>

          {/* Repeat Toggle */}
          <button 
            className={`player-bar__ctrl-btn ${isRepeat ? 'is-active' : ''}`}
            onClick={() => setIsRepeat(!isRepeat)}
            title="Toggle Repeat"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z"/>
            </svg>
          </button>
        </div>

        {/* Timeline Progress Bar */}
        <div className="player-bar__progress-row">
          <span className="player-bar__time">{currentTime}</span>
          <div
            className="player-bar__progress-bar"
            ref={progressBarRef}
            onClick={handleSeek}
          >
            <div className="player-bar__progress-fill" style={{ width: `${progress}%` }}>
              <div className="player-bar__progress-thumb" />
            </div>
          </div>
          <span className="player-bar__time">{duration}</span>
        </div>
      </div>

      {/* Right: Audio Visualizer & Volume Control */}
      <div className="player-bar__right">
        {/* Animated Spectrum Wave Visualizer when playing */}
        <div className={`player-bar__visualizer ${playing ? 'player-bar__visualizer--active' : ''}`}>
          <span />
          <span />
          <span />
          <span />
        </div>

        <button className="player-bar__volume-btn" onClick={toggleMute} title="Mute/Unmute">
          {muted || volume === 0 ? '🔇' : volume < 50 ? '🔉' : '🔊'}
        </button>

        <div className="player-bar__volume-slider">
          <input
            type="range"
            min="0"
            max="100"
            value={muted ? 0 : volume}
            onChange={handleVolumeChange}
            className="volume-input"
          />
        </div>
      </div>
    </div>
  )
}

export default PlayerBar
