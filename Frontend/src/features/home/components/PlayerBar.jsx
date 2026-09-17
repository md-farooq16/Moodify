import React, { useEffect, useState, useRef, useContext, useCallback, useMemo } from 'react'
import YouTube from 'react-youtube'
import { songContext, isAudioFile } from '../song.context'
import './PlayerBar.scss'

const formatTime = (seconds) => {
  if (!seconds || isNaN(seconds)) return '0:00'
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

const PlayerBar = () => {
  const { 
    song, 
    loading, 
    playlist, 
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
  const audioRef = useRef(null)
  const progressInterval = useRef(null)
  const progressBarRef = useRef(null)

  // Determine whether this track is direct audio (ImageKit CDN / MP3) or YouTube
  const isDirectAudio = useMemo(() => {
    return isAudioFile ? isAudioFile(song?.url) : false
  }, [song?.url])

  // Reset states when song changes
  useEffect(() => {
    setProgress(0)
    setCurrentTime('0:00')
    setDuration('0:00')

    if (!song?.url) {
      setPlaying(false)
      if (setIsPlaying) setIsPlaying(false)
      if (ytPlayer) {
        try { ytPlayer.pauseVideo() } catch {}
      }
      if (audioRef.current) {
        audioRef.current.pause()
      }
      return
    }

    // Direct audio auto-play
    if (isDirectAudio && audioRef.current) {
      audioRef.current.load()
      audioRef.current.play().then(() => {
        setPlaying(true)
        if (setIsPlaying) setIsPlaying(true)
      }).catch((e) => {
        console.warn("Autoplay audio pending interaction:", e.message)
      })
    }

    // YouTube track auto-play when song changes
    if (!isDirectAudio && ytPlayer && song?.url) {
      try {
        ytPlayer.loadVideoById(song.url)
        ytPlayer.playVideo()
        setPlaying(true)
        if (setIsPlaying) setIsPlaying(true)
      } catch (e) {
        console.warn("YouTube autoplay error:", e.message)
      }
    }
  }, [song?.url, isDirectAudio, ytPlayer, setIsPlaying])

  // YouTube Progress sync loop
  useEffect(() => {
    if (!isDirectAudio && playing && ytPlayer) {
      progressInterval.current = setInterval(() => {
        try {
          const cur = ytPlayer.getCurrentTime()
          const dur = ytPlayer.getDuration()
          if (dur > 0) {
            setProgress((cur / dur) * 100)
            setCurrentTime(formatTime(cur))
            setDuration(formatTime(dur))
          }
        } catch { /* ignore */ }
      }, 350)
    } else {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
  }, [playing, ytPlayer, isDirectAudio])

  // Direct Audio Event Handlers
  const handleAudioTimeUpdate = () => {
    if (!audioRef.current) return
    const cur = audioRef.current.currentTime
    const dur = audioRef.current.duration
    if (dur > 0) {
      setProgress((cur / dur) * 100)
      setCurrentTime(formatTime(cur))
      setDuration(formatTime(dur))
    }
  }

  const handleAudioLoadedMetadata = () => {
    if (audioRef.current && audioRef.current.duration) {
      setDuration(formatTime(audioRef.current.duration))
    }
  }

  const handleAudioEnded = () => {
    setPlaying(false)
    if (setIsPlaying) setIsPlaying(false)
    setProgress(0)
    setCurrentTime('0:00')

    if (isRepeat && audioRef.current) {
      audioRef.current.currentTime = 0
      audioRef.current.play()
      setPlaying(true)
      if (setIsPlaying) setIsPlaying(true)
    } else {
      playNextSong(isShuffle)
    }
  }

  const togglePlay = () => {
    if (isDirectAudio) {
      if (!audioRef.current) return
      if (playing) {
        audioRef.current.pause()
        setPlaying(false)
        if (setIsPlaying) setIsPlaying(false)
      } else {
        audioRef.current.play().then(() => {
          setPlaying(true)
          if (setIsPlaying) setIsPlaying(true)
        }).catch(err => console.warn("Audio play error:", err.message))
      }
    } else {
      if (!ytPlayer) return
      if (playing) {
        ytPlayer.pauseVideo()
      } else {
        ytPlayer.playVideo()
      }
    }
  }

  const handleYtReady = (event) => {
    const player = event.target
    setYtPlayer(player)
    try {
      player.setVolume(volume)
      if (song?.url && !isDirectAudio) {
        player.playVideo()
        setPlaying(true)
        if (setIsPlaying) setIsPlaying(true)
      }
    } catch { /* ignore */ }
  }

  const handleYtStateChange = useCallback((event) => {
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
  }, [isRepeat, ytPlayer, playNextSong, isShuffle, setIsPlaying])

  const handleSeek = (e) => {
    if (!progressBarRef.current) return
    const rect = progressBarRef.current.getBoundingClientRect()
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))

    if (isDirectAudio && audioRef.current && audioRef.current.duration) {
      audioRef.current.currentTime = ratio * audioRef.current.duration
      setProgress(ratio * 100)
    } else if (!isDirectAudio && ytPlayer) {
      const dur = ytPlayer.getDuration()
      if (dur > 0) {
        ytPlayer.seekTo(ratio * dur, true)
        setProgress(ratio * 100)
      }
    }
  }

  const handleVolumeChange = (e) => {
    const val = Number(e.target.value)
    setVolume(val)
    setMuted(val === 0)

    if (audioRef.current) {
      audioRef.current.volume = val / 100
    }
    if (ytPlayer) {
      try {
        ytPlayer.setVolume(val)
      } catch { /* ignore */ }
    }
  }

  const toggleMute = () => {
    if (muted) {
      const restoreVol = volume || 80
      setMuted(false)
      if (audioRef.current) audioRef.current.volume = restoreVol / 100
      if (ytPlayer) {
        try {
          ytPlayer.unMute()
          ytPlayer.setVolume(restoreVol)
        } catch {}
      }
    } else {
      setMuted(true)
      if (audioRef.current) audioRef.current.volume = 0
      if (ytPlayer) {
        try { ytPlayer.mute() } catch {}
      }
    }
  }

  const hasSong = !!song?.url
  const hasPlaylist = playlist.length > 1

  return (
    <div className="player-bar">
      {/* Universal Audio Engine: Direct HTML5 Audio for CDN/mp3 streams */}
      {hasSong && isDirectAudio && (
        <audio
          ref={audioRef}
          src={song.url}
          preload="auto"
          onTimeUpdate={handleAudioTimeUpdate}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onEnded={handleAudioEnded}
          style={{ display: 'none' }}
        />
      )}

      {/* Universal Audio Engine: YouTube Iframe for YouTube video tracks */}
      {hasSong && !isDirectAudio && (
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
            {song?.artist ? `${song.artist} · ` : ''}
            {song?.mood ? `${song.mood} Vibe` : 'Choose a vibe or scan face'}
            {isDirectAudio && ' (CDN Stream)'}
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
