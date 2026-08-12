import React, { useState, useContext } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import PlayerBar from '../home/components/PlayerBar'
import { useAuth } from '../Auth/hooks/useAuth'
import { songContext } from '../home/song.context'
import './AppShell.scss'

const moodColors = {
  Excited: '#f59e0b', Happy: '#10b981', Sad: '#3b82f6', Angry: '#ef4444',
  Fearful: '#8b5cf6', Disgusted: '#84cc16', Confused: '#06b6d4', Surprised: '#ec4899', Neutral: '#64748b'
}

const AppShell = () => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const { user, handleLogout } = useAuth()
  const { song, isPlaying } = useContext(songContext)
  const navigate = useNavigate()

  const onLogoutClick = async () => {
    await handleLogout()
    navigate('/login')
  }

  const displayName = user?.username || user?.name || user?.email?.split('@')[0] || 'User'
  const activeMoodColor = moodColors[song?.mood] || '#8b5cf6'

  return (
    <div 
      className={`app-shell ${isPlaying ? 'app-shell--playing' : ''}`}
      style={{ '--active-mood-color': activeMoodColor }}
    >
      {/* Animated 3D Waves Background Layer matching song state */}
      <div className={`bg-3d-waves ${isPlaying ? 'bg-3d-waves--playing' : ''}`}>
        <div className="wave-layer" />
        <div className="wave-glow" />
      </div>

      {/* Mobile Bar Header */}
      <div className="app-shell__mobile-bar">
        <button className="mobile-toggle" onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}>
          {mobileSidebarOpen ? '✕' : '☰'}
        </button>
        <span className="mobile-brand">Moodify ⚡</span>
      </div>

      <div className="app-shell__body">
        <div className={`app-shell__sidebar-wrapper ${mobileSidebarOpen ? 'open' : ''}`}>
          <Sidebar />
        </div>
        
        {mobileSidebarOpen && (
          <div className="app-shell__backdrop" onClick={() => setMobileSidebarOpen(false)} />
        )}

        <main className="app-shell__main">
          {/* Top Bar with Top-Right Logout Button */}
          <header className="app-shell__topbar">
            <div className="topbar-left">
              <span className={`topbar-status-dot ${isPlaying ? 'topbar-status-dot--active' : ''}`} />
              <span className="topbar-status-text">
                {isPlaying ? `Playing ${song?.mood || 'Curated'} Vibes` : 'AI Neural Audio Engine Active'}
              </span>
            </div>

            <div className="topbar-right">
              <div className="user-pill">
                <div className="user-avatar">{displayName.charAt(0).toUpperCase()}</div>
                <span className="user-name">{displayName}</span>
              </div>

              <button className="top-logout-btn" onClick={onLogoutClick} title="Logout of Moodify">
                <span>🚪</span>
                <span>Logout</span>
              </button>
            </div>
          </header>

          <Outlet />
        </main>
      </div>

      <PlayerBar />
    </div>
  )
}

export default AppShell
