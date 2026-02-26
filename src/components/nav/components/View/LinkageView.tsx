import type { FC } from 'react';
import type { LinkageConfig } from '@/state';
import Scene3D from './Scene3D';
import LinkCylinder from './LinkCylinder';
import FoldingSheet from './FoldingSheet';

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
// Ring structure: layer 0 has 1, layer n has 3n. ringStart(L) = 1 + 3(L-1)L/2.
const triangleLayout = (index: number, spacing: number): [number, number] => {
  if (index === 0) return [0, 0];
  const layer = Math.floor((-1 + Math.sqrt(1 + (8 * (index - 1)) / 3)) / 2) + 1;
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

// Triangle orientation: alternating point-up/point-down for tessellation (vertices meet).
// Returns rotation in radians around Y (0 or π).
const triangleLayoutRotation = (index: number): number => {
  if (index === 0) return 0;
  const layer = Math.floor((-1 + Math.sqrt(1 + (8 * (index - 1)) / 3)) / 2) + 1;
  const ringStart = 1 + (3 * (layer - 1) * layer) / 2;
  const pos = index - ringStart;
  return (layer + pos) % 2 === 1 ? Math.PI : 0;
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

  const angleRad = (config.angle * Math.PI) / 180;
  const sheetInnerRadius = config.sheetInnerRadius ?? 12;

  // 3-sided modules need alternating orientation to tessellate (point-up/point-down)
  const rotationY = config.count === 3 ? triangleLayoutRotation(index) : 0;

  return (
    <group position={[cx, cy, cz]} rotation={[0, rotationY, 0]}>
      {/* Linkages radiating from center (local coords; group is at module position) */}
      {Array.from({ length: config.count }, (_, i) => {
        const [dx, dy, dz] = linkageDirection(i, config.count, angleRad);
        const start: Point = [
          -dx * halfLength,
          -dy * halfLength,
          -dz * halfLength,
        ];
        const end: Point = [dx * halfLength, dy * halfLength, dz * halfLength];
        return <LinkCylinder key={i} start={start} end={end} radius={radius} />;
      })}
      {/* Folding sheets (top side only): constant-size triangles pivoting with linkages */}
      {Array.from({ length: config.count }, (_, i) => {
        const [dx1, dy1, dz1] = linkageDirection(i, config.count, angleRad);
        const [dx2, dy2, dz2] = linkageDirection(
          (i + 1) % config.count,
          config.count,
          angleRad
        );
        // Bisector direction (between adjacent links)
        const bx = dx1 + dx2;
        const by = dy1 + dy2;
        const bz = dz1 + dz2;
        const bisectorLen = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
        const bisector: Point = [bx / bisectorLen, by / bisectorLen, bz / bisectorLen];
        // Plane normal (cross of link directions); fold offset pushes inner point out of plane
        let nx = dy1 * dz2 - dz1 * dy2;
        let ny = dz1 * dx2 - dx1 * dz2;
        let nz = dx1 * dy2 - dy1 * dx2;
        // For top-side sheets, fold toward +y
        if (ny < 0) {
          nx = -nx;
          ny = -ny;
          nz = -nz;
        }
        const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        const normal: Point = [nx / nLen, ny / nLen, nz / nLen];
        // Offset out of plane: 0 at angle 0 (coplanar), increases with angle for fold
        const foldK = Math.sin(angleRad);
        const dirX = bisector[0] + foldK * normal[0];
        const dirY = bisector[1] + foldK * normal[1];
        const dirZ = bisector[2] + foldK * normal[2];
        const dirLen = Math.sqrt(dirX * dirX + dirY * dirY + dirZ * dirZ) || 1;
        const innerFoldPoint: Point = [
          (dirX / dirLen) * sheetInnerRadius,
          (dirY / dirLen) * sheetInnerRadius,
          (dirZ / dirLen) * sheetInnerRadius,
        ];
        const end1: Point = [
          dx1 * halfLength,
          dy1 * halfLength,
          dz1 * halfLength,
        ];
        const end2: Point = [
          dx2 * halfLength,
          dy2 * halfLength,
          dz2 * halfLength,
        ];
        return (
          <FoldingSheet
            key={`sheet-${i}`}
            center={[0, 0, 0]}
            innerFoldPoint={innerFoldPoint}
            end1={end1}
            end2={end2}
          />
        );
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
