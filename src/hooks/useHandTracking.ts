import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';

export interface HandTrackingResult {
  isTriangleFormed: boolean;
  trianglePosition: { x: number; y: number; z: number } | null;
  landmarks: any[];
  isLoading: boolean;
  numHands: number;
  debugInfo?: {
    pinch1: boolean;
    pinch2: boolean;
    distHands: number;
    distPinch1: number;
    distPinch2: number;
  };
}

export const useHandTracking = (videoRef: React.RefObject<HTMLVideoElement>, isEnabled: boolean) => {
  const [result, setResult] = useState<HandTrackingResult>({
    isTriangleFormed: false,
    trianglePosition: null, // Normalized coordinates
    landmarks: [],
    isLoading: true,
    numHands: 0,
    debugInfo: undefined
  });

  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const requestRef = useRef<number>(0);

  // Constants for gesture detection - Relaxed for easier detection
  const PINCH_THRESHOLD = 0.15; // Relaxed from 0.1
  const HANDS_CLOSE_THRESHOLD = 0.4; // Relaxed from 0.35, pinch requirement removed
  const TRIANGLE_HOLD_TIME = 300; // ms
  const COOLDOWN_TIME = 1000; // ms

  const lastTriangleTime = useRef<number>(0);
  const triangleHoldStart = useRef<number | null>(null);

  useEffect(() => {
    const setupHandLandmarker = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
        );
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
            delegate: "GPU",
          },
          runningMode: "VIDEO",
          numHands: 2,
        });
        setResult((prev) => ({ ...prev, isLoading: false }));
      } catch (error) {
        console.error("Error setting up HandLandmarker:", error);
      }
    };

    setupHandLandmarker();

    return () => {
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!isEnabled || !videoRef.current || !handLandmarkerRef.current) return;

    // Check if video is loaded
    if (videoRef.current.readyState < 2) return;

    const detect = () => {
      if (!handLandmarkerRef.current || !videoRef.current) return;

      // Ensure video is playing and has size
      if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
        requestRef.current = requestAnimationFrame(detect);
        return;
      }

      let startTimeMs = performance.now();
      const results = handLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

      // Gesture Logic
      let isTriangle = false;
      let triPos = null;
      const numHands = results.landmarks ? results.landmarks.length : 0;

      // Debug output vars
      let debugPinch1 = false;
      let debugPinch2 = false;
      let debugDistPinch1 = -1;
      let debugDistPinch2 = -1;
      let debugDistHands = -1;

      if (numHands === 2) {
        // We have 2 hands
        const hand1 = results.landmarks[0];
        const hand2 = results.landmarks[1];

        // 4 (ThumbTip), 8 (IndexTip)
        const getPinch = (landmarks: any[]) => {
          const thumb = landmarks[4];
          const index = landmarks[8];
          const dist = Math.hypot(thumb.x - index.x, thumb.y - index.y);
          return { isPinching: dist < PINCH_THRESHOLD, dist, center: { x: (thumb.x + index.x) / 2, y: (thumb.y + index.y) / 2, z: (thumb.z + index.z) / 2 } };
        };

        const pinch1 = getPinch(hand1);
        const pinch2 = getPinch(hand2);

        debugPinch1 = pinch1.isPinching;
        debugPinch2 = pinch2.isPinching;
        debugDistPinch1 = pinch1.dist;
        debugDistPinch2 = pinch2.dist;

        // Relaxed gesture: We ignore pinch state and just check if hands are close
        if (true) {
          // Check distance between hands
          const distHands = Math.hypot(pinch1.center.x - pinch2.center.x, pinch1.center.y - pinch2.center.y);
          debugDistHands = distHands;

          if (distHands < HANDS_CLOSE_THRESHOLD) {
            // Potential Triangle (Hands close)
            // Check hold time
            if (triangleHoldStart.current === null) {
              triangleHoldStart.current = Date.now();
            } else if (Date.now() - triangleHoldStart.current > TRIANGLE_HOLD_TIME) {
              isTriangle = true;
              // Calculate center of two pinches (still using pinch centers as hand centers)
              triPos = {
                x: (pinch1.center.x + pinch2.center.x) / 2,
                y: (pinch1.center.y + pinch2.center.y) / 2,
                z: (pinch1.center.z + pinch2.center.z) / 2
              };
            }
          } else {
            triangleHoldStart.current = null;
          }
        } else {
          triangleHoldStart.current = null;
        }
      } else {
        triangleHoldStart.current = null;
      }

      setResult({
        isTriangleFormed: isTriangle,
        trianglePosition: triPos,
        landmarks: results.landmarks,
        isLoading: false,
        numHands: numHands,
        debugInfo: {
          pinch1: debugPinch1,
          pinch2: debugPinch2,
          distHands: debugDistHands,
          distPinch1: debugDistPinch1,
          distPinch2: debugDistPinch2
        }
      });

      requestRef.current = requestAnimationFrame(detect);
    };

    requestRef.current = requestAnimationFrame(detect);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isEnabled, videoRef.current, handLandmarkerRef.current]);

  return result;
};
