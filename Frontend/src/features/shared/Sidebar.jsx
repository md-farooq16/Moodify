import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../Auth/hooks/useAuth'
import useSong from '../home/hooks/useSong'
import './Sidebar.scss'

const navItems = [
  { icon: '⚡', label: 'Explore Home', path: '/' },
  { icon: '🎯', label: 'AI Mood Scanner', path: '/scanner' },
]

const moodPlaylists = [
  { emoji: '🤩', label: 'Excited Hits', mood: 'Excited', color: '#f59e0b' },
  { emoji: '😊', label: 'Happy Vibes', mood: 'Happy', color: '#10b981' },
  { emoji: '😢', label: 'Sad Melodies', mood: 'Sad', color: '#3b82f6' },
  { emoji: '😠', label: 'Angry Anthems', mood: 'Angry', color: '#ef4444' },
  { emoji: '😨', label: 'Fearful Beats', mood: 'Fearful', color: '#8b5cf6' },
  { emoji: '🤢', label: 'Disgusted Tones', mood: 'Disgusted', color: '#84cc16' },
  { emoji: '🤔', label: 'Confused Echoes', mood: 'Confused', color: '#06b6d4' },
  { emoji: '😲', label: 'Surprised Mix', mood: 'Surprised', color: '#ec4899' },
  { emoji: '😐', label: 'Calm & Neutral', mood: 'Neutral', color: '#64748b' },
]

const Sidebar = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { handleGetSong } = useSong()

  const params = new URLSearchParams(location.search)
  const currentMood = params.get('mood')
  const displayName = user?.username || user?.name || user?.email?.split('@')[0] || 'User'

  const handlePlaylistClick = (mood) => {
    navigate(`/?mood=${mood}`)
    handleGetSong(mood)
  }

  return (
    <aside className="sidebar">
      {/* Brand Logo Header */}
      <div className="sidebar__brand" onClick={() => navigate('/')}>
        <div className="sidebar__brand-logo">
          <span> Moodify ⚡</span>
          <div className="sidebar__brand-glow" />
        </div>
      </div>

      {/* Primary Navigation */}
      <nav className="sidebar__menu">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path && (!currentMood || currentMood.toLowerCase() === 'all')
          return (
            <button
              key={item.path}
              className={`sidebar__menu-btn ${isActive ? 'sidebar__menu-btn--active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="sidebar__menu-icon">{item.icon}</span>
              <span className="sidebar__menu-label">{item.label}</span>
              {isActive && <div className="sidebar__active-indicator" />}
            </button>
          )
        })}
      </nav>

      <div className="sidebar__divider" />

      {/* Mood Playlists Section */}
      <div className="sidebar__section">
        <div className="sidebar__section-title">
          <span>MOOD LIBRARIES</span>
          <span className="sidebar__badge">9 MOODS</span>
        </div>

        <div className="sidebar__playlist-list">
          {moodPlaylists.map((pl) => {
            const isSelected = currentMood?.toLowerCase() === pl.mood.toLowerCase()
            return (
              <button
                key={pl.mood}
                className={`sidebar__playlist-card ${isSelected ? 'sidebar__playlist-card--active' : ''}`}
                onClick={() => handlePlaylistClick(pl.mood)}
                style={{ '--hover-color': pl.color }}
              >
                <div className="sidebar__playlist-avatar" style={{ backgroundColor: `${pl.color}20` }}>
                  {pl.emoji}
                </div>
                <div className="sidebar__playlist-meta">
                  <span className="sidebar__playlist-name">{pl.label}</span>
                  <span className="sidebar__playlist-sub">Curated Playlist</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="sidebar__divider" />

      {/* User Profile Footer */}
      <div className="sidebar__user-profile">
        <div className="sidebar__user-info">
          <div className="sidebar__user-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>
          <div className="sidebar__user-details">
            <span className="sidebar__user-name">{displayName}</span>
            <span className="sidebar__user-status">● Active Member</span>
          </div>
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
