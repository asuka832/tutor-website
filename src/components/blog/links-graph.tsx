import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Minus, Plus, RotateCcw } from "lucide-react";
import type { BlogLocale } from "@/lib/blog-i18n";
import { splitLinkName, type BlogLink } from "@/lib/blog-links";

export interface GraphLinkItem extends BlogLink {
  isDemo?: boolean;
  peers?: string[];
}

interface SimNode {
  id: string;
  label: string;
  displayLabel: string;
  initial: string;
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

const DEMO_GRAPH_LINKS: GraphLinkItem[] = [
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
const INITIAL_TRANSFORM = { scale: 1.08, tx: -VIEW_W * 0.04, ty: -VIEW_H * 0.04 };
const TAP_SLOP = 5;
type Point = { x: number; y: number };

// Frame the orbit more tightly on narrow screens while keeping its center fixed.
const FRAME_W = 540;
const FRAME_H = 496;
const GRAPH_VIEW_BOX = `${(VIEW_W - FRAME_W) / 2} ${(VIEW_H - FRAME_H) / 2} ${FRAME_W} ${FRAME_H}`;
const controlClass =
  "inline-flex size-9 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)] sm:size-7";

// Keep a similar visual width for Latin and CJK names without splitting emoji.
function truncateGraphLabel(units: string[], maxWidth = 16): string {
  let width = 0;
  let end = 0;
  for (const unit of units) {
    width += /^[\x20-\x7e]$/.test(unit) ? 1 : 2;
    if (width > maxWidth) return units.slice(0, end).join("").trimEnd() + "…";
    if (width <= maxWidth - 2) end++;
  }
  return units.join("");
}

function zoomTransform(
  from: typeof INITIAL_TRANSFORM,
  factor: number,
  anchor: Point = { x: VIEW_W / 2, y: VIEW_H / 2 },
  destination = anchor,
) {
  const scale = Math.max(0.45, Math.min(2.6, from.scale * factor));
  const ratio = scale / from.scale;
  return {
    scale,
    tx: destination.x - (anchor.x - from.tx) * ratio,
    ty: destination.y - (anchor.y - from.ty) * ratio,
  };
}

function buildSimulationData(items: GraphLinkItem[]): {
  nodes: SimNode[];
  edges: SimEdge[];
} {
  const cx = VIEW_W / 2;
  const cy = VIEW_H / 2;

  const centerNode: SimNode = {
    id: "__center__",
    label: "Major",
    displayLabel: "Major",
    initial: "Mj",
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
    const units = splitLinkName(item.name);
    idToIndex.set(item.id, idx + 1);
    return {
      id: item.id,
      label: item.name,
      displayLabel: truncateGraphLabel(units),
      initial: units[0]?.toUpperCase() || "?",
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

export function LinksGraph({ links, locale }: { links: GraphLinkItem[]; locale: BlogLocale }) {
  const isDemoMode = links.length === 0;
  const activeItems = isDemoMode ? DEMO_GRAPH_LINKS : links;

  const { nodes: initialNodes, edges } = useMemo(
    () => buildSimulationData(activeItems),
    [activeItems],
  );

  const nodesRef = useRef<SimNode[]>(initialNodes);
  const [, setTick] = useState(0);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [viewTransform, setViewTransform] = useState(INITIAL_TRANSFORM);
  const transformRef = useRef(viewTransform);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    index: number;
    moved: boolean;
    startX: number;
    startY: number;
    nodeX: number;
    nodeY: number;
    point: Point;
  } | null>(null);
  const panRef = useRef<{ offset: Point; start: Point; moved: boolean } | null>(null);
  const pointersRef = useRef(new Map<number, Point>());
  const pinchRef = useRef<{
    dist: number;
    transform: typeof INITIAL_TRANSFORM;
    midpoint: Point;
  } | null>(null);
  const wakeSimulationRef = useRef<(() => void) | null>(null);

  function applyTransform(next: typeof INITIAL_TRANSFORM) {
    transformRef.current = next;
    setViewTransform(next);
  }

  useEffect(() => {
    clearGesture();
    nodesRef.current = initialNodes.map((node) => ({ ...node }));
    setHoveredId(null);
    setSelectedId(null);
    let rafId: number | null = null;

    function schedule() {
      if (rafId === null) rafId = requestAnimationFrame(step);
    }

    function step() {
      rafId = null;
      const nodes = nodesRef.current;
      const drag = dragRef.current;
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
      let maxDisplacement = 0;

      for (let i = 0; i < n; i += 1) {
        const node = nodes[i];
        if (drag?.moved && drag.index === i) {
          node.vx = 0;
          node.vy = 0;
          continue;
        }
        const gravity = node.isCenter ? 0.045 : 0.004;
        node.vx += (cx - node.x) * gravity;
        node.vy += (cy - node.y) * gravity;
        node.vx *= 0.84;
        node.vy *= 0.84;

        const previousX = node.x;
        const previousY = node.y;
        const pad = node.r + 22;
        node.x = Math.max(pad, Math.min(VIEW_W - pad, previousX + node.vx));
        node.y = Math.max(pad, Math.min(VIEW_H - pad - 14, previousY + node.vy));
        // A node pressed against a boundary can have force but no motion.
        node.vx = node.x - previousX;
        node.vy = node.y - previousY;
        maxDisplacement = Math.max(maxDisplacement, Math.hypot(node.vx, node.vy));
      }

      setTick((t) => t + 1);
      if (maxDisplacement > 0.008) schedule();
    }

    wakeSimulationRef.current = schedule;
    schedule();
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      wakeSimulationRef.current = null;
    };
  }, [initialNodes, edges]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const anchor = toViewportPoint(e.clientX, e.clientY);
      applyTransform(zoomTransform(transformRef.current, Math.exp(-e.deltaY * 0.0014), anchor));
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, []);

  function toViewportPoint(clientX: number, clientY: number): Point {
    // getScreenCTM accounts for the margins added by preserveAspectRatio.
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return { x: VIEW_W / 2, y: VIEW_H / 2 };
    return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
  }

  function handleCanvasPointerDown(e: React.PointerEvent<SVGSVGElement>) {
    const pointers = pointersRef.current;
    if (e.button !== 0 || pointers.size >= 2 || pointers.has(e.pointerId)) return;
    // Capture both contacts on the canvas, even if a pinch starts over a node.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // The pointer was already cancelled.
      return;
    }
    const point = toViewportPoint(e.clientX, e.clientY);
    pointers.set(e.pointerId, point);
    if (pointers.size === 2) {
      if (dragRef.current?.moved) wakeSimulationRef.current?.();
      dragRef.current = null;
      panRef.current = null;
      const [a, b] = pointers.values();
      pinchRef.current = {
        transform: transformRef.current,
        dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
        midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      };
      return;
    }

    const target = (e.target as Element).closest("[data-node-index]");
    const { tx, ty } = transformRef.current;
    if (!target) {
      panRef.current = {
        offset: { x: point.x - tx, y: point.y - ty },
        start: { x: e.clientX, y: e.clientY },
        moved: false,
      };
      return;
    }
    const index = Number(target.getAttribute("data-node-index"));
    const node = nodesRef.current[index];
    dragRef.current = {
      index,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      nodeX: node.x,
      nodeY: node.y,
      point,
    };
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const pointers = pointersRef.current;
    if (!pointers.has(e.pointerId)) return;
    const point = toViewportPoint(e.clientX, e.clientY);
    pointers.set(e.pointerId, point);

    const pinch = pinchRef.current;
    if (pinch) {
      const [a, b] = pointers.values();
      const factor = Math.hypot(a.x - b.x, a.y - b.y) / pinch.dist;
      const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      applyTransform(zoomTransform(pinch.transform, factor, pinch.midpoint, midpoint));
      return;
    }

    const { scale } = transformRef.current;
    const drag = dragRef.current;
    if (drag) {
      // A tap may move a few screen pixels. Don't snap the node to the finger.
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < TAP_SLOP)
        return;
      drag.moved = true;
      const node = nodesRef.current[drag.index];
      const pad = node.r + 22;
      const x = drag.nodeX + (point.x - drag.point.x) / scale;
      const y = drag.nodeY + (point.y - drag.point.y) / scale;
      node.x = Math.max(pad, Math.min(VIEW_W - pad, x));
      node.y = Math.max(pad, Math.min(VIEW_H - pad - 14, y));
      wakeSimulationRef.current?.();
      return;
    }

    const pan = panRef.current;
    if (pan) {
      if (!pan.moved && Math.hypot(e.clientX - pan.start.x, e.clientY - pan.start.y) < TAP_SLOP)
        return;
      pan.moved = true;
      applyTransform({ scale, tx: point.x - pan.offset.x, ty: point.y - pan.offset.y });
    }
  }

  function clearGesture() {
    const svg = svgRef.current;
    const pointers = pointersRef.current;
    for (const id of pointers.keys()) {
      if (svg?.hasPointerCapture(id)) svg.releasePointerCapture(id);
    }
    pointers.clear();
    dragRef.current = null;
    panRef.current = null;
    pinchRef.current = null;
  }

  function finishPointer(e: React.PointerEvent<SVGSVGElement>) {
    if (!pointersRef.current.has(e.pointerId)) return;
    const drag = dragRef.current;
    const pan = panRef.current;
    clearGesture();
    if (pan && !pan.moved && e.type === "pointerup") setSelectedId(null);
    if (!drag) return;
    if (drag.moved) {
      wakeSimulationRef.current?.();
    } else if (
      e.type === "pointerup" &&
      Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) < TAP_SLOP
    ) {
      activateNode(nodesRef.current[drag.index]);
    }
  }

  function resetLayout() {
    clearGesture();
    nodesRef.current = initialNodes.map((node) => ({ ...node }));
    wakeSimulationRef.current?.();
    setHoveredId(null);
    setSelectedId(null);
    applyTransform(INITIAL_TRANSFORM);
    setTick((t) => t + 1);
  }

  function activateNode(node: SimNode) {
    setHoveredId(null);
    if (selectedId === node.id && !node.isCenter && !node.isDemo && node.url) {
      window.open(node.url, "_blank", "noopener,noreferrer");
    } else {
      setSelectedId(node.id);
    }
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
  const visitUrl =
    activeNode && activeNode.id === selectedId && !activeNode.isCenter && !activeNode.isDemo
      ? activeNode.url
      : null;

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]/65">
        {isDemoMode && (
          <span className="pointer-events-none absolute top-2.5 left-4 flex h-9 items-center text-[11px] tracking-wide text-[var(--fg-muted)] sm:h-7">
            {locale === "zh" ? "示例图谱" : "Demo graph"}
          </span>
        )}
        <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
          <button
            type="button"
            onClick={() => applyTransform(zoomTransform(transformRef.current, 1.22))}
            title={locale === "zh" ? "放大" : "Zoom in"}
            aria-label={locale === "zh" ? "放大" : "Zoom in"}
            className={controlClass}
          >
            <Plus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => applyTransform(zoomTransform(transformRef.current, 1 / 1.22))}
            title={locale === "zh" ? "缩小" : "Zoom out"}
            aria-label={locale === "zh" ? "缩小" : "Zoom out"}
            className={controlClass}
          >
            <Minus className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={resetLayout}
            title={locale === "zh" ? "重置视图" : "Reset view"}
            aria-label={locale === "zh" ? "重置视图" : "Reset view"}
            className={controlClass}
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>

        <svg
          ref={svgRef}
          viewBox={GRAPH_VIEW_BOX}
          aria-label={locale === "zh" ? "友链图谱" : "Links graph"}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishPointer}
          onPointerCancel={finishPointer}
          onLostPointerCapture={finishPointer}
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

          <g
            transform={`translate(${viewTransform.tx}, ${viewTransform.ty}) scale(${viewTransform.scale})`}
          >
            {/* Edges */}
            <g>
              {edges.map((edge, idx) => {
                const a = nodes[edge.source];
                const b = nodes[edge.target];
                if (!a || !b) return null;
                const isHighlighted =
                  focusIndex !== -1 && (edge.source === focusIndex || edge.target === focusIndex);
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
                const isDimmed = connectedIndices !== null && !connectedIndices.has(idx);

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    data-node-index={idx}
                    role="button"
                    tabIndex={0}
                    aria-label={node.label}
                    aria-pressed={selectedId === node.id}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(":focus-visible")) setHoveredId(node.id);
                    }}
                    onBlur={() => setHoveredId(null)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (!e.repeat) activateNode(node);
                      }
                    }}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse" && !e.buttons && !selectedId)
                        setHoveredId(node.id);
                    }}
                    onPointerLeave={() => setHoveredId((prev) => (prev === node.id ? null : prev))}
                    style={{ opacity: isDimmed ? 0.24 : 1 }}
                    className="cursor-pointer transition-opacity duration-150 outline-none active:cursor-grabbing"
                  >
                    <circle
                      r={node.r + 7}
                      fill="transparent"
                      stroke="var(--fg-heading)"
                      strokeWidth={1}
                      strokeOpacity={isFocused ? 0.4 : 0}
                      className="transition-[stroke-opacity] duration-150"
                    />
                    <circle
                      r={node.r}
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
                        fontWeight={node.isCenter ? 700 : 500}
                        className={`pointer-events-none font-mono ${node.isCenter ? "text-[20px] sm:text-base" : "text-lg sm:text-sm"}`}
                        fill={node.isCenter ? "var(--bg-canvas)" : "var(--fg-heading)"}
                      >
                        {node.initial}
                      </text>
                    )}

                    <text
                      y={node.r + 23}
                      textAnchor="middle"
                      paintOrder="stroke"
                      stroke="var(--bg-surface)"
                      strokeWidth={4}
                      strokeLinejoin="round"
                      className="font-mono text-base sm:text-[13px]"
                      fill="var(--fg-heading)"
                      opacity={isFocused || node.isCenter ? 0.95 : 0.78}
                    >
                      {node.displayLabel}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
      </div>

      {/* Selected / Hovered node inspector bar */}
      <div
        aria-live="polite"
        className="flex min-h-14 items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)]/45 px-4 py-2 text-xs leading-relaxed"
      >
        {activeNode ? (
          <>
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <span className="text-[13px] font-medium text-[var(--fg-heading)]">
                {activeNode.label}
              </span>
              {activeNode.description ? (
                <span className="block text-[var(--fg-muted)] sm:inline">
                  <span className="hidden sm:inline"> · </span>
                  {activeNode.description}
                </span>
              ) : null}
            </div>
            {visitUrl && (
              <a
                href={visitUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-md px-2 font-medium text-[var(--fg-heading)] hover:bg-[var(--bg-hover)]"
              >
                <span>{locale === "zh" ? "访问" : "Visit"}</span>
                <ArrowUpRight className="size-3" />
              </a>
            )}
          </>
        ) : (
          <span className="text-[var(--fg-muted)]">
            {locale === "zh"
              ? isDemoMode
                ? "点击节点查看简介，拖动节点探索关系。"
                : "点击节点查看简介，再次点击或选择「访问」打开网站。"
              : isDemoMode
                ? "Select a node for details or drag it to explore."
                : "Select a node for details. Select it again or choose Visit to open the site."}
            <span className="hidden sm:inline">
              {locale === "zh" ? " 按住 Ctrl / ⌘ 滚动缩放。" : " Zoom with Ctrl / ⌘ + scroll."}
            </span>
            <span className="sm:hidden">
              {locale === "zh" ? "双指捏合缩放。" : " Pinch to zoom."}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
