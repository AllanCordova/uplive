import type { GraphEdge, GraphNode } from "./graph-types";

export type SimNode = {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  tier: 0 | 1 | 2;
  radius: number;
};

export function createSimNodes(
  nodes: GraphNode[],
  edges: GraphEdge[],
  options?: { bloom?: boolean },
): SimNode[] {
  const bloom = options?.bloom ?? false;
  const ring1 = nodes.filter((node) => node.tier === 1);
  const ring1Radius = ring1.length <= 6 ? 165 : ring1.length <= 12 ? 190 : 220;
  const ring1Angles = new Map<string, number>();
  const simById = new Map<string, SimNode>();

  ring1.forEach((node, index) => {
    const angle = -Math.PI / 2 + (index / Math.max(ring1.length, 1)) * Math.PI * 2;
    ring1Angles.set(node.id, angle);
  });

  const satellitesByParent = new Map<string, GraphNode[]>();
  for (const node of nodes) {
    if (node.tier !== 2) continue;
    const edge = edges.find((item) => item.target === node.id && ring1Angles.has(item.source));
    const parentId = edge?.source ?? "";
    const group = satellitesByParent.get(parentId) ?? [];
    group.push(node);
    satellitesByParent.set(parentId, group);
  }

  for (const node of nodes) {
    let x = 0;
    let y = 0;
    if (node.tier === 1) {
      const angle = ring1Angles.get(node.id) ?? 0;
      x = Math.cos(angle) * ring1Radius;
      y = Math.sin(angle) * ring1Radius;
    } else if (node.tier === 2) {
      const edge = edges.find((item) => item.target === node.id && ring1Angles.has(item.source));
      const parentId = edge?.source ?? "";
      const baseAngle = ring1Angles.get(parentId) ?? 0;
      const group = satellitesByParent.get(parentId) ?? [node];
      const idx = group.indexOf(node);
      const fanSpread = Math.min(1.18, Math.max(0.42, (group.length - 1) * 0.34));
      const offset = group.length === 1 ? 0 : (idx / (group.length - 1) - 0.5) * fanSpread;
      const angle = baseAngle + offset;
      const dist = ring1Radius + 108;
      x = Math.cos(angle) * dist;
      y = Math.sin(angle) * dist;
    }
    const startX = !bloom ? x : node.tier === 1 ? x * 0.28 : node.tier === 2 ? x * 0.36 : 0;
    const startY = !bloom ? y : node.tier === 1 ? y * 0.28 : node.tier === 2 ? y * 0.36 : 0;
    const startVx = !bloom ? 0 : node.tier === 1 ? x * 0.032 - y * 0.01 : node.tier === 2 ? x * 0.025 : 0;
    const startVy = !bloom ? 0 : node.tier === 1 ? y * 0.032 + x * 0.01 : node.tier === 2 ? y * 0.025 : 0;
    simById.set(node.id, {
      id: node.id,
      x: startX,
      y: startY,
      vx: startVx,
      vy: startVy,
      homeX: x,
      homeY: y,
      tier: node.tier,
      radius: node.radius,
    });
  }

  return nodes.map((node) => simById.get(node.id)!);
}

export function stepSimNodes(simNodes: SimNode[], edges: GraphEdge[], pinnedId: string | null): number {
  const byId = new Map(simNodes.map((node) => [node.id, node]));

  for (let i = 0; i < simNodes.length; i += 1) {
    for (let j = i + 1; j < simNodes.length; j += 1) {
      const a = simNodes[i];
      const b = simNodes[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dist = Math.hypot(dx, dy) || 0.01;
      const pad = a.tier === 2 || b.tier === 2 ? 44 : 72;
      const minDist = a.radius + b.radius + pad;
      if (dist >= minDist) continue;
      const force = ((minDist - dist) / minDist) * 1.15;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;
      if (a.id !== pinnedId) {
        a.vx -= fx;
        a.vy -= fy;
      }
      if (b.id !== pinnedId) {
        b.vx += fx;
        b.vy += fy;
      }
    }
  }

  for (const edge of edges) {
    const source = byId.get(edge.source);
    const target = byId.get(edge.target);
    if (!source || !target) continue;
    const dx = target.x - source.x;
    const dy = target.y - source.y;
    const dist = Math.hypot(dx, dy) || 0.01;
    const rest = edge.kind === "satellite" ? 98 : edge.kind === "cross" ? 260 : 165;
    const stiffness = edge.kind === "cross" ? 0.004 : edge.kind === "satellite" ? 0.032 : 0.036;
    const pull = (dist - rest) * stiffness;
    const fx = (dx / dist) * pull;
    const fy = (dy / dist) * pull;
    if (source.id !== pinnedId) {
      source.vx += fx;
      source.vy += fy;
    }
    if (target.id !== pinnedId) {
      target.vx -= fx;
      target.vy -= fy;
    }
  }

  let kinetic = 0;
  for (const node of simNodes) {
    if (node.id === pinnedId) {
      node.vx = 0;
      node.vy = 0;
      continue;
    }
    const tether = node.tier === 0 ? 0.045 : 0.028;
    node.vx = (node.vx + (node.homeX - node.x) * tether) * 0.8;
    node.vy = (node.vy + (node.homeY - node.y) * tether) * 0.8;
    const speed = Math.hypot(node.vx, node.vy);
    if (speed > 12) {
      node.vx = (node.vx / speed) * 12;
      node.vy = (node.vy / speed) * 12;
    }
    node.x += node.vx;
    node.y += node.vy;
    kinetic += Math.abs(node.vx) + Math.abs(node.vy);
  }

  return kinetic;
}
