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
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-emerald-500/30 border-t-emerald-400" />
      </div>
    ),
  }
);

const EDGE_MARGIN = 14;
const TOP_NAV_SAFE_MARGIN = 74;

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

function clampPosition(
  x: number,
  y: number,
  size: number
): { x: number; y: number } {
  if (typeof window === "undefined") {
    return { x: 20, y: 20 };
  }
  const maxX = Math.max(EDGE_MARGIN, window.innerWidth - size - EDGE_MARGIN);
  const maxY = Math.max(
    TOP_NAV_SAFE_MARGIN,
    window.innerHeight - size - EDGE_MARGIN
  );
  return {
    x: Math.min(Math.max(EDGE_MARGIN, x), maxX),
    y: Math.min(Math.max(TOP_NAV_SAFE_MARGIN, y), maxY),
  };
}

export function FloatingRaccoonCompanion() {
  const pathname = usePathname();

  const [isPastHero, setIsPastHero] = useState(false);
  const [widgetSize, setWidgetSize] = useState(96);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);

  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [mood, setMood] = useState<CompanionMood>("idle");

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
    (text: string, nextMood: CompanionMood = "encouraging", durationMs = 3400) => {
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

  // Initialize & keep position clamped inside viewport bounds on resize
  useEffect(() => {
    function syncViewportBounds() {
      const size = getWidgetSize();
      setWidgetSize(size);
      setPosition((prev) => {
        if (!prev) {
          return clampPosition(
            window.innerWidth - size - 22,
            window.innerHeight - size - 24,
            size
          );
        }
        return clampPosition(prev.x, prev.y, size);
      });
    }

    syncViewportBounds();
    window.addEventListener("resize", syncViewportBounds, { passive: true });
    return () => {
      window.removeEventListener("resize", syncViewportBounds);
    };
  }, []);

  // Show only after scrolling past the Hero section (when #rubric-hero exists on the page)
  useEffect(() => {
    function evaluateHeroVisibility() {
      const heroEl = document.getElementById("rubric-hero");
      if (!heroEl) {
        // Sub-pages (/modules/[slug], /tracks/..., /profile) have no Hero 3D raccoon
        setIsPastHero(true);
        return;
      }

      const rect = heroEl.getBoundingClientRect();
      // Appear smoothly once the Hero section scrolls mostly above the viewport
      setIsPastHero(rect.bottom <= 115);
    }

    evaluateHeroVisibility();
    window.addEventListener("scroll", evaluateHeroVisibility, { passive: true });
    window.addEventListener("resize", evaluateHeroVisibility, { passive: true });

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
    // Only primary mouse button or touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;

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

    const next = clampPosition(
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

  const isOnRightHalf =
    typeof window !== "undefined"
      ? position.x > window.innerWidth * 0.52
      : true;
  const isNearTop = position.y < 145;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      <AnimatePresence>
        {isPastHero && (
          <motion.div
            key="floating-raccoon-companion"
            initial={{ opacity: 0, scale: 0.72 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{
              width: widgetSize,
              height: widgetSize,
              transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
            }}
            className="pointer-events-none absolute left-0 top-0 will-change-transform"
          >
            {/* Compact Auto-Hiding Decorative Speech Bubble */}
            <AnimatePresence>
              {bubbleText && (
                <motion.div
                  key={bubbleText}
                  initial={{ opacity: 0, y: isNearTop ? -6 : 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: isNearTop ? -4 : 4, scale: 0.92 }}
                  transition={{ duration: 0.2 }}
                  className={cn(
                    "pointer-events-none absolute z-10 w-max max-w-[185px] rounded-2xl border px-3 py-1.5 text-xs font-semibold shadow-lg backdrop-blur-md",
                    mood === "celebrating"
                      ? "border-emerald-400/50 bg-[#111827]/95 text-emerald-200 shadow-emerald-glow"
                      : "border-cyan-400/40 bg-[#111827]/95 text-slate-100 shadow-cyan-glow",
                    isNearTop ? "top-full mt-2" : "bottom-full mb-2",
                    isOnRightHalf ? "right-0" : "left-0"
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

            {/* Draggable Mini 3D Detective Raccoon Orb */}
            <div
              role="img"
              aria-label="Draggable mini Detective Raccoon companion"
              title="Drag me anywhere on screen!"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className={cn(
                "group pointer-events-auto relative flex h-full w-full touch-none select-none items-center justify-center rounded-full border bg-gradient-to-b from-[#162033]/90 via-[#111827]/90 to-[#090D16]/95 p-1 shadow-xl backdrop-blur-md transition-shadow duration-200",
                isDragging
                  ? "cursor-grabbing border-cyan-400/70 shadow-cyan-glow scale-[1.04]"
                  : mood === "celebrating"
                    ? "cursor-grab border-emerald-400/70 shadow-emerald-glow hover:border-emerald-400"
                    : "cursor-grab border-emerald-500/35 shadow-emerald-glow hover:border-emerald-400/60"
              )}
            >
              {/* Subtle outer glow ring */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-emerald-500/15 via-transparent to-cyan-400/15"
              />

              <MiniRaccoonCanvas mood={mood} />

              {/* Tiny unobtrusive drag grip pill at bottom */}
              <div className="pointer-events-none absolute -bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5 rounded-full border border-slate-700/90 bg-[#090D16]/90 px-2 py-0.5 text-[9px] font-medium text-slate-400 opacity-80 transition-opacity group-hover:opacity-100">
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
