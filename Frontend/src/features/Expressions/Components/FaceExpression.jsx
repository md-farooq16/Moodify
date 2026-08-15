import { useEffect, useRef, useState } from "react";
import { initFace, detectExpression } from "../utils/utils";
import "./FaceExpression.scss";

export default function FaceExpression({ onMoodDetected }) {
  const videoRef = useRef(null);
  const landmarkRef = useRef(null);
  const historyRef = useRef([]);

  const [expression, setExpression] = useState("Neutral 😐");
  const [detecting, setDetecting] = useState(false);

  useEffect(() => {
    initFace(videoRef, landmarkRef);
    const landmarkEl = landmarkRef.current;
    const videoEl = videoRef.current;
    return () => {
      if (landmarkEl) landmarkEl.close();
      if (videoEl?.srcObject) {
        videoEl.srcObject.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const getAvg = (key) => {
    const values = historyRef.current.map((h) => h[key] || 0);
    return values.reduce((a, b) => a + b, 0) / (values.length || 1);
  };

  const handleDetect = () => {
    setDetecting(true);
    detectExpression({ videoRef, landmarkRef, historyRef, setExpression, getAvg });
    setTimeout(() => {
      setDetecting(false);
      if (onMoodDetected) {
        onMoodDetected(expression);
      }
    }, 900);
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
            <span className="face-expression__text">{detecting ? "Analyzing Expressions..." : expression}</span>
          </div>

          <button
            className={`face-expression__button ${detecting ? "face-expression__button--scanning" : ""}`}
            onClick={handleDetect}
            disabled={detecting}
          >
            {detecting ? (
              <span className="btn-flex">
                <span className="btn-spinner" /> AI Neural Scan...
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