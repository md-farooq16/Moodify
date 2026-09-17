import React, { useEffect, useState, useContext, useMemo, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchAllSongs, fetchSongs } from '../services/song.api'
import { songContext } from '../song.context'
import useSong from '../hooks/useSong'
import AddSongModal from '../components/AddSongModal'
import './Home.scss'

const moodEmojis = {
  All: '✨',
  Excited: '🤩', Happy: '😊', Sad: '😢', Angry: '😠',
  Fearful: '😨', Disgusted: '🤢', Confused: '🤔', Surprised: '😲', Neutral: '😐'
}

const moodColors = {
  All: '#8b5cf6',
  Excited: '#f59e0b', Happy: '#10b981', Sad: '#3b82f6', Angry: '#ef4444',
  Fearful: '#8b5cf6', Disgusted: '#84cc16', Confused: '#06b6d4', Surprised: '#ec4899', Neutral: '#64748b'
}

const getNormalizedMood = (mood) => {
  if (!mood) return 'All'
  const match = Object.keys(moodEmojis).find(
    (key) => key.toLowerCase() === mood.trim().toLowerCase()
  )
  return match || 'All'
}

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const moodParam = searchParams.get('mood')
  
  const { 
    setSong, 
    selectedMood, 
    setSelectedMood, 
    isAddModalOpen, 
    setIsAddModalOpen, 
    setPlaylist 
  } = useContext(songContext)
  
  const { handleGetSong } = useSong()
  const navigate = useNavigate()

  const [allSongs, setAllSongs] = useState([])
  const [loadingSongs, setLoadingSongs] = useState(true)

  // Current active mood: sync query param and context
  const currentMood = useMemo(() => {
    if (moodParam) return getNormalizedMood(moodParam)
    if (selectedMood && selectedMood !== 'All') return getNormalizedMood(selectedMood)
    return 'All'
  }, [moodParam, selectedMood])

  // Sync context when URL query param changes
  useEffect(() => {
    if (moodParam) {
      const normalized = getNormalizedMood(moodParam)
      if (selectedMood !== normalized && setSelectedMood) {
        setSelectedMood(normalized)
      }
    }
  }, [moodParam, selectedMood, setSelectedMood])

  // Initial song fetch
  useEffect(() => {
    setLoadingSongs(true)
    fetchAllSongs()
      .then(songs => {
        if (Array.isArray(songs) && songs.length > 0) {
          setAllSongs(songs)
        }
      })
      .catch(err => {
        console.warn("Failed to fetch all songs on mount:", err)
      })
      .finally(() => setLoadingSongs(false))
  }, [])

  // Filter songs based on active mood
  const filteredSongs = useMemo(() => {
    if (currentMood === 'All') return allSongs
    const matched = allSongs.filter(s => s.mood?.toLowerCase() === currentMood.toLowerCase())
    return matched
  }, [allSongs, currentMood])

  // If filtered songs is empty for a chosen mood, fetch specifically for that mood
  useEffect(() => {
    if (currentMood !== 'All' && filteredSongs.length === 0 && !loadingSongs) {
      fetchSongs(currentMood).then(newSongs => {
        if (Array.isArray(newSongs) && newSongs.length > 0) {
          setAllSongs(prev => {
            const existingIds = new Set(prev.map(p => p._id || p.url))
            const additions = newSongs.filter(ns => !existingIds.has(ns._id || ns.url))
            return [...prev, ...additions]
          })
        }
      })
    }
  }, [currentMood, filteredSongs.length, loadingSongs])

  const handlePlaySong = (songToPlay, index) => {
    setSong(songToPlay, filteredSongs, index)
  }

  const handleSelectMood = useCallback((mood) => {
    const normalized = getNormalizedMood(mood)
    if (setSelectedMood) setSelectedMood(normalized)

    if (normalized === 'All') {
      const newParams = new URLSearchParams(searchParams)
      newParams.delete('mood')
      setSearchParams(newParams)
    } else {
      setSearchParams({ mood: normalized })
    }
  }, [searchParams, setSearchParams, setSelectedMood])

  const handleSurpriseMe = () => {
    const availableMoods = ['Excited', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgusted', 'Confused', 'Surprised', 'Neutral']
    const randomMood = availableMoods[Math.floor(Math.random() * availableMoods.length)]
    handleSelectMood(randomMood)
    handleGetSong(randomMood, true)
  }

  const handleSongAdded = (newSong) => {
    if (!newSong) return
    setAllSongs(prev => [newSong, ...prev])
    if (newSong.mood) {
      handleSelectMood(newSong.mood)
    }
    setSong(newSong, [newSong, ...allSongs], 0)
  }

  return (
    <div className="home-dashboard">
      {/* Dynamic Hero Banner */}
      <section className="hero-banner">
        <div className="hero-banner__content">
          <div className="hero-banner__badge">
            <span className="hero-banner__sparkle">✨</span> AI-Powered Music Curation
          </div>
          <h1 className="hero-banner__title">
            Listen to Music Powered by <span className="gradient-text">Your Mood</span>
          </h1>
          <p className="hero-banner__subtitle">
            Let our neural computer vision detect your exact emotions, explore curated mood libraries, or stream your own tracks with Multer + ID3 + ImageKit CDN.
          </p>

          <div className="hero-banner__actions">
            <button className="hero-banner__btn-primary" onClick={() => navigate('/scanner')}>
              ⚡ Launch AI Mood Scanner
            </button>
            <button className="hero-banner__btn-upload" onClick={() => setIsAddModalOpen(true)}>
              ➕ Upload Track (CDN)
            </button>
            <button className="hero-banner__btn-secondary" onClick={handleSurpriseMe}>
              🎲 Surprise Me
            </button>
          </div>
        </div>

        {/* Ambient Visualizer Graphics */}
        <div className="hero-banner__graphic">
          <div className="graphic-orb graphic-orb--1" />
          <div className="graphic-orb graphic-orb--2" />
        </div>
      </section>

      {/* Mood Filter Pill Row */}
      <section className="mood-filter-section">
        <div className="mood-filter-section__header">
          <div className="mood-filter-section__title-group">
            <h3>Filter by Vibe</h3>
            <span className="mood-filter-section__count">
              {filteredSongs.length} {filteredSongs.length === 1 ? 'track' : 'tracks'} {currentMood !== 'All' ? `in ${currentMood}` : 'available'}
            </span>
          </div>

          <button 
            className="mood-filter-section__add-btn"
            onClick={() => setIsAddModalOpen(true)}
            title="Add a new song to Moodify"
          >
            ➕ Add Song
          </button>
        </div>

        <div className="mood-chips-row">
          {Object.entries(moodEmojis).map(([mood, emoji]) => {
            const isActive = currentMood.toLowerCase() === mood.toLowerCase()
            return (
              <button
                key={mood}
                className={`mood-chip ${isActive ? 'mood-chip--active' : ''}`}
                onClick={() => handleSelectMood(mood)}
                style={{ '--chip-color': moodColors[mood] }}
              >
                <span className="mood-chip__emoji">{emoji}</span>
                <span className="mood-chip__label">{mood}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Song Cards Grid */}
      <section className="songs-grid-section">
        <div className="songs-grid">
          {filteredSongs.length > 0 ? (
            filteredSongs.map((song, index) => (
              <div
                key={song._id || `${song.url}-${index}`}
                className="song-card glass-card"
                onClick={() => handlePlaySong(song, index)}
              >
                <div className="song-card__artwork-wrapper">
                  {song.posterUrl ? (
                    <img src={song.posterUrl} alt={song.title} className="song-card__art" loading="lazy" />
                  ) : (
                    <div className="song-card__art-placeholder">🎵</div>
                  )}
                  
                  {/* Floating Play Button */}
                  <button className="song-card__play-btn" aria-label={`Play ${song.title}`}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v14l11-7-11-7z"/>
                    </svg>
                  </button>

                  {/* CDN Audio Badge for uploaded songs */}
                  {song.sourceType === 'audio' && (
                    <span className="song-card__cdn-badge" title="Streamed via ImageKit CDN">
                      CDN Audio
                    </span>
                  )}
                </div>

                <div className="song-card__info">
                  <h4 className="song-card__title" title={song.title}>{song.title}</h4>
                  <p className="song-card__artist">{song.artist || 'Moodify Selection'}</p>
                  <div className="song-card__meta">
                    <span 
                      className="song-card__mood-tag" 
                      style={{ 
                        color: moodColors[song.mood] || '#8b5cf6',
                        borderColor: `${moodColors[song.mood] || '#8b5cf6'}40`,
                        backgroundColor: `${moodColors[song.mood] || '#8b5cf6'}15`
                      }}
                    >
                      {moodEmojis[song.mood] || '🎵'} {song.mood}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-songs">
              <span>🎧</span>
              <p>Loading curated tracks for {currentMood}...</p>
            </div>
          )}
        </div>
      </section>

      {/* Add Song Ingestion Modal */}
      <AddSongModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSongAdded={handleSongAdded}
      />
    </div>
  )
}

export default Home
