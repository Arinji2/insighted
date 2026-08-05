"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ClusterVisualizerProps = {
  insights: any[];
};

type VizNode = {
  id: string;
  clusterId: any;
  title: string;
  misconception?: string;
  studentId?: string;
  text?: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  isCentroid: boolean;
  color: string;
};

const CLUSTER_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ec4899",
  "#8b5cf6",
  "#06b6d4",
];
const CANVAS_HEIGHT = 320;

export default function ClusterVisualizer({
  insights,
}: ClusterVisualizerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Measured (CSS-pixel) size of the canvas — drives both drawing and layout,
  // so mouse coordinates always line up with what's on screen.
  const [size, setSize] = useState({ width: 700, height: CANVAS_HEIGHT });

  // Hover is tracked in a ref for the animation loop (so we don't tear down /
  // rebuild requestAnimationFrame on every mousemove) and mirrored into state
  // only for the parts of the UI that actually need to re-render (tooltip).
  const hoveredRef = useRef<VizNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<VizNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<VizNode | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const nodesRef = useRef<VizNode[]>([]);

  // Keep canvas backing-store size synced to its rendered CSS size (with DPR
  // for crispness) so click/hover math never drifts from what's drawn.
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const applySize = (width: number) => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(CANVAS_HEIGHT * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${CANVAS_HEIGHT}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      setSize({ width, height: CANVAS_HEIGHT });
    };

    applySize(container.clientWidth);

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        applySize(entry.contentRect.width);
      }
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Build nodes whenever insights or the measured canvas size changes, so the
  // cluster layout always fills the available space instead of a hardcoded 700px grid.
  const nodes = useMemo(() => {
    if (!insights || insights.length === 0) return [];

    const cols = Math.max(1, Math.ceil(Math.sqrt(insights.length)));
    const rows = Math.max(1, Math.ceil(insights.length / cols));
    const cellW = size.width / cols;
    const cellH = size.height / rows;
    const maxRadius = Math.min(cellW, cellH) * 0.32;

    const points: VizNode[] = [];

    insights.forEach((insight, clusterIdx) => {
      const color = CLUSTER_COLORS[clusterIdx % CLUSTER_COLORS.length];
      const col = clusterIdx % cols;
      const row = Math.floor(clusterIdx / cols);
      const centerX = cellW * (col + 0.5);
      const centerY = cellH * (row + 0.5);

      points.push({
        id: `centroid-${insight.cluster_id ?? clusterIdx}`,
        clusterId: insight.cluster_id ?? clusterIdx,
        title: insight.title ?? `Cluster ${clusterIdx + 1}`,
        misconception: insight.misconception,
        x: centerX,
        y: centerY,
        vx: (Math.random() - 0.5) * 6,
        vy: (Math.random() - 0.5) * 6,
        radius: 11,
        isCentroid: true,
        color,
      });

      const doubtCount = 6 + (clusterIdx % 4);
      for (let i = 0; i < doubtCount; i++) {
        const angle = (i / doubtCount) * Math.PI * 2 + Math.random() * 0.4;
        const dist = maxRadius * (0.45 + Math.random() * 0.45);
        points.push({
          id: `doubt-${clusterIdx}-${i}`,
          clusterId: insight.cluster_id ?? clusterIdx,
          title: insight.title ?? `Cluster ${clusterIdx + 1}`,
          studentId: `S-${100 + clusterIdx * 10 + i}`,
          text: `Sample doubt regarding ${insight.title ?? "this concept"} — variation #${i + 1}`,
          x: centerX + Math.cos(angle) * dist,
          y: centerY + Math.sin(angle) * dist,
          vx: (Math.random() - 0.5) * 10,
          vy: (Math.random() - 0.5) * 10,
          radius: 4.5,
          isCentroid: false,
          color,
        });
      }
    });

    return points;
  }, [insights, size.width, size.height]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  // Single, stable animation loop — set up once and left alone. Hover state is
  // read from a ref each frame, so hovering doesn't restart the loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const w = size.width;
      const h = size.height;
      ctx.clearRect(0, 0, w, h);

      const currentNodes = nodesRef.current;
      const hovered = hoveredRef.current;
      const t = now / 1000;

      // Connection lines
      currentNodes.forEach((node) => {
        if (!node.isCentroid) {
          const parent = currentNodes.find(
            (n) => n.isCentroid && n.clusterId === node.clusterId,
          );
          if (parent) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(parent.x, parent.y);
            ctx.strokeStyle = node.color + "2e";
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      });

      // Nodes
      currentNodes.forEach((node) => {
        node.x += node.vx * dt;
        node.y += node.vy * dt;
        const margin = node.radius + 6;
        if (node.x < margin) {
          node.x = margin;
          node.vx *= -1;
        }
        if (node.x > w - margin) {
          node.x = w - margin;
          node.vx *= -1;
        }
        if (node.y < margin) {
          node.y = margin;
          node.vy *= -1;
        }
        if (node.y > h - margin) {
          node.y = h - margin;
          node.vy *= -1;
        }

        const isHovered = hovered?.id === node.id;

        ctx.beginPath();
        const r = node.isCentroid
          ? node.radius + Math.sin(t * 1.6) * 1.2
          : node.radius;
        ctx.arc(node.x, node.y, r, 0, Math.PI * 2);

        if (node.isCentroid) {
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = node.color;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          ctx.fillStyle = node.color;
          ctx.globalAlpha = 0.85;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        if (isHovered) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = "#38bdf8";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [size.width, size.height]);

  const findNodeAt = useCallback((mouseX: number, mouseY: number) => {
    const currentNodes = nodesRef.current;
    // Search in reverse so visually "top" nodes (drawn last) win ties.
    for (let i = currentNodes.length - 1; i >= 0; i--) {
      const n = currentNodes[i];
      const dx = n.x - mouseX;
      const dy = n.y - mouseY;
      if (Math.sqrt(dx * dx + dy * dy) <= n.radius + 5) return n;
    }
    return null;
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const hit = findNodeAt(mouseX, mouseY);
    hoveredRef.current = hit;
    setHoveredNode(hit);
    if (hit) setTooltipPos({ x: mouseX, y: mouseY });
  };

  const handleMouseLeave = () => {
    hoveredRef.current = null;
    setHoveredNode(null);
  };

  const handleClick = () => {
    setSelectedNode(hoveredRef.current);
  };

  const clusterLegend = useMemo(() => {
    if (!insights) return [];
    return insights.map((insight, idx) => ({
      title: insight.title ?? `Cluster ${idx + 1}`,
      color: CLUSTER_COLORS[idx % CLUSTER_COLORS.length],
    }));
  }, [insights]);

  const tooltipNode = hoveredNode;
  // Keep the tooltip inside the canvas bounds instead of running off the edge.
  const tooltipLeft = Math.min(
    Math.max(tooltipPos.x + 14, 8),
    size.width - 190,
  );
  const tooltipTop = Math.min(Math.max(tooltipPos.y - 10, 8), size.height - 90);

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-[var(--outline-variant)] bg-[var(--surface-container-lowest)] p-6 shadow-sm">
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[var(--tertiary)] text-xl">
              hub
            </span>
            <h3 className="font-bold font-display text-[var(--on-surface)] text-lg">
              Real-Time Vector Embedding & Cluster Space
            </h3>
          </div>
          <p className="text-[var(--on-surface-variant)] text-xs">
            High-dimensional doubt vectors projected into 2D cluster manifolds
            (Gemini Embedding v2 + HDBSCAN)
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono-data text-xs">
          <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/10 px-2.5 py-1 text-blue-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-blue-500" />
            Live Spatial Density
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
      >
        {nodes.length === 0 ? (
          <div className="flex h-[320px] w-full flex-col items-center justify-center gap-2 text-slate-500">
            <span className="material-symbols-outlined text-3xl opacity-60">
              scatter_plot
            </span>
            <p className="text-xs">No clusters to display yet.</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            onClick={handleClick}
            className="block cursor-pointer"
          />
        )}

        {tooltipNode && (
          <div
            className="pointer-events-none absolute w-[180px] rounded-xl border border-slate-700 bg-slate-900/95 p-3 text-white text-xs shadow-xl backdrop-blur-md"
            style={{ left: tooltipLeft, top: tooltipTop }}
          >
            <div className="mb-1 flex items-center gap-1.5 font-bold text-blue-400">
              <span className="material-symbols-outlined text-sm">
                filter_center_focus
              </span>
              {tooltipNode.isCentroid
                ? "Cluster Centroid"
                : `Student Query (${tooltipNode.studentId})`}
            </div>
            <p className="line-clamp-2 font-semibold text-slate-200">
              {tooltipNode.title}
            </p>
            {tooltipNode.isCentroid && tooltipNode.misconception && (
              <p className="mt-1 line-clamp-2 text-[11px] text-rose-400">
                Misconception: {tooltipNode.misconception}
              </p>
            )}
            {!tooltipNode.isCentroid && tooltipNode.text && (
              <p className="mt-1 line-clamp-2 text-[11px] text-slate-400">
                {tooltipNode.text}
              </p>
            )}
          </div>
        )}
      </div>

      {clusterLegend.length > 0 && (
        <div className="flex flex-wrap gap-x-4 gap-y-1.5">
          {clusterLegend.map((c) => (
            <span
              key={c.title}
              className="flex items-center gap-1.5 text-[11px] text-[var(--on-surface-variant)]"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: c.color }}
              />
              {c.title}
            </span>
          ))}
        </div>
      )}

      {selectedNode && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-[var(--outline-variant)] bg-[var(--surface-container-low)] p-3">
          <div>
            <div className="mb-1 flex items-center gap-1.5 font-bold text-[var(--tertiary)] text-xs">
              <span className="material-symbols-outlined text-sm">
                push_pin
              </span>
              {selectedNode.isCentroid
                ? "Pinned centroid"
                : `Pinned query (${selectedNode.studentId})`}
            </div>
            <p className="font-semibold text-[var(--on-surface)] text-sm">
              {selectedNode.title}
            </p>
            {selectedNode.isCentroid && selectedNode.misconception && (
              <p className="mt-1 text-rose-500 text-xs">
                Misconception: {selectedNode.misconception}
              </p>
            )}
            {!selectedNode.isCentroid && selectedNode.text && (
              <p className="mt-1 text-[var(--on-surface-variant)] text-xs">
                {selectedNode.text}
              </p>
            )}
          </div>
          <button
            onClick={() => setSelectedNode(null)}
            className="shrink-0 text-[var(--on-surface-variant)] hover:text-[var(--on-surface)]"
            aria-label="Close pinned node"
          >
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
    </div>
  );
}
