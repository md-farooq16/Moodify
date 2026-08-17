import React, { useEffect, useState, useContext } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { fetchAllSongs } from '../services/song.api'
import { songContext } from '../song.context'
import useSong from '../hooks/useSong'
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
  const selectedMoodFilter = getNormalizedMood(moodParam)
  
  const [allSongs, setAllSongs] = useState([])
  const { setSong } = useContext(songContext)
  const { handleGetSong } = useSong()
  const navigate = useNavigate()

  useEffect(() => {
    fetchAllSongs()
      .then(songs => setAllSongs(songs || []))
      .catch(() => setAllSongs([]))
  }, [])

  // Filter songs based on mood chip selected
  const filteredSongs = selectedMoodFilter === 'All' 
    ? allSongs 
    : allSongs.filter(s => s.mood?.toLowerCase() === selectedMoodFilter.toLowerCase())

  const handlePlaySong = (song, index) => {
    setSong(song, filteredSongs, index)
  }

  const handleSelectMood = (mood) => {
    if (mood === 'All') {
      searchParams.delete('mood')
      setSearchParams(searchParams)
    } else {
      setSearchParams({ mood })
      handleGetSong(mood)
    }
  }

  const handleSurpriseMe = () => {
    const availableMoods = ['Excited', 'Happy', 'Sad', 'Angry', 'Fearful', 'Disgusted', 'Confused', 'Surprised', 'Neutral']
    const randomMood = availableMoods[Math.floor(Math.random() * availableMoods.length)]
    setSearchParams({ mood: randomMood })
    handleGetSong(randomMood)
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
            Let our neural computer vision detect your exact emotions or pick your vibe manually below.
          </p>

          <div className="hero-banner__actions">
            <button className="hero-banner__btn-primary" onClick={() => navigate('/scanner')}>
              ⚡ Launch AI Mood Scanner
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
          <h3>Filter by Vibe</h3>
          <span className="mood-filter-section__count">{filteredSongs.length} tracks available</span>
        </div>

        <div className="mood-chips-row">
          {Object.entries(moodEmojis).map(([mood, emoji]) => {
            const isActive = selectedMoodFilter === mood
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
                key={song._id || index}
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
                  <button className="song-card__play-btn" aria-label="Play Track">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5.14v14l11-7-11-7z"/>
                    </svg>
                  </button>
                </div>

                <div className="song-card__info">
                  <h4 className="song-card__title" title={song.title}>{song.title}</h4>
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
              <p>No songs found for this mood filter.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

export default Home
