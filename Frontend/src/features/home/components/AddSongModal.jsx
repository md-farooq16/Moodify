import React, { useState, useRef, useContext } from 'react'
import { uploadSong } from '../services/song.api'
import { songContext } from '../song.context'
import './AddSongModal.scss'

const MOODS = [
  { value: 'Excited', emoji: '🤩', color: '#f59e0b' },
  { value: 'Happy', emoji: '😊', color: '#10b981' },
  { value: 'Sad', emoji: '😢', color: '#3b82f6' },
  { value: 'Angry', emoji: '😠', color: '#ef4444' },
  { value: 'Fearful', emoji: '😨', color: '#8b5cf6' },
  { value: 'Disgusted', emoji: '🤢', color: '#84cc16' },
  { value: 'Confused', emoji: '🤔', color: '#06b6d4' },
  { value: 'Surprised', emoji: '😲', color: '#ec4899' },
  { value: 'Neutral', emoji: '😐', color: '#64748b' }
]

export default function AddSongModal({ isOpen, onClose, onSongAdded }) {
  const { setSong } = useContext(songContext)
  const [audioFile, setAudioFile] = useState(null)
  const [posterFile, setPosterFile] = useState(null)
  const [title, setTitle] = useState('')
  const [artist, setArtist] = useState('')
  const [selectedMood, setSelectedMood] = useState('Happy')
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [activeStep, setActiveStep] = useState(1) // 1: Multer, 2: ID3, 3: ImageKit, 4: MongoDB
  const [uploadResult, setUploadResult] = useState(null)
  const [error, setError] = useState(null)

  const audioInputRef = useRef(null)
  const posterInputRef = useRef(null)

  if (!isOpen) return null

  const handleAudioSelect = (file) => {
    if (!file) return
    setAudioFile(file)
    setError(null)
    // Pre-populate title from clean filename
    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ')
    if (!title) setTitle(cleanName)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = e.dataTransfer.files
    if (files && files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|ogg|m4a|flac)$/i)) {
        handleAudioSelect(file)
      } else {
        setError('Please drop a valid audio file (.mp3, .wav, .m4a, .ogg)')
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!audioFile) {
      setError('Please select or drop an audio file')
      return
    }

    setUploading(true)
    setError(null)
    setUploadProgress(15)
    setActiveStep(1) // Stage 1: Multer Buffering

    try {
      const formData = new FormData()
      formData.append('song', audioFile)
      formData.append('mood', selectedMood)
      if (title) formData.append('title', title)
      if (artist) formData.append('artist', artist)
      if (posterFile) formData.append('poster', posterFile)

      // Step simulation for pipeline visualization
      const stepTimer1 = setTimeout(() => {
        setActiveStep(2) // Stage 2: ID3 Parsing
        setUploadProgress(40)
      }, 500)

      const stepTimer2 = setTimeout(() => {
        setActiveStep(3) // Stage 3: ImageKit CDN Streaming
        setUploadProgress(70)
      }, 1200)

      const res = await uploadSong(formData, (progressEvent) => {
        if (progressEvent.total) {
          const pct = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          setUploadProgress(Math.max(70, pct))
        }
      })

      clearTimeout(stepTimer1)
      clearTimeout(stepTimer2)
      setActiveStep(4) // Stage 4: MongoDB Atlas Stored
      setUploadProgress(100)
      setUploadResult(res.song)

      if (onSongAdded) {
        onSongAdded(res.song)
      }
    } catch (err) {
      console.error('Song upload failed:', err)
      setError(err.response?.data?.message || err.message || 'Upload failed. Please verify your connection.')
      setUploading(false)
    }
  }

  const handlePlayUploaded = () => {
    if (uploadResult) {
      setSong(uploadResult, [uploadResult], 0)
      handleClose()
    }
  }

  const handleClose = () => {
    setAudioFile(null)
    setPosterFile(null)
    setTitle('')
    setArtist('')
    setUploading(false)
    setUploadProgress(0)
    setActiveStep(1)
    setUploadResult(null)
    setError(null)
    onClose()
  }

  return (
    <div className="add-song-modal-backdrop" onClick={handleClose}>
      <div className="add-song-modal glass-card" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="add-song-modal__header">
          <div className="add-song-modal__title-group">
            <span className="add-song-modal__badge">🚀 Audio Ingestion Pipeline</span>
            <h2>Upload & Stream New Track</h2>
          </div>
          <button className="add-song-modal__close-btn" onClick={handleClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* Pipeline Architecture Banner */}
        <div className="add-song-pipeline-banner">
          <div className="pipeline-banner__header">
            <span className="pipeline-banner__sparkle">⚡</span>
            <strong>How the Multer + ID3 parsing + ImageKit pipeline works:</strong>
          </div>
          <p className="pipeline-banner__quote">
            &ldquo;When an audio file is uploaded, <strong>Multer</strong> buffers the binary data in Node.js. 
            Before saving anything, our server parses the binary <strong>ID3 tags</strong> to automatically extract 
            the song title, artist, album, and embedded cover art. We stream the raw audio file and the extracted 
            image buffer straight to <strong>ImageKit CDN</strong> for optimized global delivery. We then store only the 
            lightweight metadata and the CDN URLs inside <strong>MongoDB Atlas</strong>, keeping our database lean and fast.&rdquo;
          </p>

          {/* 4-Stage Visual Indicators */}
          <div className="pipeline-stages">
            <div className={`pipeline-stage ${activeStep >= 1 ? 'is-active' : ''}`}>
              <div className="pipeline-stage__icon">📥</div>
              <div className="pipeline-stage__info">
                <span className="stage-title">1. Multer Buffer</span>
                <span className="stage-desc">Binary in Node.js RAM</span>
              </div>
            </div>
            <div className="pipeline-arrow">➔</div>
            <div className={`pipeline-stage ${activeStep >= 2 ? 'is-active' : ''}`}>
              <div className="pipeline-stage__icon">🏷️</div>
              <div className="pipeline-stage__info">
                <span className="stage-title">2. ID3 Parser</span>
                <span className="stage-desc">Extracts Tags & Art</span>
              </div>
            </div>
            <div className="pipeline-arrow">➔</div>
            <div className={`pipeline-stage ${activeStep >= 3 ? 'is-active' : ''}`}>
              <div className="pipeline-stage__icon">🚀</div>
              <div className="pipeline-stage__info">
                <span className="stage-title">3. ImageKit CDN</span>
                <span className="stage-desc">Direct Stream to Edge</span>
              </div>
            </div>
            <div className="pipeline-arrow">➔</div>
            <div className={`pipeline-stage ${activeStep >= 4 ? 'is-active' : ''}`}>
              <div className="pipeline-stage__icon">🍃</div>
              <div className="pipeline-stage__info">
                <span className="stage-title">4. MongoDB Atlas</span>
                <span className="stage-desc">Stores CDN URLs & Meta</span>
              </div>
            </div>
          </div>
        </div>

        {/* Upload Success Screen */}
        {uploadResult ? (
          <div className="upload-success-state">
            <div className="success-icon-wrapper">
              <span className="success-icon">🎉</span>
              <div className="success-glow" />
            </div>
            <h3>Track Successfully Uploaded!</h3>
            <p className="success-desc">
              Your audio has been streamed to ImageKit CDN and cataloged under the <strong>{uploadResult.mood}</strong> library.
            </p>

            <div className="uploaded-card glass-card">
              <img src={uploadResult.posterUrl} alt={uploadResult.title} className="uploaded-card__art" />
              <div className="uploaded-card__meta">
                <h4>{uploadResult.title}</h4>
                <p>{uploadResult.artist || 'Moodify Artist'} · <span className="uploaded-card__mood">{uploadResult.mood}</span></p>
                <span className="uploaded-card__cdn">CDN: {uploadResult.url.substring(0, 45)}...</span>
              </div>
            </div>

            <div className="upload-success-actions">
              <button className="btn-primary-play" onClick={handlePlayUploaded}>
                ▶ Play Track Now
              </button>
              <button className="btn-secondary-done" onClick={handleClose}>
                Done
              </button>
            </div>
          </div>
        ) : (
          <form className="add-song-form" onSubmit={handleSubmit}>
            {/* Audio Dropzone */}
            <div
              className={`audio-dropzone ${isDragging ? 'is-dragging' : ''} ${audioFile ? 'has-file' : ''}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => audioInputRef.current && audioInputRef.current.click()}
            >
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac"
                style={{ display: 'none' }}
                onChange={(e) => handleAudioSelect(e.target.files[0])}
              />

              {audioFile ? (
                <div className="dropzone-file-info">
                  <span className="dropzone-file-icon">🎵</span>
                  <div className="dropzone-file-text">
                    <strong>{audioFile.name}</strong>
                    <span>{(audioFile.size / (1024 * 1024)).toFixed(2)} MB · Click to change file</span>
                  </div>
                  <span className="dropzone-badge">Ready for Ingestion</span>
                </div>
              ) : (
                <div className="dropzone-placeholder">
                  <span className="dropzone-icon">☁️</span>
                  <strong>Choose an Audio File or Drag & Drop</strong>
                  <p>Supports MP3, WAV, M4A, OGG, FLAC with embedded ID3 metadata</p>
                </div>
              )}
            </div>

            {/* Form Fields Grid */}
            <div className="form-grid">
              {/* Mood Selector */}
              <div className="form-group form-group--full">
                <label className="form-label">Assign Mood Library</label>
                <div className="mood-pills-selector">
                  {MOODS.map((m) => {
                    const isSelected = selectedMood === m.value
                    return (
                      <button
                        type="button"
                        key={m.value}
                        className={`mood-pill ${isSelected ? 'mood-pill--selected' : ''}`}
                        onClick={() => setSelectedMood(m.value)}
                        style={{ '--mood-col': m.color }}
                      >
                        <span>{m.emoji}</span>
                        <span>{m.value}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Title Input */}
              <div className="form-group">
                <label className="form-label">Track Title (Auto-detected from ID3)</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Midnight Waves"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              {/* Artist Input */}
              <div className="form-group">
                <label className="form-label">Artist / Creator</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Tycho or Self"
                  value={artist}
                  onChange={(e) => setArtist(e.target.value)}
                />
              </div>

              {/* Optional Custom Cover Art */}
              <div className="form-group form-group--full">
                <label className="form-label">Cover Artwork (Optional - Extracted automatically from ID3)</label>
                <div 
                  className="poster-picker" 
                  onClick={() => posterInputRef.current && posterInputRef.current.click()}
                >
                  <input
                    ref={posterInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => setPosterFile(e.target.files[0])}
                  />
                  <span>🖼️</span>
                  <span>{posterFile ? posterFile.name : 'Upload custom cover (or leave empty to auto-extract from ID3 tag / mood art)'}</span>
                </div>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="form-error-banner">
                <span>⚠️ {error}</span>
              </div>
            )}

            {/* Upload Progress Bar */}
            {uploading && (
              <div className="upload-progress-wrapper">
                <div className="progress-labels">
                  <span>
                    {activeStep === 1 && '📥 Buffering binary in Node.js RAM...'}
                    {activeStep === 2 && '🏷️ Extracting ID3 tags & embedded cover...'}
                    {activeStep === 3 && '🚀 Streaming raw audio to ImageKit CDN...'}
                    {activeStep === 4 && '🍃 Persisting metadata to MongoDB Atlas...'}
                  </span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="progress-bar-track">
                  <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="add-song-modal__footer">
              <button type="button" className="btn-cancel" onClick={handleClose} disabled={uploading}>
                Cancel
              </button>
              <button type="submit" className="btn-submit" disabled={uploading || !audioFile}>
                {uploading ? 'Processing Pipeline...' : '⚡ Upload to ImageKit CDN'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
