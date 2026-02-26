import type { FC } from 'react';
import type { LinkageConfig } from '@/state';
import Scene3D from './Scene3D';
import LinkCylinder from './LinkCylinder';

export interface LinkageViewProps {
  config: LinkageConfig;
}

type Point = [x: number, y: number, z: number];

const SQRT3 = Math.sqrt(3);

// Square layout: diagonal grid - module 2 at top-right of 1, quadrants connect
// Layer 1: 4 diagonals. Layer 2: 4 cardinals. Layer 3+: perimeter 8*n-4 (excludes cardinals)
const squareRingStart = (layer: number): number => {
  if (layer <= 1) return 1;
  if (layer === 2) return 5;
  let sum = 0;
  for (let k = 3; k < layer; k++) {
    const n = Math.pow(2, k - 2);
    sum += 8 * n - 4;
  }
  return 9 + sum;
};

const squareLayout = (index: number): [number, number] => {
  if (index === 0) return [0, 0];
  let layer = 1;
  while (index >= squareRingStart(layer + 1)) layer++;
  const ringStart = squareRingStart(layer);
  const pos = index - ringStart;
  if (layer === 1) {
    if (pos === 0) return [1, 1];
    if (pos === 1) return [-1, 1];
    if (pos === 2) return [-1, -1];
    return [1, -1];
  }
  if (layer === 2) {
    if (pos === 0) return [2, 0];
    if (pos === 1) return [0, 2];
    if (pos === 2) return [-2, 0];
    return [0, -2];
  }
  const n = Math.pow(2, layer - 2);
  const perimeter: [number, number][] = [];
  for (let i = 0; i < 2 * n; i++) {
    if (i !== n) perimeter.push([n, n - i]);
  }
  for (let i = 0; i < 2 * n; i++) {
    if (i !== n) perimeter.push([n - i, -n]);
  }
  for (let i = 0; i < 2 * n; i++) {
    if (i !== n) perimeter.push([-n, -n + i]);
  }
  for (let i = 0; i < 2 * n; i++) {
    if (i !== n) perimeter.push([-n + i, n]);
  }
  return perimeter[pos];
};

// Hexagon layout: axial/cube spiral (count=6)
const cubeDirectionVectors: [number, number, number][] = [
  [1, 0, -1],
  [1, -1, 0],
  [0, -1, 1],
  [-1, 0, 1],
  [-1, 1, 0],
  [0, 1, -1],
];

const cubeRing = (radius: number): [number, number][] => {
  if (radius === 0) return [[0, 0]];
  const [dq, dr] = [cubeDirectionVectors[4][0], cubeDirectionVectors[4][1]];
  let [q, r] = [dq * radius, dr * radius];
  const results: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const [dq, dr] = [cubeDirectionVectors[i][0], cubeDirectionVectors[i][1]];
    for (let j = 0; j < radius; j++) {
      results.push([q, r]);
      q += dq;
      r += dr;
    }
  }
  return results;
};

const hexLayout = (index: number, spacing: number): [number, number] => {
  if (index === 0) return [0, 0];
  const radius = Math.floor((Math.sqrt(12 * index - 3) + 3) / 6);
  const ringStart = 1 + 3 * radius * (radius - 1);
  const pos = index - ringStart;
  const [q, r] = cubeRing(radius)[pos];
  const x = SQRT3 * (q + r / 2) * spacing;
  const z = 1.5 * r * spacing;
  return [x, z];
};

// Triangle layout: concentric triangular rings (count=3)
const triangleLayout = (index: number, spacing: number): [number, number] => {
  if (index === 0) return [0, 0];
  const layer = Math.floor((-1 + Math.sqrt(1 + (8 * index) / 3)) / 2) + 1;
  const ringStart = 1 + (3 * (layer - 1) * layer) / 2;
  const pos = index - ringStart;
  const n = layer;
  const s = spacing;
  if (pos < n) {
    const t = pos / n;
    const x = n - t * (1.5 * n);
    const z = t * n * (SQRT3 / 2);
    return [x * s, z * s];
  }
  if (pos < 2 * n) {
    const t = (pos - n) / n;
    const x = -n / 2;
    const z = (n * SQRT3) / 2 - t * n * SQRT3;
    return [x * s, z * s];
  }
  const t = (pos - 2 * n) / n;
  const x = -n / 2 + t * (1.5 * n);
  const z = (-n * SQRT3) / 2 + (t * (n * SQRT3)) / 2;
  return [x * s, z * s];
};

// Effective spacing: farthest at angle=0°, decreases as angle increases (cos)
const effectiveSpacing = (length: number, angleDeg: number): number => {
  const angleRad = (angleDeg * Math.PI) / 180;
  return length * Math.cos(angleRad);
};

// Locates a module in 3D space (y=0, x/z from grid layout)
const locateModule = (config: LinkageConfig, index: number): Point => {
  const spacing = effectiveSpacing(config.length, config.angle);
  const squareSpacing = spacing / 2;
  let x: number, z: number;
  if (config.count === 3) {
    [x, z] = triangleLayout(index, spacing / SQRT3);
  } else if (config.count === 4) {
    const [gx, gz] = squareLayout(index);
    x = gx * squareSpacing;
    z = gz * squareSpacing;
  } else {
    [x, z] = hexLayout(index, spacing / SQRT3);
  }
  return [x, 0, z];
};

// Linkage direction: azimuth theta, pivot phi. Returns unit vector.
const linkageDirection = (
  index: number,
  count: number,
  angle: number
): Point => {
  const theta = (2 * Math.PI * index) / count;
  const phi = angle;
  return [
    Math.cos(theta) * Math.cos(phi),
    Math.sin(phi),
    Math.sin(theta) * Math.cos(phi),
  ];
};

const Module: FC<{ config: LinkageConfig; index: number }> = ({
  config,
  index,
}) => {
  const [cx, cy, cz] = locateModule(config, index);
  const radius = config.diameter / 2;
  const halfLength = config.length / 2;

  return (
    <group position={[cx, cy, cz]}>
      {/* Linkages radiating from center (local coords; group is at module position) */}
      {Array.from({ length: config.count }, (_, i) => {
        const angleRad = (config.angle * Math.PI) / 180;
        const [dx, dy, dz] = linkageDirection(i, config.count, angleRad);
        const start: Point = [
          -dx * halfLength,
          -dy * halfLength,
          -dz * halfLength,
        ];
        const end: Point = [dx * halfLength, dy * halfLength, dz * halfLength];
        return <LinkCylinder key={i} start={start} end={end} radius={radius} />;
      })}
    </group>
  );
};

const LinkageView: FC<LinkageViewProps> = ({ config }) => {
  const modules = Array.from({ length: config.moduleCount }, (_, i) => (
    <Module key={i} config={config} index={i} />
  ));
  return <Scene3D>{modules}</Scene3D>;
};

export default LinkageView;
