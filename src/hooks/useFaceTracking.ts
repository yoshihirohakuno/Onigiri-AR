import { useEffect, useRef, useState } from 'react';
import { FilesetResolver, FaceLandmarker } from '@mediapipe/tasks-vision';

export interface FaceTrackingResult {
    mouthPosition: { x: number; y: number; z: number } | null;
    isLoading: boolean;
}

export const useFaceTracking = (videoRef: React.RefObject<HTMLVideoElement>, isEnabled: boolean) => {
    const [result, setResult] = useState<FaceTrackingResult>({
        mouthPosition: null,
        isLoading: true,
    });

    const faceLandmarkerRef = useRef<FaceLandmarker | null>(null);
    const requestRef = useRef<number>();

    useEffect(() => {
        const setupFaceLandmarker = async () => {
            try {
                const vision = await FilesetResolver.forVisionTasks(
                    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.9/wasm"
                );
                faceLandmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
                    baseOptions: {
                        modelAssetPath: `https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
                        delegate: "GPU",
                    },
                    runningMode: "VIDEO",
                    numFaces: 1,
                });
                setResult((prev) => ({ ...prev, isLoading: false }));
            } catch (error) {
                console.error("Error setting up FaceLandmarker:", error);
            }
        };

        setupFaceLandmarker();

        return () => {
            if (faceLandmarkerRef.current) {
                faceLandmarkerRef.current.close();
            }
        };
    }, []);

    useEffect(() => {
        if (!isEnabled || !videoRef.current || !faceLandmarkerRef.current) return;

        // Check if video is loaded
        if (videoRef.current.readyState < 2) return;

        const detect = () => {
            if (!faceLandmarkerRef.current || !videoRef.current) return;

            // Ensure video is playing and has size
            if (videoRef.current.videoWidth === 0 || videoRef.current.videoHeight === 0) {
                requestRef.current = requestAnimationFrame(detect);
                return;
            }

            let startTimeMs = performance.now();
            const results = faceLandmarkerRef.current.detectForVideo(videoRef.current, startTimeMs);

            if (results.faceLandmarks && results.faceLandmarks.length > 0) {
                const landmarks = results.faceLandmarks[0];
                // Mouth center: Average of 13 (upper lip) and 14 (lower lip)
                // Or 13 and 14. 
                // 0-478 are standard landmarks.
                // 13: Upper lip center, 14: Lower lip center.
                const upper = landmarks[13];
                const lower = landmarks[14];

                const mouthCenter = {
                    x: (upper.x + lower.x) / 2,
                    y: (upper.y + lower.y) / 2,
                    z: (upper.z + lower.z) / 2
                };

                setResult({
                    mouthPosition: mouthCenter,
                    isLoading: false
                });
            }

            requestRef.current = requestAnimationFrame(detect);
        };

        requestRef.current = requestAnimationFrame(detect);

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
        };
    }, [isEnabled, videoRef.current, faceLandmarkerRef.current]);

    return result;
};
