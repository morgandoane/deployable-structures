import type { FC } from 'react';
import { useMemo } from 'react';
import * as THREE from 'three';

export interface LinkCylinderProps {
  start: [number, number, number];
  end: [number, number, number];
  radius: number;
}

const LinkCylinder: FC<LinkCylinderProps> = ({ start, end, radius }) => {
  const { position, quaternion, height } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const midpoint = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const direction = new THREE.Vector3().subVectors(b, a);
    const height = direction.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );
    return {
      position: [midpoint.x, midpoint.y, midpoint.z] as [
        number,
        number,
        number,
      ],
      quaternion: quat,
      height,
    };
  }, [start, end]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[radius, radius, height, 16]} />
      <meshStandardMaterial color="#FFFFFF" />
    </mesh>
  );
};

export default LinkCylinder;
