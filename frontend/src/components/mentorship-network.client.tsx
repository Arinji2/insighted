"use client";

import type React from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type PeerPairing = {
  mentor_student_id: string;
  struggling_student_id: string;
  topic: string;
  reason: string;
};

type NetNode = {
  id: string;
  label: string;
  role: "mentor" | "learner";
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const CANVAS_HEIGHT = 280;

export default function MentorshipNetwork({
  pairings,
}: {
  pairings: PeerPairing[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 600, height: CANVAS_HEIGHT });
  const nodesRef = useRef<NetNode[]>([]);
  const [hovered, setHovered] = useState<PeerPairing | null>(null);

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
      for (const entry of entries) applySize(entry.contentRect.width);
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  const nodes = useMemo(() => {
    const map = new Map<string, NetNode>();
    pairings.forEach((p) => {
      if (!map.has(p.mentor_student_id)) {
        map.set(p.mentor_student_id, {
          id: p.mentor_student_id,
          label: p.mentor_student_id,
          role: "mentor",
          x: Math.random() * size.width,
          y: Math.random() * size.height,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
        });
      }
      if (!map.has(p.struggling_student_id)) {
        map.set(p.struggling_student_id, {
          id: p.struggling_student_id,
          label: p.struggling_student_id,
          role: "learner",
          x: Math.random() * size.width,
          y: Math.random() * size.height,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
        });
      }
    });
    return Array.from(map.values());
  }, [pairings, size.width, size.height]);

  useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    let last = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const w = size.width;
      const h = size.height;
      ctx.clearRect(0, 0, w, h);

      const current = nodesRef.current;
      const byId = new Map(current.map((n) => [n.id, n]));

      pairings.forEach((p) => {
        const m = byId.get(p.mentor_student_id);
        const s = byId.get(p.struggling_student_id);
        if (!m || !s) return;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(s.x, s.y);
        ctx.strokeStyle = "rgba(59,130,246,0.25)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      current.forEach((n) => {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        const margin = 26;
        if (n.x < margin || n.x > w - margin) n.vx *= -1;
        if (n.y < margin || n.y > h - margin) n.vy *= -1;
        n.x = Math.max(margin, Math.min(w - margin, n.x));
        n.y = Math.max(margin, Math.min(h - margin, n.y));

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.role === "mentor" ? 14 : 11, 0, Math.PI * 2);
        ctx.fillStyle = n.role === "mentor" ? "#2563eb" : "#ba1a1a";
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 9px monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = n.label.split("_").at(-1) ?? n.label;

        ctx.fillText(label, n.x, n.y);
      });

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [size.width, size.height, pairings]);

  const findEdgeAt = useCallback(
    (mx: number, my: number) => {
      const byId = new Map(nodesRef.current.map((n) => [n.id, n]));
      for (const p of pairings) {
        const m = byId.get(p.mentor_student_id);
        const s = byId.get(p.struggling_student_id);
        if (!m || !s) continue;
        const midX = (m.x + s.x) / 2;
        const midY = (m.y + s.y) / 2;
        const dx = midX - mx;
        const dy = midY - my;
        if (Math.sqrt(dx * dx + dy * dy) < 18) return p;
      }
      return null;
    },
    [pairings],
  );

  const handleMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setHovered(findEdgeAt(e.clientX - rect.left, e.clientY - rect.top));
  };

  if (pairings.length === 0) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-(--outline-variant) bg-(--surface-container-lowest) p-6 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-(--primary) text-xl">
          diversity_3
        </span>
        <h3 className="font-bold font-display text-(--on-surface) text-lg">
          Mentorship Network
        </h3>
      </div>
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950"
      >
        <canvas
          ref={canvasRef}
          onMouseMove={handleMove}
          onMouseLeave={() => setHovered(null)}
          className="block cursor-pointer"
        />
      </div>
      <div className="flex items-center gap-4 font-mono-data text-(--on-surface-variant) text-[11px]">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-blue-600" /> Mentor
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-700" /> Learner
        </span>
      </div>
      {hovered && (
        <div className="rounded-xl bg-(--surface-container-low) p-3 text-xs">
          <strong className="text-(--primary)">{hovered.topic}:</strong>{" "}
          {hovered.reason}
        </div>
      )}
    </div>
  );
}
