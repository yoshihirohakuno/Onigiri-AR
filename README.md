# Hand-Food AR (Onigiri)

A web-based Augmented Reality experience where you can spawn and eat a giant 3D Onigiri using your hands and face. Built with React, Three.js, and MediaPipe.

## 🌟 Features

- **Gesture Spawning (Easy Mode)**: Simply bring your two hands close together in front of the camera to spawn a 3D Onigiri. No complex gestures required.
- **Hand Tracking**: The Onigiri follows your hand position in 3D space.
- **Face & Mouth Tracking**: Detects your mouth to simulate eating.
- **Interactive Eating**:
  - Bring the onigiri very close to your mouth to take a bite.
  - The model shrinks as you eat it.
  - **Holding Mechanic**: If you pull the onigiri away before finishing it, it regrows to its full size, allowing you to hold it.

## 🛠️ Tech Stack

- **Framework**: React + TypeScript + Vite
- **3D Engine**: Three.js (@react-three/fiber, @react-three/drei)
- **Computer Vision**: MediaPipe (Hand Landmarker, Face Landmarker)
- **Styling**: CSS Modules

## 🚀 Getting Started

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```

3. **Open in Browser**
   - Navigate to `http://localhost:5173`
   - **Allow Camera Access** when prompted.

## 🎮 How to Play

1. **Start**: Click the colored "Start" button (e.g., "v7 Holding Fix").
2. **Spawn**: Raise both hands and bring them close together (distance < 0.4). The onigiri will appear between them.
3. **Eat**: Bring the onigiri close to your mouth. You will see it shrink.
4. **Hold**: Move it away to stop eating; it will return to normal size.

## 🔍 Troubleshooting

- **No Camera**: Ensure your browser has permission and no other app is using the camera.
- **Lag**: This app requires a GPU. Performance may vary on mobile devices or older laptops.
- **Debug Mode**: Click "Debug ON" to see tracking status and detected gestures.
