import { type KeyboardEvent, type PointerEvent, useMemo, useRef, useState } from "react";
import type { GraphNode, GraphScene } from "../domain/graph-types";
import { OBSIDIAN_PALETTE, truncateLabel, viewKey } from "../domain/performance-graph-builders";
import { useGraphSimulation } from "./use-graph-simulation";

type PerformanceGraphCanvasProps = {
  scene: GraphScene;
  selectedId: string | null;
  zoom: number;
  pan: { x: number; y: number };
  fullscreen?: boolean;
  onPanChange: (next: { x: number; y: number }) => void;
  onZoomDelta: (delta: number) => void;
  onSelectNode: (node: GraphNode) => void;
  onActivateNode: (node: GraphNode) => void;
};

const VIEW_W = 920;
const VIEW_H = 600;

export function PerformanceGraphCanvas({
  scene, selectedId, zoom, pan, fullscreen = false, onPanChange, onZoomDelta, onSelectNode, onActivateNode,
}: PerformanceGraphCanvasProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const sceneKey = `${viewKey(scene.view)}|${scene.nodes.map((n) => n.id).join(",")}`;
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [wakeTick, setWakeTick] = useState(0);
  const pinnedIdRef = useRef<string | null>(null);
  const isPanningRef = useRef(false);
  const dragRef = useRef<{ clientX: number; clientY: number; nodeX: number; nodeY: number } | null>(null);
  const panRef = useRef<{ clientX: number; clientY: number; panX: number; panY: number } | null>(null);
  const didDragRef = useRef(false);

  const { nodes: renderedNodes, camera, simRef } = useGraphSimulation({
    scene, sceneKey, zoom, pan, isPanningRef, pinnedIdRef, wakeTick,
  });

  const posById = useMemo(() => new Map(renderedNodes.map((n) => [n.id, n])), [renderedNodes]);
  const neighbors = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    for (const e of scene.edges) {
      if (e.source === hoveredId) set.add(e.target);
      if (e.target === hoveredId) set.add(e.source);
    }
    return set;
  }, [hoveredId, scene.edges]);

  const clientScale = () => {
    const rect = svgRef.current?.getBoundingClientRect();
    return VIEW_W / (rect && rect.width > 0 ? rect.width : VIEW_W) / camera.zoom;
  };

  function handleNodePointerDown(event: PointerEvent<SVGGElement>, nodeId: string) {
    event.stopPropagation();
    const sim = posById.get(nodeId);
    if (!sim) return;
    didDragRef.current = false;
    pinnedIdRef.current = nodeId;
    dragRef.current = { clientX: event.clientX, clientY: event.clientY, nodeX: sim.x, nodeY: sim.y };
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setWakeTick((t) => t + 1);
  }

  function handleNodePointerMove(event: PointerEvent<SVGGElement>, nodeId: string) {
    if (pinnedIdRef.current !== nodeId || !dragRef.current) return;
    const dxPx = event.clientX - dragRef.current.clientX;
    const dyPx = event.clientY - dragRef.current.clientY;
    if (Math.hypot(dxPx, dyPx) >= 6) didDragRef.current = true;
    if (!didDragRef.current) return;
    const scale = clientScale();
    const target = simRef.current.find((n) => n.id === nodeId);
    if (target) {
      target.x = dragRef.current.nodeX + dxPx * scale;
      target.y = dragRef.current.nodeY + dyPx * scale;
    }
  }

  function handleNodePointerUp(event: PointerEvent<SVGGElement>) {
    if (!pinnedIdRef.current) return;
    pinnedIdRef.current = null;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    setWakeTick((t) => t + 1);
  }

  function handleBgPointerMove(event: PointerEvent<SVGSVGElement>) {
    if (!panRef.current || pinnedIdRef.current) return;
    const scale = clientScale();
    onPanChange({ x: panRef.current.panX + (event.clientX - panRef.current.clientX) * scale, y: panRef.current.panY + (event.clientY - panRef.current.clientY) * scale });
  }

  function endPan() {
    panRef.current = null;
    isPanningRef.current = false;
  }

  const triggerNode = (node: GraphNode) => { onSelectNode(node); onActivateNode(node); };
  const handleNodeKeyDown = (event: KeyboardEvent<SVGGElement>, node: GraphNode) => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); triggerNode(node); }
  };

  const sizeClass = fullscreen
    ? "h-full w-full flex-1 touch-none select-none cursor-grab active:cursor-grabbing"
    : "h-[520px] w-full touch-none select-none cursor-grab active:cursor-grabbing sm:h-[600px] lg:h-[660px]";

  return (
    <svg
      ref={svgRef} role="img" aria-label={`${scene.title} graph`}
      viewBox={`${-VIEW_W / 2} ${-VIEW_H / 2} ${VIEW_W} ${VIEW_H}`}
      className={sizeClass}
      onPointerDown={(e) => { isPanningRef.current = true; panRef.current = { clientX: e.clientX, clientY: e.clientY, panX: pan.x, panY: pan.y }; }}
      onPointerMove={handleBgPointerMove}
      onPointerUp={endPan}
      onPointerCancel={endPan}
      onWheel={(e) => { e.preventDefault(); onZoomDelta(e.deltaY < 0 ? 0.12 : -0.12); }}
    >
      <g transform={`translate(${camera.x}, ${camera.y}) scale(${camera.zoom})`}>
        {scene.edges.map((edge) => {
          const src = posById.get(edge.source);
          const tgt = posById.get(edge.target);
          if (!src || !tgt) return null;
          const active = Boolean(hoveredId && (edge.source === hoveredId || edge.target === hoveredId));
          return (
            <line
              key={`${sceneKey}:${edge.id}`} x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
              className="obsidian-edge obsidian-edge-enter"
              style={{ animationDelay: `${edge.kind === "satellite" ? 110 : 35}ms` }}
              stroke={active ? OBSIDIAN_PALETTE.hover : "#3f3f3f"}
              strokeOpacity={active ? 0.9 : hoveredId ? 0.14 : edge.kind === "cross" ? 0.35 : 0.85}
              strokeWidth={active ? 1.25 : edge.kind === "primary" ? 0.9 : 0.75}
              strokeDasharray={edge.kind === "cross" ? "3 3" : undefined}
            />
          );
        })}
        {scene.nodes.map((node, index) => {
          const pos = posById.get(node.id);
          if (!pos) return null;
          const highlighted = hoveredId === node.id || selectedId === node.id;
          const dimmed = Boolean(neighbors && !neighbors.has(node.id));
          const labelY = pos.y + node.radius + 11.5;
          return (
            <g
              key={`${sceneKey}:${node.id}`} role="button" tabIndex={0} data-node-id={node.id}
              aria-label={node.sublabel ? `${node.label}: ${node.sublabel}` : node.label}
              className="obsidian-node cursor-pointer outline-none"
              style={{ opacity: dimmed ? 0.18 : 1 }}
              onMouseEnter={() => setHoveredId(node.id)}
              onMouseLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
              onFocus={() => setHoveredId(node.id)}
              onBlur={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
              onPointerDown={(e) => handleNodePointerDown(e, node.id)}
              onPointerMove={(e) => handleNodePointerMove(e, node.id)}
              onPointerUp={handleNodePointerUp}
              onClick={(e) => { e.stopPropagation(); if (didDragRef.current) { didDragRef.current = false; return; } triggerNode(node); }}
              onKeyDown={(e) => handleNodeKeyDown(e, node)}
            >
              <g className="obsidian-node-enter" style={{ animationDelay: `${node.tier * 45 + Math.min(index, 12) * 14}ms` }}>
                <circle
                  cx={pos.x} cy={pos.y} r={node.radius}
                  className="obsidian-node-dot"
                  fill={highlighted ? OBSIDIAN_PALETTE.hover : node.color}
                  style={{ transform: highlighted ? "scale(1.28)" : "scale(1)" }}
                />
                <text
                  x={pos.x} y={labelY} textAnchor="middle"
                  className="obsidian-node-label"
                  fill={highlighted ? OBSIDIAN_PALETTE.hoverText : node.tier === 2 ? "#8c8c8c" : "#c8c8c8"}
                  fontSize={node.tier === 2 ? 8 : 9} fontWeight={highlighted ? 500 : 400}
                  stroke="#1e1e1e" strokeWidth={2} paintOrder="stroke"
                >
                  {truncateLabel(node.label, node.tier === 2 ? 16 : 22)}
                </text>
                {node.sublabel ? (
                  <text
                    x={pos.x} y={labelY + 10} textAnchor="middle"
                    className="obsidian-node-label tabular-nums"
                    fill={highlighted ? OBSIDIAN_PALETTE.hover : "#787878"}
                    fontSize={7.5} fontWeight={400}
                    stroke="#1e1e1e" strokeWidth={1.8} paintOrder="stroke"
                  >
                    {node.sublabel}
                  </text>
                ) : null}
              </g>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
