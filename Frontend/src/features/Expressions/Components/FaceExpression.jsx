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

  useEffect(() => {
    let isMounted = true;

    const setupAI = async () => {
      setExpression("Warming up Neural Vision...");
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
    setExpression("Analyzing Neural Blendshapes...");

    try {
      const result = await detectExpression({
        videoRef,
        landmarkRef,
        historyRef,
        setExpression,
        sampleCount: 5,
        sampleDelayMs: 120
      });

      if (result && result.mood) {
        setExpression(result.expressionStr);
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

          {/* HUD Target Reticle */}
          <div className="face-expression__reticle">
            <div className="reticle-ring" />
          </div>

          <div className="face-expression__overlay" />
        </div>

        <div className="face-expression__controls">
          <div className={`face-expression__badge ${detecting ? "face-expression__badge--active" : ""}`}>
            <span className="face-expression__dot" />
            <span className="face-expression__text">
              {detecting ? "Analyzing Blendshapes..." : expression}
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
                <span className="btn-spinner" /> AI Neural Scan...
              </span>
            ) : !modelReady ? (
              <span className="btn-flex">
                <span className="btn-spinner" /> Initializing AI...
              </span>
            ) : (
              <span className="btn-flex">
                ⚡ Scan Face Emotion
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}