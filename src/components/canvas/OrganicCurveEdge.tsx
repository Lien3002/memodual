"use client";

import { EdgeProps, getBezierPath } from "@xyflow/react";

/**
 * OrganicCurveEdge — A custom edge that renders as a smooth Bezier curve,
 * simulating the organic, hand-drawn look of traditional mind map branches.
 * The curvature increases with the stroke width (main branches are more curved).
 */
export function OrganicCurveEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: EdgeProps) {
  const strokeWidth = (style.strokeWidth as number) ?? 2;

  // Use more curvature for thicker (main) branches
  const curvature = strokeWidth >= 4 ? 0.4 : 0.25;

  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    curvature,
  });

  // We draw two paths: a wider, semi-transparent glow + the main line
  const color = (style.stroke as string) ?? "#6366f1";

  return (
    <>
      {/* Glow layer */}
      <path
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth + 6}
        strokeOpacity={0.1}
        strokeLinecap="round"
      />
      {/* Mid glow */}
      <path
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth + 3}
        strokeOpacity={0.15}
        strokeLinecap="round"
      />
      {/* Main line */}
      <path
        id={id}
        d={edgePath}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeOpacity={0.9}
        strokeLinecap="round"
        markerEnd={markerEnd}
        style={{ filter: `drop-shadow(0 0 4px ${color}55)` }}
      />
    </>
  );
}
