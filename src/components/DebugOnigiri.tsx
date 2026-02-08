import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface DebugOnigiriProps {
    trianglePosition: { x: number; y: number; z: number };
    mouthPosition: { x: number; y: number; z: number } | null;
    onConsumed: () => void;
}

export function DebugOnigiri({ trianglePosition, mouthPosition, onConsumed }: DebugOnigiriProps) {
    const { viewport } = useThree();
    const ref = useRef<THREE.Mesh>(null);

    // Use a ref for scale to avoid re-renders during animation
    const scaleRef = useRef(1.0);
    const BASE_SCALE = 15.0; // Scaled up 10x per user request

    useFrame((state, delta) => {
        if (!ref.current) return;

        // 1. Update Position
        const x = (0.5 - trianglePosition.x) * viewport.width;
        const y = (0.5 - trianglePosition.y) * viewport.height;
        const z = 0;

        ref.current.position.set(x, y, z);

        // 2. Bite Logic
        if (mouthPosition) {
            const mouthX = (0.5 - mouthPosition.x) * viewport.width;
            const mouthY = (0.5 - mouthPosition.y) * viewport.height;

            const dist = Math.hypot(x - mouthX, y - mouthY);
            const threshold = Math.min(viewport.width, viewport.height) * 0.2; // Slightly larger for debug

            if (dist < threshold) {
                const shrinkSpeed = 0.5;
                scaleRef.current -= shrinkSpeed * delta;

                if (scaleRef.current <= 0) {
                    scaleRef.current = 0;
                    onConsumed();
                    return;
                }
            }
        }

        // Apply scale
        ref.current.scale.setScalar(scaleRef.current * BASE_SCALE);
    });

    return (
        <mesh ref={ref}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshStandardMaterial color="red" wireframe={false} />
        </mesh>
    );
}
