import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera, Environment, OrbitControls } from '@react-three/drei';
import { Onigiri } from './Onigiri';
import { DebugOnigiri } from './DebugOnigiri';
import { Suspense } from 'react';

interface ARCanvasProps {
    isTriangleFormed: boolean;
    trianglePosition: { x: number; y: number; z: number } | null;
    mouthPosition: { x: number; y: number; z: number } | null;
    onConsumed: () => void;
    debugModel?: boolean;
}

export const ARCanvas = ({ isTriangleFormed, trianglePosition, mouthPosition, onConsumed, debugModel = false }: ARCanvasProps) => {
    return (
        <div className="ar-canvas">
            <Canvas gl={{ alpha: true, antialias: true }} dpr={[1, 2]}>
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />

                <ambientLight intensity={0.8} />
                <directionalLight position={[5, 10, 5]} intensity={1.5} castShadow />
                <Environment preset="sunset" />

                <Suspense fallback={null}>
                    {isTriangleFormed && trianglePosition && (
                        debugModel ? (
                            <DebugOnigiri
                                trianglePosition={trianglePosition}
                                mouthPosition={mouthPosition}
                                onConsumed={onConsumed}
                            />
                        ) : (
                            <Onigiri
                                trianglePosition={trianglePosition}
                                mouthPosition={mouthPosition}
                                onConsumed={onConsumed}
                            />
                        )
                    )}
                </Suspense>

                {/* Debug Controls - Disabled for MVP unless requested */}
                {/* <OrbitControls /> */}
            </Canvas>
        </div>
    );
};
