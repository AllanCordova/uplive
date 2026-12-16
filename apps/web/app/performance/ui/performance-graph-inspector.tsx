import { motion } from "motion/react";
import { Link } from "react-router";
import type { GraphNode, GraphScene, GraphViewId } from "../domain/graph-types";

type PerformanceGraphInspectorProps = {
  node: GraphNode | undefined;
  emptyHint?: GraphScene["emptyHint"];
  onDrill: (view: GraphViewId) => void;
};

export function PerformanceGraphInspector({
  node,
  emptyHint,
  onDrill,
}: PerformanceGraphInspectorProps) {
  if (!node && !emptyHint) return null;
  const contentKey = emptyHint && node?.tier === 0 ? `empty:${emptyHint.routeTo}` : `node:${node?.id ?? "none"}`;

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center sm:inset-x-4 sm:bottom-4">
      <div className="pointer-events-auto w-full max-w-3xl rounded-xl border border-white/[0.08] bg-[#252525]/90 px-4 py-3 text-[#e5e5e5] shadow-lg backdrop-blur-md">
        <motion.div
          key={contentKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex w-full flex-wrap items-center justify-between gap-3"
        >
          {emptyHint && node?.tier === 0 ? (
            <>
              <p className="m-0 text-xs text-[#a6a6a6] sm:text-sm">{emptyHint.text}</p>
              <Link
                to={emptyHint.routeTo}
                className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#e5e5e5] no-underline transition-colors hover:border-[#a882ff]/40 hover:bg-[#a882ff]/15 hover:text-[#c4b5fd]"
              >
                {emptyHint.routeLabel} →
              </Link>
            </>
          ) : node ? (
            <>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: node.color }} />
                  <span className="truncate text-sm font-medium text-[#e5e5e5]">{node.label}</span>
                  {node.sublabel ? (
                    <span className="text-xs tabular-nums text-[#9a9a9a]">{node.sublabel}</span>
                  ) : null}
                </div>
                {node.description ? (
                  <p className="mb-0 mt-1 text-xs text-[#8a8a8a]">{node.description}</p>
                ) : null}
                {node.metrics && node.metrics.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {node.metrics.map((metric) => (
                      <span
                        key={metric.label}
                        className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[11px] tabular-nums text-[#d4d4d4]"
                      >
                        <span className="text-[#9a9a9a]">{metric.label}: </span>
                        {metric.value}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {node.drillTo && node.tier > 0 ? (
                  <button
                    type="button"
                    onClick={() => onDrill(node.drillTo!)}
                    className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#e5e5e5] transition-colors hover:border-[#a882ff]/40 hover:bg-[#a882ff]/15 hover:text-[#c4b5fd]"
                  >
                    Explore →
                  </button>
                ) : null}
                {node.routeTo ? (
                  <Link
                    to={node.routeTo}
                    className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[#e5e5e5] no-underline transition-colors hover:border-[#a882ff]/40 hover:bg-[#a882ff]/15 hover:text-[#c4b5fd]"
                  >
                    {node.routeLabel ?? "Open"} →
                  </Link>
                ) : null}
              </div>
            </>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
