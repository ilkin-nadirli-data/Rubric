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
    <div className="pointer-events-none flex h-full w-full flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#137A4E] via-[#141816] to-[#1D231F] text-[#F4F7F5]">
      <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#1A8F5C]/50 bg-[#1A8F5C]/25">
        <Search className="h-5 w-5 text-[#DDF0E4]" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#38C184]" />
      </div>
      <span className="mt-1 text-[9px] font-semibold tracking-wide text-[#DDF0E4]">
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
          <ambientLight intensity={0.85} color="#FFFFFF" />
          <hemisphereLight
            intensity={0.75}
            color="#DDF0E4"
            groundColor="#141816"
          />
          <directionalLight
            position={[2.8, 4.2, 3.8]}
            intensity={1.65}
            color="#FFFFFF"
          />
          <pointLight
            position={[-2.6, 2.0, -1.8]}
            intensity={3.2}
            color="#1A8F5C"
            distance={8}
          />
          <pointLight
            position={[2.2, 1.0, 2.2]}
            intensity={2.5}
            color="#137A4E"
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
