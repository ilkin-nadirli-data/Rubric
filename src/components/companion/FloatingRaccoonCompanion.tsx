"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { GripHorizontal, Sparkles } from "lucide-react";
import {
  CompanionMood,
  subscribeCompanionReactions,
} from "@/lib/companionReactions";
import { cn } from "@/lib/utils";

const MiniRaccoonCanvas = dynamic(
  () => import("@/components/three/MiniRaccoonCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="pointer-events-none flex h-full w-full items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400" />
      </div>
    ),
  }
);

const EDGE_MARGIN = 12;
const INITIAL_CORNER_OFFSET = 24;
const NAVBAR_TOP_OFFSET = 72; // Keeps draggable orb clear of the 64px sticky navbar

const TAP_QUIPS = [
  "Keep going!",
  "You've got this!",
  "Inspecting clues!",
  "Nice focus!",
];

function getWidgetSize(): number {
  if (typeof window === "undefined") return 96;
  return window.innerWidth >= 640 ? 104 : 90;
}

function clampToViewport(
  x: number,
  y: number,
  size: number
): { x: number; y: number } {
  if (typeof window === "undefined") {
    return { x: 24, y: 24 };
  }
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - size - EDGE_MARGIN);
  const maxY = Math.max(
    NAVBAR_TOP_OFFSET,
    window.innerHeight - size - EDGE_MARGIN
  );
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(NAVBAR_TOP_OFFSET, y), maxY),
  };
}

function getDefaultBottomRightPosition(size: number): { x: number; y: number } {
  if (typeof window === "undefined") {
    return { x: 24, y: 24 };
  }
  return clampToViewport(
    window.innerWidth - size - INITIAL_CORNER_OFFSET,
    window.innerHeight - size - INITIAL_CORNER_OFFSET,
    size
  );
}

export function FloatingRaccoonCompanion() {
  const pathname = usePathname();

  const [isPastHero, setIsPastHero] = useState(false);
  const [widgetSize, setWidgetSize] = useState(96);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [viewportWidth, setViewportWidth] = useState(1280);
  const [isDragging, setIsDragging] = useState(false);

  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [mood, setMood] = useState<CompanionMood>("idle");

  // Remembers whether the user manually dragged the raccoon so resize keeps bottom-right anchor until dragged
  const hasUserDraggedRef = useRef(false);

  const dragStateRef = useRef<{
    pointerId: number | null;
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    movedDistance: number;
  }>({
    pointerId: null,
    startClientX: 0,
    startClientY: 0,
    originX: 0,
    originY: 0,
    movedDistance: 0,
  });

  const tapCounterRef = useRef(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showReaction = useCallback(
    (
      text: string,
      nextMood: CompanionMood = "encouraging",
      durationMs = 3400
    ) => {
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
      setBubbleText(text);
      setMood(nextMood);

      hideTimerRef.current = setTimeout(() => {
        setBubbleText(null);
        setMood("idle");
      }, durationMs);
    },
    []
  );

  // Initialize cleanly at bottom-right (bottom: 24px, right: 24px) & re-clamp on window resize
  useEffect(() => {
    function syncViewportBounds() {
      const size = getWidgetSize();
      setWidgetSize(size);
      setViewportWidth(window.innerWidth);
      setPosition((prev) => {
        if (!prev || !hasUserDraggedRef.current) {
          return getDefaultBottomRightPosition(size);
        }
        return clampToViewport(prev.x, prev.y, size);
      });
    }

    syncViewportBounds();
    window.addEventListener("resize", syncViewportBounds, { passive: true });
    return () => {
      window.removeEventListener("resize", syncViewportBounds);
    };
  }, []);

  // Toggle visibility ONLY based on scrolling past Hero — never resets `position`
  useEffect(() => {
    function evaluateHeroVisibility() {
      const heroEl = document.getElementById("rubric-hero");
      if (!heroEl) {
        setIsPastHero(true);
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      setIsPastHero(rect.bottom <= 115);
    }

    evaluateHeroVisibility();
    window.addEventListener("scroll", evaluateHeroVisibility, {
      passive: true,
    });
    window.addEventListener("resize", evaluateHeroVisibility, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", evaluateHeroVisibility);
      window.removeEventListener("resize", evaluateHeroVisibility);
    };
  }, [pathname]);

  // Listen for lightweight typing / evaluation reactions
  useEffect(() => {
    const unsubscribe = subscribeCompanionReactions((detail) => {
      showReaction(
        detail.text,
        detail.mood ?? "encouraging",
        detail.durationMs ?? 3500
      );
    });

    return () => {
      unsubscribe();
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
      }
    };
  }, [showReaction]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!position) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;

    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);

    dragStateRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: position.x,
      originY: position.y,
      movedDistance: 0,
    };
    setIsDragging(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    const dx = e.clientX - state.startClientX;
    const dy = e.clientY - state.startClientY;
    state.movedDistance = Math.hypot(dx, dy);

    if (state.movedDistance >= 4) {
      hasUserDraggedRef.current = true;
    }

    const next = clampToViewport(
      state.originX + dx,
      state.originY + dy,
      widgetSize
    );
    setPosition(next);
  }

  function handlePointerEnd(e: React.PointerEvent<HTMLDivElement>) {
    const state = dragStateRef.current;
    if (state.pointerId !== e.pointerId) return;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    const wasTap = state.movedDistance < 6;
    state.pointerId = null;
    setIsDragging(false);

    if (wasTap) {
      const quip = TAP_QUIPS[tapCounterRef.current % TAP_QUIPS.length];
      tapCounterRef.current += 1;
      showReaction(quip, "encouraging", 2600);
    }
  }

  if (!position) return null;

  const isOnRightHalf = position.x + widgetSize / 2 > viewportWidth * 0.5;
  const isNearTop = position.y < NAVBAR_TOP_OFFSET + 68;

  // Dynamic speech bubble placement:
  // - If dragged near the top, place the bubble to the inward side of the raccoon so it never hits the top edge.
  // - Otherwise place it above the raccoon, aligned inward away from left/right screen edges.
  const bubblePlacementClasses = isNearTop
    ? isOnRightHalf
      ? "right-full mr-3 top-1/2 -translate-y-1/2"
      : "left-full ml-3 top-1/2 -translate-y-1/2"
    : isOnRightHalf
      ? "bottom-full mb-2.5 right-0"
      : "bottom-full mb-2.5 left-0";

  return (
    /* Plain `fixed` outer box uses `left` & `top` directly so Framer Motion `scale` NEVER overwrites position */
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${widgetSize}px`,
        height: `${widgetSize}px`,
      }}
      className="pointer-events-none z-[9999]"
    >
      <AnimatePresence>
        {isPastHero && (
          <motion.div
            key="floating-raccoon-inner"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-full w-full"
          >
            {/* Dynamic Auto-Hiding Speech Bubble */}
            <AnimatePresence>
              {bubbleText && (
                <motion.div
                  key={bubbleText}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  className={cn(
                    "pointer-events-none absolute z-20 w-max max-w-[190px] rounded-2xl border px-3 py-1.5 text-xs font-semibold shadow-xl backdrop-blur-md",
                    mood === "celebrating"
                      ? "border-emerald-400/55 bg-[#111827]/95 text-emerald-200 shadow-emerald-glow"
                      : "border-cyan-400/45 bg-[#111827]/95 text-slate-100 shadow-cyan-glow",
                    bubblePlacementClasses
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles
                      className={cn(
                        "h-3 w-3 shrink-0",
                        mood === "celebrating"
                          ? "text-emerald-400"
                          : "text-cyan-400"
                      )}
                    />
                    <span>{bubbleText}</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Draggable Mini 3D Detective Raccoon Handle */}
            <div
              role="button"
              tabIndex={0}
              aria-label="Draggable mini Detective Raccoon companion"
              title="Drag me anywhere on screen!"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              style={{ touchAction: "none" }}
              className={cn(
                "group pointer-events-auto relative flex h-full w-full select-none items-center justify-center rounded-full border bg-gradient-to-b from-[#162033]/95 via-[#111827]/95 to-[#090D16]/95 p-1 shadow-2xl backdrop-blur-md transition-[border-color,box-shadow] duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400",
                isDragging
                  ? "cursor-grabbing border-cyan-400/80 shadow-cyan-glow"
                  : mood === "celebrating"
                    ? "cursor-grab border-emerald-400/75 shadow-emerald-glow hover:border-emerald-400"
                    : "cursor-grab border-emerald-500/40 shadow-emerald-glow hover:border-emerald-400/70"
              )}
            >
              {/* Subtle outer glow ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500/15 via-transparent to-cyan-400/15"
              />

              {/* 3D Canvas strictly non-interactive */}
              <MiniRaccoonCanvas mood={mood} />

              {/* Transparent full-surface drag capture shield over the 3D canvas */}
              <div
                aria-hidden="true"
                className="absolute inset-0 z-10 rounded-full"
              />

              {/* Tiny unobtrusive drag grip pill at bottom */}
              <div className="pointer-events-none absolute -bottom-1.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-slate-700/90 bg-[#090D16]/95 px-2 py-0.5 text-[9px] font-medium text-slate-300 opacity-85 transition-opacity group-hover:opacity-100">
                <GripHorizontal className="h-2.5 w-2.5 text-emerald-400" />
                <span>Drag</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
