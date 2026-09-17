import { useEffect, useRef, useState } from "react";
import { initFace, detectExpression } from "../utils/utils";
import "./FaceExpression.scss";

export default function FaceExpression({ onMoodDetected, onMoodError }) {
  const videoRef = useRef(null);
  const landmarkRef = useRef(null);
  const historyRef = useRef([]);

  const [expression, setExpression] = useState("Ready to Scan ⚡");
  const [detecting, setDetecting] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const [initError, setInitError] = useState(null);
  const [topEmotions, setTopEmotions] = useState([]);
  const [detectedConfidence, setDetectedConfidence] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const setupAI = async () => {
      setExpression("Warming up Neural Vision (HD)...");
      const res = await initFace(videoRef, landmarkRef);
      if (!isMounted) return;

      if (res.success) {
        setModelReady(true);
        setExpression("Neutral 😐 (Ready)");
      } else {
        setInitError(res.error);
        setExpression("Camera / Model Error ⚠️");
      }
    };

    setupAI();

    return () => {
      isMounted = false;
      const landmarkEl = landmarkRef.current;
      const videoEl = videoRef.current;
      if (landmarkEl) landmarkEl.close();
      if (videoEl?.srcObject) {
        videoEl.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleDetect = async () => {
    if (detecting || !modelReady) return;
    setDetecting(true);
    setExpression("Analyzing 10 Neural FACS Frames...");
    setTopEmotions([]);
    setDetectedConfidence(null);

    try {
      const result = await detectExpression({
        videoRef,
        landmarkRef,
        historyRef,
        setExpression,
        sampleCount: 10,
        sampleDelayMs: 60
      });

      if (result && result.mood) {
        setExpression(result.expressionStr);
        setTopEmotions(result.topEmotions || []);
        setDetectedConfidence(result.confidence || 0);

        if (onMoodDetected) {
          onMoodDetected(result.mood);
        }
      } else if (result && result.error) {
        setExpression(result.error);
        if (onMoodError) {
          onMoodError(result.error);
        }
      }
    } catch (err) {
      console.error("Emotion detection error:", err);
      setExpression("Detection Failed ⚠️");
      if (onMoodError) {
        onMoodError("Detection failed. Please try again.");
      }
    } finally {
      setDetecting(false);
    }
  };

  return (
    <div className="face-expression">
      <div className="face-expression__card">
        {/* Cyber HUD corners */}
        <div className="hud-corner hud-corner--tl" />
        <div className="hud-corner hud-corner--tr" />
        <div className="hud-corner hud-corner--bl" />
        <div className="hud-corner hud-corner--br" />

        {/* HUD Header Status */}
        <div className="face-expression__hud-header">
          <span className="hud-badge">⚡ Neural Vision Engine</span>
          <span className="hud-badge hud-badge--spec">FACS 52-Blendshapes</span>
        </div>

        <div className="face-expression__video-wrapper">
          <video
            ref={videoRef}
            autoPlay
            muted
            playsInline
            className="face-expression__video"
          />
          
          {/* Cyber Scanning Beam Overlay */}
          {detecting && <div className="face-expression__scanner-beam" />}

          {/* HUD Target Reticle with Crosshairs */}
          <div className="face-expression__reticle">
            <div className="reticle-ring" />
            <div className="reticle-crosshair-v" />
            <div className="reticle-crosshair-h" />
          </div>

          <div className="face-expression__overlay" />
        </div>

        {/* Live Top Emotions Breakdown Bars */}
        {topEmotions.length > 0 && (
          <div className="face-expression__metrics">
            <div className="metrics-header">
              <span>Emotion Probabilities (Max Accuracy)</span>
              <span className="metrics-confidence">{detectedConfidence}% Confidence</span>
            </div>
            <div className="metrics-bars">
              {topEmotions.map((item, idx) => (
                <div key={item.mood} className="metric-row">
                  <span className="metric-label">
                    {item.emoji} {item.mood}
                  </span>
                  <div className="metric-bar-track">
                    <div 
                      className={`metric-bar-fill ${idx === 0 ? 'is-top' : ''}`}
                      style={{ width: `${item.confidence}%` }}
                    />
                  </div>
                  <span className="metric-value">{item.confidence}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="face-expression__controls">
          <div className={`face-expression__badge ${detecting ? "face-expression__badge--active" : ""}`}>
            <span className="face-expression__dot" />
            <span className="face-expression__text">
              {detecting ? "Sampling 10 Neural Frames..." : expression}
            </span>
          </div>

          {initError && (
            <div className="face-expression__error-note">
              <span>⚠️ {initError}</span>
            </div>
          )}

          <button
            className={`face-expression__button ${detecting ? "face-expression__button--scanning" : ""}`}
            onClick={handleDetect}
            disabled={detecting || !modelReady}
          >
            {detecting ? (
              <span className="btn-flex">
                <span className="btn-spinner" /> Scanning Blendshapes...
              </span>
            ) : !modelReady ? (
              <span className="btn-flex">
                <span className="btn-spinner" /> Initializing AI Vision...
              </span>
            ) : (
              <span className="btn-flex">
                ⚡ Scan Face Emotion (Max Precision)
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}