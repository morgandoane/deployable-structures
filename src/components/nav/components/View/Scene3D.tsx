import type { FC, ReactNode } from 'react';
import { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { Vector3 } from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { OrbitControls, GizmoHelper, GizmoViewcube } from '@react-three/drei';

export interface Scene3DProps {
  children?: ReactNode;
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
        <ambientLight intensity={0.6} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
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
