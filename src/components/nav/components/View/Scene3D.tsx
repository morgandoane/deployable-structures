import type { FC, ReactNode } from 'react';
import { useRef, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { OrbitControls, GizmoHelper, GizmoViewcube } from '@react-three/drei';

export interface Scene3DProps {
  children?: ReactNode;
}

/** Olive theme backgrounds - matches index.css */
const BG_LIGHT = '#f7f7f0'; // olive-50
const BG_DARK = '#1a1a15'; // olive-950

/** Warm olive-tinted lights - more vibrant */
const LIGHT_COLOR = '#e8e4d9'; // olive-100
const LIGHT_WARM = '#f5f0e0'; // warmer fill
const RIM_COLOR = '#d4cfb8'; // subtle rim

function SceneBackground() {
  const { scene } = useThree();

  const updateBackground = () => {
    const isDark = document.documentElement.classList.contains('dark');
    scene.background = new THREE.Color(isDark ? BG_DARK : BG_LIGHT);
  };

  useEffect(() => {
    updateBackground();
  }, [scene]);

  useEffect(() => {
    const observer = new MutationObserver(updateBackground);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, [scene]);

  return null;
}

const Scene3D: FC<Scene3DProps> = ({ children }) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <div className="h-full w-full">
      <Canvas
        orthographic
        camera={{
          position: [60, 60, 60],
          zoom: 50,
          near: 0.01,
          far: 100000,
        }}
      >
        <SceneBackground />
        <ambientLight intensity={0.85} color={LIGHT_COLOR} />
        <directionalLight position={[10, 10, 5]} intensity={1.4} color={LIGHT_WARM} />
        <directionalLight position={[-8, 6, -4]} intensity={0.6} color={LIGHT_COLOR} />
        <directionalLight position={[0, 12, 0]} intensity={0.5} color={LIGHT_WARM} />
        <directionalLight position={[-5, -5, 8]} intensity={0.4} color={RIM_COLOR} />
        <OrbitControls ref={controlsRef} makeDefault />
        <GizmoHelper
          alignment="top-right"
          margin={[80, 80]}
          onTarget={() => controlsRef.current?.target ?? new Vector3(0, 0, 0)}
          onUpdate={() => controlsRef.current?.update()}
        >
          <GizmoViewcube />
        </GizmoHelper>
        {children}
      </Canvas>
    </div>
  );
};

export default Scene3D;
