import {
  FaceLandmarker,
  FilesetResolver
} from "@mediapipe/tasks-vision";

// INIT FUNCTION
export const initFace = async (videoRef, landmarkRef) => {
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

  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  if (videoRef.current) {
    videoRef.current.srcObject = stream;
    videoRef.current.onloadeddata = () => {
      videoRef.current.play();
    };
  }
};

// DETECT FUNCTION
export const detectExpression = ({
  videoRef,
  landmarkRef,
  historyRef,
  setExpression,
  getAvg
}) => {
  if (!landmarkRef.current || !videoRef.current) return;

  setExpression("Detecting...");

  setTimeout(() => {
    const results = landmarkRef.current.detectForVideo(
      videoRef.current,
      performance.now()
    );

    if (!results.faceBlendshapes || results.faceBlendshapes.length === 0) {
      setExpression("No face detected ⚠️");
      return;
    }

    const blendshapes = results.faceBlendshapes[0].categories;

    const getScore = (name) =>
      blendshapes.find((b) => b.categoryName === name)?.score || 0;

    const data = {
      smile:
        (getScore("mouthSmileLeft") + getScore("mouthSmileRight")) / 2,
      frown:
        (getScore("mouthFrownLeft") + getScore("mouthFrownRight")) / 2,
      jawOpen: getScore("jawOpen"),
      browUp: getScore("browInnerUp"),
      browDown:
        (getScore("browDownLeft") + getScore("browDownRight")) / 2,
      eyeClosed:
        (getScore("eyeBlinkLeft") + getScore("eyeBlinkRight")) / 2,
      eyeSquint:
        (getScore("eyeSquintLeft") + getScore("eyeSquintRight")) / 2,
      eyeWide:
        (getScore("eyeWideLeft") + getScore("eyeWideRight")) / 2,
      noseSneer:
        (getScore("noseSneerLeft") + getScore("noseSneerRight")) / 2,
      mouthPress:
        (getScore("mouthPressLeft") + getScore("mouthPressRight")) / 2
    };

    historyRef.current.push(data);
    if (historyRef.current.length > 5) {
      historyRef.current.shift();
    }

    const smile = getAvg("smile");
    const frown = getAvg("frown");
    const jawOpen = getAvg("jawOpen");
    const browUp = getAvg("browUp");
    const browDown = getAvg("browDown");
    const eyeClosed = getAvg("eyeClosed");
    const eyeSquint = getAvg("eyeSquint");
    const eyeWide = getAvg("eyeWide") || 0;
    const noseSneer = getAvg("noseSneer") || 0;
    const mouthPress = getAvg("mouthPress") || 0;

    const positive = smile + eyeSquint;
    const negative = frown + browDown;
    const openness = jawOpen + browUp + eyeWide;

    const scores = {
      Excited:
        (smile * 1.5 + jawOpen * 1.2 + eyeWide * 0.8) -
        (frown * 1.0 + browDown * 0.5),

      Happy:
        (smile * 1.3 + eyeSquint * 0.6) -
        (frown * 1.2 + browDown * 0.8 + jawOpen * 0.5),

      Sad:
        (frown * 1.6 + browUp * 0.7 + eyeClosed * 0.4) -
        (smile * 1.4 + jawOpen * 0.3),

      Angry:
        (browDown * 1.7 + frown * 0.6 + mouthPress * 0.5) -
        (browUp * 0.8 + smile * 1.0),

      Fearful:
        (eyeWide * 1.5 + jawOpen * 1.0 + browUp * 1.0) -
        (smile * 1.0 + eyeClosed * 1.0),

      Disgusted:
        (noseSneer * 1.8 + mouthPress * 1.0 + frown * 0.6) -
        (smile * 1.0 + jawOpen * 0.5),

      Confused:
        (browDown * 1.2 + eyeSquint * 1.0 + frown * 0.5) -
        (smile * 1.0 + eyeWide * 0.5),

      Surprised:
        (jawOpen * 1.5 + browUp * 1.0) -
        (eyeClosed * 0.7 + frown * 0.5 + smile * 0.5),

      Neutral:
        0.5 -
        (positive * 0.4 + negative * 0.4 + openness * 0.4)
    };

    let best = "Neutral";
    let maxScore = 0.4;
    let secondBest = 0;

    for (const key in scores) {
      if (scores[key] > maxScore) {
        secondBest = maxScore;
        maxScore = scores[key];
        best = key;
      } else if (scores[key] > secondBest) {
        secondBest = scores[key];
      }
    }

    if (maxScore - secondBest < 0.08) {
      best = "Neutral";
    }

    const emojiMap = {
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

    setExpression(`${best} ${emojiMap[best]}`);
  }, 200);
};