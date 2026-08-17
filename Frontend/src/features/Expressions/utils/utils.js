import {
  FaceLandmarker,
  FilesetResolver
} from "@mediapipe/tasks-vision";

export const emojiMap = {
  Excited: "🤩",
  Happy: "😊",
  Sad: "😢",
  Angry: "😠",
  Fearful: "😨",
  Disgusted: "🤢",
  Confused: "🤔",
  Surprised: "😲",
  Neutral: "😐"
};

// INIT FUNCTION
export const initFace = async (videoRef, landmarkRef) => {
  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    landmarkRef.current = await FaceLandmarker.createFromOptions(
      vision,
      {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
        },
        outputFaceBlendshapes: true,
        runningMode: "VIDEO",
        numFaces: 1
      }
    );

    const stream = await navigator.mediaDevices.getUserMedia({ 
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: "user" } 
    });

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.onloadedmetadata = () => {
        videoRef.current.play().catch(e => console.warn("Video play interrupted:", e));
      };
    }
    return { success: true };
  } catch (error) {
    console.error("Failed to initialize FaceLandmarker or Camera:", error);
    return { success: false, error: error.message || "Failed to initialize camera or AI vision model" };
  }
};

// DETECT FUNCTION
export const detectExpression = async ({
  videoRef,
  landmarkRef,
  historyRef,
  setExpression,
  sampleCount = 5,
  sampleDelayMs = 120
}) => {
  if (!landmarkRef.current || !videoRef.current) {
    return { mood: null, error: "AI Scanner or camera not initialized" };
  }

  const video = videoRef.current;
  if (video.readyState < 2) {
    return { mood: null, error: "Camera video stream is not ready" };
  }

  const collectedSamples = [];

  // Multi-frame neural sampling loop for maximum accuracy and stability
  for (let i = 0; i < sampleCount; i++) {
    try {
      const results = landmarkRef.current.detectForVideo(
        video,
        performance.now()
      );

      if (results.faceBlendshapes && results.faceBlendshapes.length > 0) {
        const blendshapes = results.faceBlendshapes[0].categories;
        const getScore = (name) => blendshapes.find((b) => b.categoryName === name)?.score || 0;

        collectedSamples.push({
          smile: (getScore("mouthSmileLeft") + getScore("mouthSmileRight")) / 2,
          frown: (getScore("mouthFrownLeft") + getScore("mouthFrownRight")) / 2,
          jawOpen: getScore("jawOpen"),
          browUp: getScore("browInnerUp"),
          browDown: (getScore("browDownLeft") + getScore("browDownRight")) / 2,
          eyeClosed: (getScore("eyeBlinkLeft") + getScore("eyeBlinkRight")) / 2,
          eyeSquint: (getScore("eyeSquintLeft") + getScore("eyeSquintRight")) / 2,
          eyeWide: (getScore("eyeWideLeft") + getScore("eyeWideRight")) / 2,
          noseSneer: (getScore("noseSneerLeft") + getScore("noseSneerRight")) / 2,
          mouthPress: (getScore("mouthPressLeft") + getScore("mouthPressRight")) / 2
        });
      }
    } catch (err) {
      console.warn("Frame sample detection failed:", err);
    }

    if (i < sampleCount - 1) {
      await new Promise(r => setTimeout(r, sampleDelayMs));
    }
  }

  if (collectedSamples.length === 0) {
    if (setExpression) setExpression("No face detected ⚠️");
    return { mood: null, error: "No face detected in the reticle" };
  }

  // Calculate average blendshapes across all sampled frames
  const getAvg = (key) => {
    const sum = collectedSamples.reduce((acc, curr) => acc + (curr[key] || 0), 0);
    return sum / collectedSamples.length;
  };

  const smile = getAvg("smile");
  const frown = getAvg("frown");
  const jawOpen = getAvg("jawOpen");
  const browUp = getAvg("browUp");
  const browDown = getAvg("browDown");
  const eyeClosed = getAvg("eyeClosed");
  const eyeSquint = getAvg("eyeSquint");
  const eyeWide = getAvg("eyeWide");
  const noseSneer = getAvg("noseSneer");
  const mouthPress = getAvg("mouthPress");

  const positive = smile + eyeSquint;
  const negative = frown + browDown;
  const openness = jawOpen + browUp + eyeWide;

  const scores = {
    Excited: (smile * 1.5 + jawOpen * 1.2 + eyeWide * 0.8) - (frown * 1.0 + browDown * 0.5),
    Happy: (smile * 1.4 + eyeSquint * 0.6) - (frown * 1.2 + browDown * 0.8 + jawOpen * 0.5),
    Sad: (frown * 1.6 + browUp * 0.7 + eyeClosed * 0.4) - (smile * 1.4 + jawOpen * 0.3),
    Angry: (browDown * 1.7 + frown * 0.6 + mouthPress * 0.5) - (browUp * 0.8 + smile * 1.0),
    Fearful: (eyeWide * 1.5 + jawOpen * 1.0 + browUp * 1.0) - (smile * 1.0 + eyeClosed * 1.0),
    Disgusted: (noseSneer * 1.8 + mouthPress * 1.0 + frown * 0.6) - (smile * 1.0 + jawOpen * 0.5),
    Confused: (browDown * 1.2 + eyeSquint * 1.0 + frown * 0.5) - (smile * 1.0 + eyeWide * 0.5),
    Surprised: (jawOpen * 1.5 + browUp * 1.0) - (eyeClosed * 0.7 + frown * 0.5 + smile * 0.5),
    Neutral: 0.35 - (positive * 0.4 + negative * 0.4 + openness * 0.4)
  };

  let best = "Neutral";
  let maxScore = -Infinity;
  let secondBest = -Infinity;

  for (const key in scores) {
    if (scores[key] > maxScore) {
      secondBest = maxScore;
      maxScore = scores[key];
      best = key;
    } else if (scores[key] > secondBest) {
      secondBest = scores[key];
    }
  }

  // If the scores are too weak or inconclusive, classify as Neutral
  if (maxScore < 0.15 || (best !== "Neutral" && maxScore - secondBest < 0.04)) {
    best = "Neutral";
  }

  const emoji = emojiMap[best] || "😐";
  const expressionStr = `${best} ${emoji}`;

  if (setExpression) {
    setExpression(expressionStr);
  }

  return {
    mood: best,
    emoji: emoji,
    expressionStr: expressionStr,
    scores: scores
  };
};