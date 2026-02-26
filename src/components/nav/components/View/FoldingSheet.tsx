import type { FC } from 'react';
import { useMemo } from 'react';
import * as THREE from 'three';

export interface FoldingSheetProps {
  center: [number, number, number];
  /** Inner fold point at fixed radius; triangles have constant dimensions */
  innerFoldPoint: [number, number, number];
  end1: [number, number, number];
  end2: [number, number, number];
}

/** Fold from inner fold point offset; end1/end2 stay at linkage ends */
const FoldingSheet: FC<FoldingSheetProps> = ({
  center,
  innerFoldPoint,
  end1,
  end2,
}) => {
  const geo1 = useMemo(() => {
    const positions = new Float32Array([
      ...center,
      ...end1,
      ...innerFoldPoint,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2]);
    geometry.computeVertexNormals();
    return geometry;
  }, [center, end1, innerFoldPoint]);

  const geo2 = useMemo(() => {
    const positions = new Float32Array([
      ...center,
      ...end2,
      ...innerFoldPoint,
    ]);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setIndex([0, 1, 2]);
    geometry.computeVertexNormals();
    return geometry;
  }, [center, end2, innerFoldPoint]);

  return (
    <>
      <mesh geometry={geo1}>
        <meshStandardMaterial
          color="#b8b896"
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo2}>
        <meshStandardMaterial
          color="#b8b896"
          side={THREE.DoubleSide}
        />
      </mesh>
    </>
  );
};

export default FoldingSheet;
