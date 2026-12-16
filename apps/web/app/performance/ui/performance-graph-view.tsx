import {
  AimOutlined,
  ArrowLeftOutlined,
  FullscreenExitOutlined,
  FullscreenOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
} from "@ant-design/icons";
import { Button } from "antd";
import { motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GraphNode, GraphViewId, PerformanceGraphSnapshot } from "../domain/graph-types";
import { buildGraphScene, parentViewOf } from "../domain/performance-graph";
import { viewKey } from "../domain/performance-graph-builders";
import { PerformanceGraphCanvas } from "./performance-graph-canvas";
import { PerformanceGraphInspector } from "./performance-graph-inspector";

type PerformanceGraphViewProps = {
  snapshot: PerformanceGraphSnapshot;
  loadingDomains: boolean;
};

const clampZoom = (value: number) => Math.min(2.2, Math.max(0.55, Math.round(value * 100) / 100));

export function PerformanceGraphView({ snapshot, loadingDomains }: PerformanceGraphViewProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const enteredNativeFsRef = useRef(false);
  const [view, setView] = useState<GraphViewId>({ kind: "root" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  const scene = useMemo(() => buildGraphScene(view, snapshot), [view, snapshot]);
  const parentView = parentViewOf(view);

  function navigateTo(next: GraphViewId) {
    setView(next);
    setSelectedId(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
  }

  function handleActivateNode(node: GraphNode) {
    if (node.drillTo && node.tier > 0) {
      navigateTo(node.drillTo);
      return;
    }
    setSelectedId(node.id);
  }

  const exitFullscreen = useCallback(() => {
    setIsFullscreen(false);
    if (document.fullscreenElement) {
      void document.exitFullscreen?.()?.catch?.(() => undefined);
    }
  }, []);

  function toggleFullscreen() {
    if (isFullscreen) {
      exitFullscreen();
      return;
    }
    setIsFullscreen(true);
    void sectionRef.current?.requestFullscreen?.()?.catch?.(() => undefined);
  }

  useEffect(() => {
    const onFsChange = () => {
      if (document.fullscreenElement === sectionRef.current) {
        enteredNativeFsRef.current = true;
      } else if (enteredNativeFsRef.current) {
        enteredNativeFsRef.current = false;
        setIsFullscreen(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [isFullscreen]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isFullscreen) {
        exitFullscreen();
      } else if (selectedId) {
        setSelectedId(null);
      } else if (parentView) {
        navigateTo(parentView);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen, selectedId, parentView, exitFullscreen]);

  const activeNode = scene.nodes.find((n) => n.id === selectedId) ?? scene.nodes[0];
  const containerClass = isFullscreen
    ? "fixed inset-0 z-50 flex h-screen w-screen flex-col overflow-hidden bg-[#1e1e1e] transition-colors duration-200"
    : "relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#1e1e1e] shadow-sm transition-colors duration-200";

  return (
    <section
      ref={sectionRef}
      aria-label="Performance graph explorer"
      data-fullscreen={isFullscreen ? "true" : "false"}
      className={containerClass}
    >
      <motion.div
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-wrap items-center justify-between gap-2 sm:inset-x-4 sm:top-4"
      >
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#252525]/90 px-2.5 py-1.5 backdrop-blur-md">
          {parentView ? (
            <Button
              type="text" size="small" icon={<ArrowLeftOutlined />} aria-label="Back to parent level"
              className="!text-[#a6a6a6] hover:!bg-white/[0.08] hover:!text-[#c4b5fd]"
              onClick={() => navigateTo(parentView)}
            />
          ) : null}
          <nav aria-label="Graph breadcrumbs" className="flex flex-wrap items-center gap-1 text-xs sm:text-sm">
            {scene.breadcrumbs.map((crumb, index) => {
              const isLast = index === scene.breadcrumbs.length - 1;
              return (
                <motion.span
                  key={viewKey(crumb.view)}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-1"
                >
                  {index > 0 ? <span className="text-white/25">/</span> : null}
                  {isLast ? (
                    <span className="px-1 font-medium text-[#e5e5e5]">{crumb.label}</span>
                  ) : (
                    <button
                      type="button"
                      className="rounded px-1.5 py-0.5 text-[#a6a6a6] transition-colors hover:bg-white/[0.08] hover:text-[#c4b5fd]"
                      onClick={() => navigateTo(crumb.view)}
                    >
                      {crumb.label}
                    </button>
                  )}
                </motion.span>
              );
            })}
          </nav>
        </div>

        <div className="pointer-events-auto flex items-center gap-1 rounded-xl border border-white/[0.08] bg-[#252525]/90 px-2 py-1 backdrop-blur-md">
          {loadingDomains ? (
            <span className="px-2 text-[11px] font-medium text-[#a882ff]">Syncing domains…</span>
          ) : null}
          <Button type="text" size="small" icon={<ZoomOutOutlined />} aria-label="Zoom out" className="!text-[#a6a6a6] hover:!bg-white/[0.08] hover:!text-[#c4b5fd]" onClick={() => setZoom((z) => clampZoom(z - 0.18))} />
          <Button type="text" size="small" icon={<AimOutlined />} aria-label="Reset graph camera" className="!text-[#a6a6a6] hover:!bg-white/[0.08] hover:!text-[#c4b5fd]" onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }} />
          <Button type="text" size="small" icon={<ZoomInOutlined />} aria-label="Zoom in" className="!text-[#a6a6a6] hover:!bg-white/[0.08] hover:!text-[#c4b5fd]" onClick={() => setZoom((z) => clampZoom(z + 0.18))} />
          <Button
            type="text" size="small"
            icon={isFullscreen ? <FullscreenExitOutlined /> : <FullscreenOutlined />}
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
            className="!text-[#a6a6a6] hover:!bg-white/[0.08] hover:!text-[#c4b5fd]"
            onClick={toggleFullscreen}
          />
        </div>
      </motion.div>

      <PerformanceGraphCanvas
        scene={scene} selectedId={selectedId} zoom={zoom} pan={pan} fullscreen={isFullscreen}
        onPanChange={setPan} onZoomDelta={(delta) => setZoom((z) => clampZoom(z + delta))}
        onSelectNode={(node) => setSelectedId(node.id)} onActivateNode={handleActivateNode}
      />

      <PerformanceGraphInspector node={activeNode} emptyHint={scene.emptyHint} onDrill={navigateTo} />
    </section>
  );
}
