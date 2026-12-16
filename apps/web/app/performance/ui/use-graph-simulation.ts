import { type RefObject, useEffect, useMemo, useRef, useState } from "react";
import { createSimNodes, stepSimNodes, type SimNode } from "../domain/graph-physics";
import type { GraphScene } from "../domain/graph-types";

export type GraphCamera = { zoom: number; x: number; y: number };

type UseGraphSimulationArgs = {
  scene: GraphScene;
  sceneKey: string;
  zoom: number;
  pan: { x: number; y: number };
  isPanningRef: RefObject<boolean>;
  pinnedIdRef: RefObject<string | null>;
  wakeTick: number;
};

const LERP_FACTOR = 0.2;

function stepCamera(current: GraphCamera, target: GraphCamera, directPan: boolean): number {
  if (directPan) {
    current.x = target.x;
    current.y = target.y;
  } else {
    const dx = target.x - current.x;
    const dy = target.y - current.y;
    current.x = Math.abs(dx) < 0.001 ? target.x : current.x + dx * LERP_FACTOR;
    current.y = Math.abs(dy) < 0.001 ? target.y : current.y + dy * LERP_FACTOR;
  }
  const dz = target.zoom - current.zoom;
  current.zoom = Math.abs(dz) < 0.001 ? target.zoom : current.zoom + dz * LERP_FACTOR;
  return Math.abs(target.x - current.x) + Math.abs(target.y - current.y) + Math.abs(target.zoom - current.zoom) * 100;
}

export function useGraphSimulation({
  scene, sceneKey, zoom, pan, isPanningRef, pinnedIdRef, wakeTick,
}: UseGraphSimulationArgs) {
  const fallbackNodes = useMemo(() => createSimNodes(scene.nodes, scene.edges), [scene]);
  const bloomNodes = useMemo(() => createSimNodes(scene.nodes, scene.edges, { bloom: true }), [scene]);

  const simRef = useRef<SimNode[]>(bloomNodes);
  const cameraRef = useRef<GraphCamera>({ zoom, x: pan.x, y: pan.y });
  const targetCameraRef = useRef<GraphCamera>({ zoom, x: pan.x, y: pan.y });

  const [state, setState] = useState<{ key: string; nodes: SimNode[]; camera: GraphCamera }>({
    key: sceneKey,
    nodes: fallbackNodes,
    camera: { zoom, x: pan.x, y: pan.y },
  });

  useEffect(() => {
    targetCameraRef.current = { zoom, x: pan.x, y: pan.y };
  }, [zoom, pan.x, pan.y]);

  useEffect(() => {
    simRef.current = bloomNodes.map((n) => ({ ...n }));
  }, [sceneKey, bloomNodes]);

  useEffect(() => {
    let rafId = 0;
    let frame = 0;
    const tick = () => {
      const kinetic = stepSimNodes(simRef.current, scene.edges, pinnedIdRef.current);
      const camDelta = stepCamera(cameraRef.current, targetCameraRef.current, isPanningRef.current);
      frame += 1;
      setState({
        key: sceneKey,
        nodes: simRef.current.map((n) => ({ ...n })),
        camera: { ...cameraRef.current },
      });
      if (pinnedIdRef.current || isPanningRef.current || kinetic > 0.08 || camDelta > 0.002 || frame < 24) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [sceneKey, scene.edges, zoom, pan.x, pan.y, wakeTick, isPanningRef, pinnedIdRef]);

  return {
    nodes: state.key === sceneKey ? state.nodes : fallbackNodes,
    camera: state.camera,
    simRef,
  };
}
