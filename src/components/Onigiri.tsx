import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface OnigiriProps {
    trianglePosition: { x: number; y: number; z: number };
    mouthPosition: { x: number; y: number; z: number } | null;
    onConsumed: () => void;
}

export function Onigiri({ trianglePosition, mouthPosition, onConsumed }: OnigiriProps) {
    const { viewport } = useThree();
    const { scene } = useGLTF('/models/onigiri.glb');
    const ref = useRef<THREE.Group>(null);

    // Use a ref for scale to avoid re-renders during animation
    const scaleRef = useRef(1.0);
    const BASE_SCALE = 25.0; // Reduced to 25.0 (was 80.0 which was too big, 3.5 was too small)

    // Clone scene to avoid sharing state if multiple onigiris (though MVP is single)
    const clone = useRef(scene.clone());

    useFrame((state, delta) => {
        if (!ref.current) return;

        // 1. Update Position
        // Map normalized coordinates (0..1) to viewport coordinates.
        // X: 0 (Left of video) -> +Width/2 (Right of screen) because of Mirroring.
        // Y: 0 (Top of video) -> +Height/2 (Top of screen).
        // Logic: x_3d = (0.5 - x_norm) * width.
        //        y_3d = (0.5 - y_norm) * height.

        const x = (0.5 - trianglePosition.x) * viewport.width;
        const y = (0.5 - trianglePosition.y) * viewport.height;
        const z = 0;

        // Smooth lerp for position? MVP: Direct mapping is snappier for "Stick to hand".
        ref.current.position.set(x, y, z);

        // 2. Bite Logic
        if (mouthPosition) {
            const mouthX = (0.5 - mouthPosition.x) * viewport.width;
            const mouthY = (0.5 - mouthPosition.y) * viewport.height;

            // Distance in 3D units
            const dist = Math.hypot(x - mouthX, y - mouthY);

            // Threshold: 5% of viewport short dimension (Reduced from 15%)
            // This requires the user to bring the food much closer to the mouth.
            const threshold = Math.min(viewport.width, viewport.height) * 0.05;

            if (dist < threshold) {
                // Bite!
                // Reduce scale
                // Speed: 0.5 per second -> 2 seconds to eat
                const shrinkSpeed = 0.5;
                scaleRef.current -= shrinkSpeed * delta;

                if (scaleRef.current <= 0) {
                    scaleRef.current = 0;
                    onConsumed(); // This triggers parent state change which unmounts us
                    return;
                }
            } else {
                // Regrow if moved away (restore size)
                const growSpeed = 1.0;
                scaleRef.current += growSpeed * delta;
                if (scaleRef.current > 1.0) {
                    scaleRef.current = 1.0;
                }
            }
        }

        // Apply scale
        ref.current.scale.setScalar(scaleRef.current * BASE_SCALE);
    });

    return <primitive object={clone.current} ref={ref} />;
}

useGLTF.preload('/models/onigiri.glb');
