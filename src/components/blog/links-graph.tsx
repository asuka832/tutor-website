import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { BlogLocale } from "@/lib/blog-i18n";
import type { BlogLink } from "@/lib/blog-links";

export interface GraphLinkItem extends BlogLink {
  isDemo?: boolean;
  peers?: string[];
}

interface SimNode {
  id: string;
  label: string;
  url: string | null;
  description: string;
  avatarUrl: string | null;
  isCenter: boolean;
  isDemo: boolean;
  r: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface SimEdge {
  source: number;
  target: number;
  secondary?: boolean;
}

export const DEMO_GRAPH_LINKS: GraphLinkItem[] = [
  {
    id: "demo-1",
    name: "BioInfo Notes",
    url: "https://example.com/bioinfo",
    description: "基因组学与测序数据分析笔记（示例）",
    avatarUrl: null,
    sortOrder: 1,
    createdAt: "",
    isDemo: true,
    peers: ["demo-2", "demo-4"],
  },
  {
    id: "demo-2",
    name: "Stat Lab",
    url: "https://example.com/stat",
    description: "贝叶斯统计与 R/Python 可视化（示例）",
    avatarUrl: null,
    sortOrder: 2,
    createdAt: "",
    isDemo: true,
    peers: ["demo-1", "demo-3"],
  },
  {
    id: "demo-3",
    name: "Digital Garden",
    url: "https://example.com/garden",
    description: "极简主义与个人知识库实验（示例）",
    avatarUrl: null,
    sortOrder: 3,
    createdAt: "",
    isDemo: true,
    peers: ["demo-2", "demo-5"],
  },
  {
    id: "demo-4",
    name: "Code & Coffee",
    url: "https://example.com/code",
    description: "TypeScript、Edge 计算与小工具（示例）",
    avatarUrl: null,
    sortOrder: 4,
    createdAt: "",
    isDemo: true,
    peers: ["demo-1", "demo-6"],
  },
  {
    id: "demo-5",
    name: "Wuhan Walk",
    url: "https://example.com/walk",
    description: "胶片摄影、城市散步与日常随笔（示例）",
    avatarUrl: null,
    sortOrder: 5,
    createdAt: "",
    isDemo: true,
    peers: ["demo-3"],
  },
  {
    id: "demo-6",
    name: "Paper Club",
    url: "https://example.com/papers",
    description: "每周一篇计算生物学论文精读（示例）",
    avatarUrl: null,
    sortOrder: 6,
    createdAt: "",
    isDemo: true,
    peers: ["demo-4"],
  },
];

const VIEW_W = 680;
const VIEW_H = 440;

function buildSimulationData(items: GraphLinkItem[]): {
  nodes: SimNode[];
  edges: SimEdge[];
} {
  const cx = VIEW_W / 2;
  const cy = VIEW_H / 2;

  const centerNode: SimNode = {
    id: "__center__",
    label: "Major",
    url: null,
    description: "Bioinformatics undergrad @HUST",
    avatarUrl: null,
    isCenter: true,
    isDemo: false,
    r: 38,
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
  };

  const count = items.length;
  const orbitR = Math.min(VIEW_W, VIEW_H) * 0.41;
  const idToIndex = new Map<string, number>();

  const peerNodes: SimNode[] = items.map((item, idx) => {
    const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    const jitter = (idx % 2 === 0 ? 1 : -1) * 18;
    idToIndex.set(item.id, idx + 1);
    return {
      id: item.id,
      label: item.name,
      url: item.url,
      description: item.description,
      avatarUrl: item.avatarUrl,
      isCenter: false,
      isDemo: Boolean(item.isDemo),
      r: 29,
      x: cx + Math.cos(angle) * (orbitR + jitter),
      y: cy + Math.sin(angle) * (orbitR + jitter),
      vx: 0,
      vy: 0,
    };
  });

  const nodes = [centerNode, ...peerNodes];
  const edges: SimEdge[] = [];
  const edgeKeys = new Set<string>();

  for (let i = 1; i < nodes.length; i += 1) {
    edges.push({ source: 0, target: i });
    edgeKeys.add(`0-${i}`);
  }

  // Secondary edges between peer nodes (explicit peers or subtle ring neighbors when >= 4)
  items.forEach((item, idx) => {
    const srcIdx = idx + 1;
    const peerIds = item.peers ?? [];
    for (const pid of peerIds) {
      const targetIdx = idToIndex.get(pid);
      if (!targetIdx || targetIdx === srcIdx) continue;
      const a = Math.min(srcIdx, targetIdx);
      const b = Math.max(srcIdx, targetIdx);
      const key = `${a}-${b}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        edges.push({ source: a, target: b, secondary: true });
      }
    }

    if (peerIds.length === 0 && items.length >= 4 && idx % 2 === 0) {
      const nextIdx = ((idx + 1) % items.length) + 1;
      const a = Math.min(srcIdx, nextIdx);
      const b = Math.max(srcIdx, nextIdx);
      const key = `${a}-${b}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        edges.push({ source: a, target: b, secondary: true });
      }
    }
  });

  return { nodes, edges };
}

export function LinksGraph({
  links,
  locale,
}: {
  links: GraphLinkItem[];
  locale: BlogLocale;
}) {
  const isDemoMode = links.length === 0;
  const activeItems = isDemoMode ? DEMO_GRAPH_LINKS : links;

  const { initialNodes, edges } = useMemo(() => {
    const built = buildSimulationData(activeItems);
    return { initialNodes: built.nodes, edges: built.edges };
  }, [activeItems]);

  const nodesRef = useRef<SimNode[]>(initialNodes);
  const [, setTick] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewTransform, setViewTransform] = useState({ scale: 1.08, tx: -VIEW_W * 0.04, ty: -VIEW_H * 0.04 });
  const transformRef = useRef(viewTransform);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    index: number;
    moved: boolean;
    startX: number;
    startY: number;
  } | null>(null);
  const panRef = useRef<{
    startClientX: number;
    startClientY: number;
    startTx: number;
    startTy: number;
  } | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchRef = useRef<{
    dist: number;
    scale: number;
    tx: number;
    ty: number;
    midX: number;
    midY: number;
  } | null>(null);
  const energyRef = useRef(1);

  const applyTransform = (next: { scale: number; tx: number; ty: number }) => {
    const clampedScale = Math.max(0.45, Math.min(2.6, next.scale));
    const val = { scale: clampedScale, tx: next.tx, ty: next.ty };
    transformRef.current = val;
    setViewTransform(val);
  };

  useEffect(() => {
    nodesRef.current = initialNodes.map((n) => ({ ...n }));
    energyRef.current = 1;
    setHoveredId(null);
    setSelectedId(null);
    setTick((t) => t + 1);
  }, [initialNodes]);

  useEffect(() => {
    let rafId = 0;

    const step = () => {
      const nodes = nodesRef.current;
      const drag = dragRef.current;

      if (energyRef.current > 0.008 || drag !== null) {
        const n = nodes.length;

        // 1. Repulsion between all node pairs
        for (let i = 0; i < n; i += 1) {
          for (let j = i + 1; j < n; j += 1) {
            const dx = nodes[j].x - nodes[i].x;
            const dy = nodes[j].y - nodes[i].y;
            const distSq = Math.max(120, dx * dx + dy * dy);
            const dist = Math.sqrt(distSq);
            const force = 5400 / distSq;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            nodes[i].vx -= fx;
            nodes[i].vy -= fy;
            nodes[j].vx += fx;
            nodes[j].vy += fy;
          }
        }

        // 2. Spring attraction along edges
        for (const edge of edges) {
          const a = nodes[edge.source];
          const b = nodes[edge.target];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.max(1, Math.sqrt(dx * dx + dy * dy));
          const targetDist = edge.secondary ? 215 : 178;
          const stiffness = edge.secondary ? 0.01 : 0.024;
          const pull = (dist - targetDist) * stiffness;
          const fx = (dx / dist) * pull;
          const fy = (dy / dist) * pull;
          a.vx += fx;
          a.vy += fy;
          b.vx -= fx;
          b.vy -= fy;
        }

        // 3. Gentle centering gravity + integration
        const cx = VIEW_W / 2;
        const cy = VIEW_H / 2;
        let maxSpeed = 0;

        for (let i = 0; i < n; i += 1) {
          const node = nodes[i];
          if (drag && drag.index === i) {
            node.vx = 0;
            node.vy = 0;
            continue;
          }
          const gravity = node.isCenter ? 0.045 : 0.004;
          node.vx += (cx - node.x) * gravity;
          node.vy += (cy - node.y) * gravity;
          node.vx *= 0.84;
          node.vy *= 0.84;

          node.x += node.vx;
          node.y += node.vy;

          const pad = node.r + 22;
          node.x = Math.max(pad, Math.min(VIEW_W - pad, node.x));
          node.y = Math.max(pad, Math.min(VIEW_H - pad - 14, node.y));

          maxSpeed = Math.max(maxSpeed, Math.abs(node.vx) + Math.abs(node.vy));
        }

        energyRef.current = drag ? 1 : maxSpeed;
        setTick((t) => (t + 1) % 100000);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [edges]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W;
      const svgY = ((e.clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H;
      const factor = Math.exp(-e.deltaY * 0.0014);
      const cur = transformRef.current;
      const nextScale = Math.max(0.45, Math.min(2.6, cur.scale * factor));
      const ratio = nextScale / cur.scale;
      applyTransform({
        scale: nextScale,
        tx: svgX - (svgX - cur.tx) * ratio,
        ty: svgY - (svgY - cur.ty) * ratio,
      });
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);

  function toViewportPoint(clientX: number, clientY: number): { x: number; y: number } {
    const svg = svgRef.current;
    if (!svg) return { x: VIEW_W / 2, y: VIEW_H / 2 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
    };
  }

  function toGraphPoint(clientX: number, clientY: number): { x: number; y: number } {
    const vp = toViewportPoint(clientX, clientY);
    const { scale, tx, ty } = transformRef.current;
    return {
      x: (vp.x - tx) / scale,
      y: (vp.y - ty) / scale,
    };
  }

  function zoomBy(factor: number) {
    const cur = transformRef.current;
    const nextScale = Math.max(0.45, Math.min(2.6, cur.scale * factor));
    const ratio = nextScale / cur.scale;
    const cx = VIEW_W / 2;
    const cy = VIEW_H / 2;
    applyTransform({
      scale: nextScale,
      tx: cx - (cx - cur.tx) * ratio,
      ty: cy - (cy - cur.ty) * ratio,
    });
  }

  function handleCanvasPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size === 2) {
      dragRef.current = null;
      panRef.current = null;
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const mid = toViewportPoint((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2);
      pinchRef.current = {
        dist: Math.max(10, dist),
        scale: transformRef.current.scale,
        tx: transformRef.current.tx,
        ty: transformRef.current.ty,
        midX: mid.x,
        midY: mid.y,
      };
      return;
    }
    if (pointersRef.current.size === 1) {
      panRef.current = {
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTx: transformRef.current.tx,
        startTy: transformRef.current.ty,
      };
    }
  }

  function handlePointerDown(index: number, e: React.PointerEvent<SVGGElement>) {
    e.stopPropagation();
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointersRef.current.size >= 2) {
      dragRef.current = null;
      return;
    }
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const pt = toGraphPoint(e.clientX, e.clientY);
    dragRef.current = { index, moved: false, startX: pt.x, startY: pt.y };
    energyRef.current = 1;
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size === 2 && pinchRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const pinch = pinchRef.current;
      const nextScale = Math.max(0.45, Math.min(2.6, pinch.scale * (dist / pinch.dist)));
      const ratio = nextScale / pinch.scale;
      applyTransform({
        scale: nextScale,
        tx: pinch.midX - (pinch.midX - pinch.tx) * ratio,
        ty: pinch.midY - (pinch.midY - pinch.ty) * ratio,
      });
      return;
    }

    const drag = dragRef.current;
    if (drag) {
      const pt = toGraphPoint(e.clientX, e.clientY);
      if (Math.hypot(pt.x - drag.startX, pt.y - drag.startY) > 4) {
        drag.moved = true;
      }
      const node = nodesRef.current[drag.index];
      if (!node) return;
      const pad = node.r + 18;
      node.x = Math.max(pad, Math.min(VIEW_W - pad, pt.x));
      node.y = Math.max(pad, Math.min(VIEW_H - pad - 14, pt.y));
      energyRef.current = 1;
      setTick((t) => (t + 1) % 100000);
      return;
    }

    const pan = panRef.current;
    if (pan && svgRef.current) {
      const rect = svgRef.current.getBoundingClientRect();
      const dx = ((e.clientX - pan.startClientX) / Math.max(1, rect.width)) * VIEW_W;
      const dy = ((e.clientY - pan.startClientY) / Math.max(1, rect.height)) * VIEW_H;
      applyTransform({
        scale: transformRef.current.scale,
        tx: pan.startTx + dx,
        ty: pan.startTy + dy,
      });
    }
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchRef.current = null;
    }
    panRef.current = null;

    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;
    if (!drag.moved) {
      const node = nodesRef.current[drag.index];
      if (node) {
        setSelectedId(node.id);
        if (!node.isCenter && !node.isDemo && node.url) {
          window.open(node.url, "_blank", "noopener,noreferrer");
        }
      }
    }
  }

  function resetLayout() {
    nodesRef.current = buildSimulationData(activeItems).nodes;
    energyRef.current = 1;
    setSelectedId(null);
    applyTransform({ scale: 1.08, tx: -VIEW_W * 0.04, ty: -VIEW_H * 0.04 });
    setTick((t) => t + 1);
  }

  const nodes = nodesRef.current;
  const focusId = hoveredId ?? selectedId;
  const focusIndex = focusId ? nodes.findIndex((n) => n.id === focusId) : -1;

  const connectedIndices = useMemo(() => {
    if (focusIndex === -1) return null;
    const set = new Set<number>([focusIndex]);
    for (const edge of edges) {
      if (edge.source === focusIndex) set.add(edge.target);
      if (edge.target === focusIndex) set.add(edge.source);
    }
    return set;
  }, [edges, focusIndex]);

  const activeNode = focusIndex !== -1 ? nodes[focusIndex] : null;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/65">
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
          <button
            type="button"
            onClick={() => zoomBy(1.22)}
            title={locale === "zh" ? "放大" : "Zoom in"}
            aria-label={locale === "zh" ? "放大" : "Zoom in"}
            className="inline-flex size-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.82)}
            title={locale === "zh" ? "缩小" : "Zoom out"}
            aria-label={locale === "zh" ? "缩小" : "Zoom out"}
            className="inline-flex size-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={resetLayout}
            title={locale === "zh" ? "重置视图" : "Reset view"}
            aria-label={locale === "zh" ? "重置视图" : "Reset view"}
            className="inline-flex size-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="block h-[380px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[460px]"
        >
          <defs>
            {nodes.map((node) =>
              node.avatarUrl ? (
                <clipPath key={`clip-${node.id}`} id={`clip-${node.id}`}>
                  <circle cx={0} cy={0} r={node.r - 1.5} />
                </clipPath>
              ) : null,
            )}
          </defs>

          <g transform={`translate(${viewTransform.tx}, ${viewTransform.ty}) scale(${viewTransform.scale})`}>

          {/* Edges */}
          <g>
            {edges.map((edge, idx) => {
              const a = nodes[edge.source];
              const b = nodes[edge.target];
              if (!a || !b) return null;
              const isHighlighted =
                focusIndex !== -1 &&
                (edge.source === focusIndex || edge.target === focusIndex);
              const dimmed = focusIndex !== -1 && !isHighlighted;

              return (
                <line
                  key={idx}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke="currentColor"
                  strokeDasharray={edge.secondary ? "3 3" : undefined}
                  strokeWidth={isHighlighted ? 1.4 : 1}
                  className="text-[var(--fg-heading)] transition-opacity duration-150"
                  opacity={dimmed ? 0.06 : isHighlighted ? 0.55 : edge.secondary ? 0.12 : 0.22}
                />
              );
            })}
          </g>

          {/* Nodes */}
          <g>
            {nodes.map((node, idx) => {
              const isFocused = focusIndex === idx;
              const isDimmed =
                connectedIndices !== null && !connectedIndices.has(idx);
              const initial = node.label.trim().slice(0, 1).toUpperCase() || "?";

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onPointerDown={(e) => handlePointerDown(idx, e)}
                  onPointerEnter={() => setHoveredId(node.id)}
                  onPointerLeave={() =>
                    setHoveredId((prev) => (prev === node.id ? null : prev))
                  }
                  style={{ cursor: "grab", opacity: isDimmed ? 0.24 : 1 }}
                  className="transition-opacity duration-150"
                >
                  <circle
                    r={node.r + (isFocused ? 3 : 0)}
                    fill={node.isCenter ? "var(--fg-heading)" : "var(--bg-canvas)"}
                    stroke="var(--fg-heading)"
                    strokeWidth={isFocused ? 1.75 : node.isCenter ? 0 : 1.1}
                    strokeOpacity={node.isCenter ? 1 : isFocused ? 0.95 : 0.35}
                  />

                  {node.avatarUrl ? (
                    <image
                      href={node.avatarUrl}
                      x={-(node.r - 1.5)}
                      y={-(node.r - 1.5)}
                      width={(node.r - 1.5) * 2}
                      height={(node.r - 1.5) * 2}
                      clipPath={`url(#clip-${node.id})`}
                      preserveAspectRatio="xMidYMid slice"
                    />
                  ) : (
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize={node.isCenter ? 16 : 14}
                      fontWeight={node.isCenter ? 700 : 500}
                      className="pointer-events-none font-mono"
                      fill={node.isCenter ? "var(--bg-canvas)" : "var(--fg-heading)"}
                    >
                      {node.isCenter ? "Mj" : initial}
                    </text>
                  )}

                  <text
                    y={node.r + 18}
                    textAnchor="middle"
                    fontSize={13}
                    className="pointer-events-none font-mono"
                    fill="var(--fg-heading)"
                    opacity={isFocused || node.isCenter ? 0.95 : 0.78}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
          </g>
        </svg>
      </div>

      {/* Selected / Hovered node inspector bar */}
      <div className="flex min-h-[46px] items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 px-4 py-2.5 text-xs">
        {activeNode ? (
          <>
            <div className="min-w-0">
              <span className="font-medium text-[var(--fg-heading)]">
                {activeNode.label}
              </span>
              {activeNode.description ? (
                <span className="ml-2 text-[var(--fg-muted)]">
                  · {activeNode.description}
                </span>
              ) : null}
            </div>
            {!activeNode.isCenter && !activeNode.isDemo && activeNode.url ? (
              <a
                href={activeNode.url}
                target="_blank"
                rel="noopener noreferrer"
                className="garden-link inline-flex shrink-0 items-center gap-0.5 font-mono text-[11px]"
              >
                <span>{locale === "zh" ? "访问" : "Visit"}</span>
                <ArrowUpRight className="size-3" />
              </a>
            ) : activeNode.isDemo ? (
              <span className="shrink-0 font-mono text-[11px] text-[var(--fg-muted)]">
                {locale === "zh" ? "示例节点" : "Demo"}
              </span>
            ) : null}
          </>
        ) : (
          <span className="text-[var(--fg-muted)]">
            {locale === "zh"
              ? "悬停或拖动任意圆形节点查看关系，点击真实友链节点可直接跳转。"
              : "Hover or drag any node to explore connections; click a link node to open."}
          </span>
        )}
      </div>
    </div>
  );
}
