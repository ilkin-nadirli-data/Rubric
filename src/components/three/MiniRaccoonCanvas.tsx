"use client";

import React, { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { Search } from "lucide-react";
import {
  DetectiveRaccoonCharacter,
  SceneErrorBoundary,
} from "@/components/three/DetectiveRaccoonScene";
import { CompanionMood } from "@/lib/companionReactions";

function MiniRaccoonFallback() {
  return (
    <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#2D3B24] via-[#171C15] to-[#1F261C] text-[#DCE4D4]">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#7F996A]/50 bg-[#7F996A]/20">
        <Search className="h-5 w-5 text-[#DCE4D4]" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#93AB7E]" />
      </div>
      <span className="mt-1 text-[9px] font-semibold tracking-wide text-[#DCE4D4]">
        Raccoon
      </span>
    </div>
  );
}

export default function MiniRaccoonCanvas({
  mood = "idle",
}: {
  mood?: CompanionMood;
}) {
  const [webglAvailable, setWebglAvailable] = useState(true);

  useEffect(() => {
    try {
      const testCanvas = document.createElement("canvas");
      const gl =
        testCanvas.getContext("webgl2") ||
        testCanvas.getContext("webgl") ||
        testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglAvailable(false);
      }
    } catch {
      setWebglAvailable(false);
    }
  }, []);

  if (!webglAvailable) {
    return <MiniRaccoonFallback />;
  }

  return (
    <SceneErrorBoundary fallback={<MiniRaccoonFallback />}>
      <div className="pointer-events-none h-full w-full [&_canvas]:!pointer-events-none">
        <Canvas
          shadows={false}
          dpr={[1, 1.5]}
          eventSource={undefined}
          camera={{ position: [0, 0.36, 3.35], fov: 35 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: "low-power",
          }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            const dom = gl.domElement;
            dom.style.pointerEvents = "none";
            const handleContextLost = (event: Event) => {
              event.preventDefault();
              setWebglAvailable(false);
            };
            dom.addEventListener("webglcontextlost", handleContextLost, false);
          }}
        >
          <ambientLight intensity={0.85} color="#F5F7F2" />
          <hemisphereLight
            intensity={0.75}
            color="#E4EADF"
            groundColor="#171C15"
          />
          <directionalLight
            position={[2.8, 4.2, 3.8]}
            intensity={1.65}
            color="#FFFDF7"
          />
          <pointLight
            position={[-2.6, 2.0, -1.8]}
            intensity={3.2}
            color="#7F996A"
            distance={8}
          />
          <pointLight
            position={[2.2, 1.0, 2.2]}
            intensity={2.5}
            color="#93AB7E"
            distance={7}
          />

          <Float
            speed={1.6}
            rotationIntensity={0.08}
            floatIntensity={0.14}
            floatingRange={[-0.025, 0.025]}
          >
            <DetectiveRaccoonCharacter compact mood={mood} />
          </Float>
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
