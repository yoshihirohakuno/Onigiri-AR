# Decisions Log

## 2026-02-07 Project Kickoff

### 3D Model Strategy
- **Decision**: Use `Meshy_AI_Onigiri_Delight_0128135620_texture.glb` found in `/mnt/c/Users/yoshi/OneDrive/Desktop/3D/おにぎり/old`.
- **Reason**: Only complete GLB model available.
- **Constraint Handling**: Since no intermediate "bitten" models exist (onigiri_1.glb, etc.), we will implement the "Bite Effect" by scaling down the model as permitted by the MVP specifications ("段階モデルが無い場合：一時的にスケール縮小で代替可").

### Tech Stack
- Frontend: Vite + TypeScript
- 3D: Three.js
- Vision: MediaPipe Hands (Gesture), MediaPipe Face Mesh (Mouth)
- State Management: Minimal (React state or vanilla JS object)

### Gesture Definitions
- **Triangle**: Two hands, index and thumbs forming a shape.
  - **Thresholds Updated (2026-02-07)**:
    - Pinch Threshold: 0.1 (was 0.05)
    - Hands Close Threshold: 0.25 (was 0.15)
    - Reason: User reported difficulty in spawning. Relaxed for child-friendly experience.
- **Eat**: Unlocked triangle + proximity to mouth.
