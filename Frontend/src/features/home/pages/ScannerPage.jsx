import React, { useState, useContext } from 'react'
import FaceExpression from '../../Expressions/Components/FaceExpression'
import useSong from '../hooks/useSong'
import { songContext } from '../song.context'
import './ScannerPage.scss'

const moodEmojis = {
  Excited: '🤩', Happy: '😊', Sad: '😢', Angry: '😠',
  Fearful: '😨', Disgusted: '🤢', Confused: '🤔', Surprised: '😲', Neutral: '😐'
}

const moodColors = {
  Excited: '#f59e0b', Happy: '#10b981', Sad: '#3b82f6', Angry: '#ef4444',
  Fearful: '#8b5cf6', Disgusted: '#84cc16', Confused: '#06b6d4', Surprised: '#ec4899', Neutral: '#64748b'
}

const ScannerPage = () => {
  const [detectedMood, setDetectedMood] = useState(null)
  const [showResult, setShowResult] = useState(false)
  const [scanError, setScanError] = useState(null)
  const { song, isPlaying, setSelectedMood } = useContext(songContext)
  const { handleGetSong, loading } = useSong()

  const handleMoodDetected = (rawMood) => {
    if (!rawMood) return;
    const moodName = rawMood.split(' ')[0].trim();
    if (!moodEmojis[moodName]) {
      setScanError("Inconclusive emotion detection. Please adjust lighting and try again.");
      return;
    }

    setScanError(null);
    setDetectedMood(moodName);
    setShowResult(true);
    if (setSelectedMood) setSelectedMood(moodName);
    handleGetSong(moodName, true);
  }

  const handleMoodError = (errorMsg) => {
    setScanError(errorMsg || "Unable to detect facial emotion. Please center your face.");
  }

  const handleManualMoodSelect = (mood) => {
    setScanError(null);
    setDetectedMood(mood);
    setShowResult(true);
    if (setSelectedMood) setSelectedMood(mood);
    handleGetSong(mood, true);
  }

  return (
    <div className="scanner-page">
      {/* Studio Header */}
      <div className="scanner-page__header">
        <div className="scanner-page__badge">
          <span className="scanner-page__badge-dot" />
          <span>GOOGLE MEDIAPIPE WASM · 52 BLENDSHAPES IN &lt;50MS</span>
        </div>
        <h1 className="scanner-page__title">AI Emotion Studio</h1>
        <p className="scanner-page__subtitle">
          Facial landmark detection and mood classification run entirely in your browser runtime — eliminating cloud costs and safeguarding user biometric privacy.
        </p>
      </div>

      <div className="scanner-page__grid">
        {/* Left Column: AI Camera HUD */}
        <div className="scanner-page__camera-col">
          <FaceExpression 
            onMoodDetected={handleMoodDetected} 
            onMoodError={handleMoodError}
          />
        </div>

        {/* Right Column: AI Insights & Real-time Results */}
        <div className="scanner-page__results-col">
          {scanError ? (
            <div className="scanner-placeholder-card scanner-placeholder-card--error">
              <div className="scanner-placeholder-card__icon">⚠️</div>
              <h3>Scan Warning</h3>
              <p>{scanError}</p>
            </div>
          ) : showResult && detectedMood ? (
            <div className="scanner-result-card" style={{ '--mood-glow': moodColors[detectedMood] }}>
              <div className="scanner-result-card__header">
                <span className="scanner-result-card__emoji">{moodEmojis[detectedMood]}</span>
                <div>
                  <span className="scanner-result-card__tag">DETECTION SUCCESSFUL</span>
                  <h2 className="scanner-result-card__mood">{detectedMood}</h2>
                </div>
              </div>

              <div className="scanner-result-card__body">
                <div className="scanner-result-card__status">
                  {loading ? (
                    <div className="scanner-result-card__loading">
                      <span className="spinner" /> Matching track for {detectedMood} mood...
                    </div>
                  ) : song?.title ? (
                    <div className="scanner-result-card__track">
                      <img src={song.posterUrl} alt={song.title} className="track-art" />
                      <div className="track-info">
                        <div className="track-info-header">
                          <span className="track-playing-label">▶ NOW PLAYING</span>
                          <div className="mini-wave">
                            <span /><span /><span />
                          </div>
                        </div>
                        <h4 className="track-title">{song.title}</h4>
                        <p className="track-artist">{song.artist || 'Curated Selection'}</p>
                        <div className="track-actions-row">
                          <span className="track-mood-badge" style={{ backgroundColor: moodColors[detectedMood] }}>
                            {detectedMood} Vibe
                          </span>
                          <button
                            className="next-mood-song-btn"
                            onClick={() => handleGetSong(detectedMood, true)}
                            title="Play another song for this mood"
                          >
                            ⏭️ Another {detectedMood} Song
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="scanner-result-card__empty">
                      <p>🎵 Finding recommended song...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="scanner-placeholder-card">
              <div className="scanner-placeholder-card__icon">🧠</div>
              <h3>Ready to Scan</h3>
              <p>Position your face in front of the camera and click <strong>"Scan Face Emotion"</strong> to detect your mood.</p>
            </div>
          )}

          {/* Quick Manual Override */}
          <div className="scanner-override">
            <span className="scanner-override__label">OR SELECT MANUALLY</span>
            <div className="scanner-override__chips">
              {Object.entries(moodEmojis).map(([m, emoji]) => (
                <button
                  key={m}
                  className={`override-chip ${detectedMood === m ? 'override-chip--active' : ''}`}
                  onClick={() => handleManualMoodSelect(m)}
                  style={{ '--chip-color': moodColors[m] }}
                >
                  <span>{emoji}</span>
                  <span>{m}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ScannerPage

