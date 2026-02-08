import { useRef, useState, useEffect } from 'react';
import './App.css';
import { ARCanvas } from './components/ARCanvas';
import { useHandTracking } from './hooks/useHandTracking';
import { useFaceTracking } from './hooks/useFaceTracking';

function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const [debugModel, setDebugModel] = useState(false);
  const [forceSpawn, setForceSpawn] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);

  // Tracking Hooks
  const {
    isTriangleFormed,
    trianglePosition,
    isLoading: handLoading,
    landmarks: handLandmarks,
    debugInfo,
    numHands
  } = useHandTracking(videoRef as React.RefObject<HTMLVideoElement>, isStarted);

  const {
    mouthPosition,
    isLoading: faceLoading
  } = useFaceTracking(videoRef as React.RefObject<HTMLVideoElement>, isStarted);

  // Game Logic State
  const [hasEaten, setHasEaten] = useState(false);

  // Reset eaten state when gesture is broken
  useEffect(() => {
    if (!isTriangleFormed) {
      setHasEaten(false);
    }
  }, [isTriangleFormed]);

  const startExperience = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();
          setIsStarted(true);
        };
      }
    } catch (err) {
      console.error("Camera Error:", err);
      setPermissionError("Camera access denied or not available.");
    }
  };

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div id="app-container">
      {/* Video Feed Background */}
      <video
        ref={videoRef}
        className="video-feed"
        playsInline
        muted
        autoPlay
      />

      {/* AR Overlay */}
      {isStarted && (
        <ARCanvas
          isTriangleFormed={(isTriangleFormed || forceSpawn) && !hasEaten}
          trianglePosition={forceSpawn && !trianglePosition ? { x: 0.5, y: 0.5, z: 0 } : trianglePosition}
          mouthPosition={mouthPosition}
          onConsumed={() => setHasEaten(true)}
          debugModel={debugModel}
        />
      )}

      {/* UI Overlay */}
      <div className="ui-overlay">
        <div className="top-bar">
          <button onClick={toggleFullScreen} style={{ pointerEvents: 'auto', background: 'transparent', border: '1px solid white', color: 'white', padding: '5px 10px' }}>
            [ ] Fullscreen
          </button>
          <button onClick={() => setDebugMode(!debugMode)} style={{ pointerEvents: 'auto', marginLeft: '10px', background: 'transparent', border: '1px solid white', color: 'white', padding: '5px 10px' }}>
            Debug {debugMode ? 'ON' : 'OFF'}
          </button>
          <button
            onMouseDown={() => setForceSpawn(true)}
            onMouseUp={() => setForceSpawn(false)}
            onTouchStart={() => setForceSpawn(true)}
            onTouchEnd={() => setForceSpawn(false)}
            style={{ pointerEvents: 'auto', marginLeft: '10px', background: '#e74c3c', border: '1px solid white', color: 'white', padding: '5px 10px' }}
          >
            Spawn
          </button>
        </div>
        {/* Start Button / Initial State */}
        {!isStarted && !permissionError && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', pointerEvents: 'auto' }}>
            <button className="start-button" onClick={startExperience} style={{ backgroundColor: 'purple' }}>
              Start Hand-Food AR (v7 Holding Fix)
            </button>
            <label style={{ color: 'white', fontSize: '1.2em' }}>
              <input
                type="checkbox"
                checked={debugModel}
                onChange={(e) => setDebugModel(e.target.checked)}
                style={{ width: '20px', height: '20px', verticalAlign: 'middle', marginRight: '10px' }}
              />
              Use Red Sphere (Debug Model)
            </label>
            <p style={{ color: '#ccc', fontSize: '0.9em', maxWidth: '300px', textAlign: 'center' }}>
              Check this if the Onigiri model doesn't appear.
            </p>
          </div>
        )}

        {permissionError && (
          <div style={{ color: 'red', background: 'black', padding: '20px', pointerEvents: 'auto' }}>
            {permissionError}
          </div>
        )}

        {/* Debug Info */}
        {debugMode && isStarted && (
          <div className="ui-debug">
            <p>Hand Tracking: {handLoading ? "Loading..." : `Active (${numHands} hands)`}</p>
            <p>Face Tracking: {faceLoading ? "Loading..." : "Active"}</p>
            <p>Triangle: {isTriangleFormed ? "YES" : "NO"}</p>
            <p>Pos: {trianglePosition ? `x:${trianglePosition.x.toFixed(2)} y:${trianglePosition.y.toFixed(2)}` : "N/A"}</p>
            <p>Mouth: {mouthPosition ? `Detected` : "N/A"}</p>
            <p>Has Eaten: {hasEaten ? "YES" : "NO"}</p>
            <hr />
            <p>Pinch L: {debugInfo?.pinch1 ? "YES" : "NO"} ({(debugInfo?.distPinch1 || 0).toFixed(3)}) / {0.15}</p>
            <p>Pinch R: {debugInfo?.pinch2 ? "YES" : "NO"} ({(debugInfo?.distPinch2 || 0).toFixed(3)}) / {0.15}</p>
            <p>Dist Hands: {(debugInfo?.distHands || 0).toFixed(3)} / {0.4}</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
