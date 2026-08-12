import React, { useEffect, useMemo, useState, useRef } from 'react'
import YouTube from 'react-youtube'
import useSong from '../hooks/useSong'
import './songPlayer.scss'

const moodOptions = [
  { label: 'Excited', value: 'Excited' },
  { label: 'Happy', value: 'Happy' },
  { label: 'Calm', value: 'Neutral' },
  { label: 'Angry', value: 'Angry' },
  { label: 'Fearful', value: 'Fearful' },
  { label: 'Disgusted', value: 'Disgusted' },
  { label: 'Confused', value: 'Confused' },
  { label: 'Surprised', value: 'Surprised' },
  { label: 'Sad', value: 'Sad' },
]

const moodMetadata = {
  Excited: { tempo: '135 BPM', theme: 'Neon Nights' },
  Happy: { tempo: '118 BPM', theme: 'Sunlit Drive' },
  Neutral: { tempo: '88 BPM', theme: 'Still Waves' },
  Angry: { tempo: '155 BPM', theme: 'Pulse Fire' },
  Fearful: { tempo: '142 BPM', theme: 'Shadow Step' },
  Disgusted: { tempo: '100 BPM', theme: 'Grime Bass' },
  Confused: { tempo: '95 BPM', theme: 'Lost Echoes' },
  Surprised: { tempo: '104 BPM', theme: 'Starlit Shift' },
  Sad: { tempo: '72 BPM', theme: 'Midnight Rain' },
}

const SongPlayer = () => {
  const { song, loading, handleGetSong } = useSong()
  const [selectedMood, setSelectedMood] = useState('Happy')
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState('00:00')
  const [duration, setDuration] = useState('00:00')
  const audioRef = useRef(null)

  const [ytPlayer, setYtPlayer] = useState(null)
  const progressInterval = useRef(null)

  const normalizedMood = song?.mood?.trim()
  const track = useMemo(() => {
    const metadata = moodMetadata[normalizedMood] || moodMetadata[selectedMood]

    return {
      title: song?.title || 'Choose a mood to load a song',
      artist: song?.artist || 'Moodify Selection',
      mood: normalizedMood || selectedMood,
      tempo: metadata?.tempo || '120 BPM',
      theme: metadata?.theme || 'Vibe Check',
      posterUrl: song?.posterUrl,
    }
  }, [song, normalizedMood, selectedMood])

  useEffect(() => {
    if (!song?.url) {
      setProgress(0)
      setCurrentTime('00:00')
      setPlaying(false)
      if (ytPlayer) {
        ytPlayer.pauseVideo()
      }
    }
  }, [song])

  // Custom interval to sync YouTube progress since there's no onTimeUpdate
  useEffect(() => {
    if (playing && ytPlayer) {
      progressInterval.current = setInterval(async () => {
        const current = await ytPlayer.getCurrentTime()
        const dur = await ytPlayer.getDuration()
        if (dur > 0) {
          setProgress((current / dur) * 100)
          setCurrentTime(`${String(Math.floor(current / 60)).padStart(2, '0')}:${String(Math.floor(current % 60)).padStart(2, '0')}`)
          setDuration(`${String(Math.floor(dur / 60)).padStart(2, '0')}:${String(Math.floor(dur % 60)).padStart(2, '0')}`)
        }
      }, 500)
    } else {
      if (progressInterval.current) {
        clearInterval(progressInterval.current)
      }
    }
    return () => {
      if (progressInterval.current) clearInterval(progressInterval.current)
    }
  }, [playing, ytPlayer])

  const togglePlay = () => {
    if (!ytPlayer) return;
    if (playing) {
      ytPlayer.pauseVideo();
    } else {
      ytPlayer.playVideo();
    }
    setPlaying(!playing);
  }

  const handleYtReady = (event) => {
    setYtPlayer(event.target);
  }

  const handleYtStateChange = (event) => {
    // YT.PlayerState.PLAYING = 1, PAUSED = 2, ENDED = 0
    if (event.data === 1) {
      setPlaying(true);
    } else if (event.data === 2) {
      setPlaying(false);
    } else if (event.data === 0) {
      setPlaying(false);
      setProgress(0);
      setCurrentTime('00:00');
    }
  }

  const coverStyle = song?.posterUrl
    ? {
        backgroundImage: `linear-gradient(180deg, rgba(15, 23, 42, 0.4), rgba(15, 23, 42, 0.8)), url(${song.posterUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : undefined

  return (
    <section className="song-player">
      <div className="song-player__badge">Moodify Player</div>
      {song?.url && (
        <YouTube
          videoId={song.url}
          opts={{
            height: '0',
            width: '0',
            playerVars: { autoplay: 1, controls: 0, disablekb: 1 },
          }}
          onReady={handleYtReady}
          onStateChange={handleYtStateChange}
          className="song-player__hidden-youtube"
          style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
        />
      )}

      <div className="song-player__artwork">
        <div className="song-player__cover" style={coverStyle}>
          <span className="song-player__cover-title">Moodify</span>
        </div>
      </div>

      <div className="song-player__panel">
        <div className="song-player__meta">
          <span className="song-player__tag">Song of the moment</span>
          <h2 className="song-player__title">{track.title}</h2>
          <p className="song-player__artist">{track.artist} · {track.mood}</p>
        </div>

        <div className="song-player__mood-row">
          {moodOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`song-player__mood-button ${selectedMood === option.value ? 'active' : ''}`}
              onClick={() => {
                setSelectedMood(option.value)
                handleGetSong(option.value)
              }}
              disabled={loading}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="song-player__info-grid">
          <div className="song-player__info-card">
            <strong>Tempo</strong>
            <span>{track.tempo}</span>
          </div>
          <div className="song-player__info-card">
            <strong>Playlist</strong>
            <span>{track.theme}</span>
          </div>
        </div>

        <div className="song-player__waveform">
          <div className="wave-row">
            <span style={{ height: '0.8rem' }} />
            <span style={{ height: '1.7rem' }} />
            <span style={{ height: '1.2rem' }} />
            <span style={{ height: '2.2rem' }} />
            <span style={{ height: '1.1rem' }} />
            <span style={{ height: '1.9rem' }} />
            <span style={{ height: '1.0rem' }} />
          </div>
          <div className="wave-row">
            <span style={{ height: '1.4rem' }} />
            <span style={{ height: '1.0rem' }} />
            <span style={{ height: '1.9rem' }} />
            <span style={{ height: '1.0rem' }} />
            <span style={{ height: '1.5rem' }} />
            <span style={{ height: '1.3rem' }} />
            <span style={{ height: '1.5rem' }} />
          </div>
        </div>

        <div className="song-player__progress">
          <div className="song-player__progress-bar">
            <div className="song-player__progress-bar-inner" style={{ width: `${progress}%` }} />
          </div>
          <div className="song-player__progress-labels">
            <span>{currentTime}</span>
            <span>{track.duration}</span>
          </div>
        </div>

        <div className="song-player__controls">
          <button type="button" aria-label="Previous" disabled>
            ⏮
          </button>
          <button
            type="button"
            className={`play-button ${playing ? 'is-playing' : ''}`}
            onClick={togglePlay}
            disabled={!song?.title || loading}
          >
            {playing ? '⏸' : '▶'}
          </button>
          <button type="button" aria-label="Next" disabled>
            ⏭
          </button>
        </div>
      </div>
    </section>
  )
}

export default SongPlayer