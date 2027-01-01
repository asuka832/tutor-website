import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw } from "lucide-react";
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
const VIEW_H = 420;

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
    r: 25,
    x: cx,
    y: cy,
    vx: 0,
    vy: 0,
  };

  const count = items.length;
  const orbitR = Math.min(VIEW_W, VIEW_H) * 0.31;
  const idToIndex = new Map<string, number>();

  const peerNodes: SimNode[] = items.map((item, idx) => {
    const angle = (idx / Math.max(1, count)) * Math.PI * 2 - Math.PI / 2;
    const jitter = (idx % 2 === 0 ? 1 : -1) * 14;
    idToIndex.set(item.id, idx + 1);
    return {
      id: item.id,
      label: item.name,
      url: item.url,
      description: item.description,
      avatarUrl: item.avatarUrl,
      isCenter: false,
      isDemo: Boolean(item.isDemo),
      r: 17,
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

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    index: number;
    moved: boolean;
    startX: number;
    startY: number;
  } | null>(null);
  const energyRef = useRef(1);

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
            const force = 2600 / distSq;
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
          const targetDist = edge.secondary ? 150 : 128;
          const stiffness = edge.secondary ? 0.012 : 0.028;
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
          const gravity = node.isCenter ? 0.045 : 0.008;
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

  function toSvgPoint(clientX: number, clientY: number): { x: number; y: number } {
    const svg = svgRef.current;
    if (!svg) return { x: VIEW_W / 2, y: VIEW_H / 2 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * VIEW_W,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * VIEW_H,
    };
  }

  function handlePointerDown(index: number, e: React.PointerEvent<SVGGElement>) {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    const pt = toSvgPoint(e.clientX, e.clientY);
    dragRef.current = { index, moved: false, startX: pt.x, startY: pt.y };
    energyRef.current = 1;
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const pt = toSvgPoint(e.clientX, e.clientY);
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
  }

  function handlePointerUp(e: React.PointerEvent<SVGSVGElement>) {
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
    void e;
  }

  function resetLayout() {
    nodesRef.current = buildSimulationData(activeItems).nodes;
    energyRef.current = 1;
    setSelectedId(null);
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
        <div className="pointer-events-none absolute top-3 left-3.5 z-10 flex items-center gap-2 font-mono text-[11px] text-[var(--fg-muted)]">
          <span>
            {isDemoMode
              ? locale === "zh"
                ? "示例星系 · 添加真实友链后自动替换"
                : "Preview Graph · Add real links in /write"
              : locale === "zh"
                ? `${links.length} 个邻居 · 拖拽节点或点击访问`
                : `${links.length} neighbors · Drag nodes or click to visit`}
          </span>
        </div>

        <button
          type="button"
          onClick={resetLayout}
          title={locale === "zh" ? "重置布局" : "Reset layout"}
          aria-label={locale === "zh" ? "重置布局" : "Reset layout"}
          className="absolute top-2.5 right-2.5 z-10 inline-flex size-7 items-center justify-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 text-[var(--fg-muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg-heading)]"
        >
          <RotateCcw className="size-3.5" />
        </button>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragRef.current = null;
          }}
          className="block h-[330px] w-full touch-none select-none sm:h-[400px]"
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
                      fontSize={node.isCenter ? 12 : 11}
                      fontWeight={node.isCenter ? 700 : 500}
                      className="pointer-events-none font-mono"
                      fill={node.isCenter ? "var(--bg-canvas)" : "var(--fg-heading)"}
                    >
                      {node.isCenter ? "Mj" : initial}
                    </text>
                  )}

                  <text
                    y={node.r + 14}
                    textAnchor="middle"
                    fontSize={11}
                    className="pointer-events-none font-mono"
                    fill="var(--fg-heading)"
                    opacity={isFocused || node.isCenter ? 0.95 : 0.68}
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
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
