"use client";

import React, { Component, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, RoundedBox, Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { Search } from "lucide-react";
import { CompanionMood } from "@/lib/companionReactions";

interface DetectiveRaccoonSceneProps {
  /** 0..1 hero scroll progress (pin: false) */
  scrollProgress?: number;
}

export class SceneErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function FallbackRaccoonCard() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl border border-slate-800 bg-[#111827]/90 p-8 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-emerald-glow">
        <Search className="h-10 w-10" />
      </div>
      <p className="text-base font-semibold text-slate-100">
        Rubric Detective Raccoon
      </p>
      <p className="mt-1 max-w-xs text-xs text-slate-400">
        Your friendly AI mentor that inspects open-ended Python answers line by line.
      </p>
    </div>
  );
}

export function DetectiveRaccoonCharacter({
  scrollProgress = 0,
  compact = false,
  mood = "idle",
}: {
  scrollProgress?: number;
  compact?: boolean;
  mood?: CompanionMood;
}) {
  const characterRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const leftEyeLidRef = useRef<THREE.Group>(null);
  const rightEyeLidRef = useRef<THREE.Group>(null);
  const tailGroupRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const holoOrbitRef = useRef<THREE.Group>(null);
  const earLeftRef = useRef<THREE.Group>(null);
  const earRightRef = useRef<THREE.Group>(null);

  const tailSegments = useMemo(
    () => [
      { pos: [0, 0.02, -0.38] as [number, number, number], scale: 0.19, dark: true },
      { pos: [0.1, 0.08, -0.56] as [number, number, number], scale: 0.22, dark: false },
      { pos: [0.22, 0.19, -0.72] as [number, number, number], scale: 0.25, dark: true },
      { pos: [0.33, 0.34, -0.84] as [number, number, number], scale: 0.26, dark: false },
      { pos: [0.4, 0.51, -0.9] as [number, number, number], scale: 0.23, dark: true },
      { pos: [0.43, 0.67, -0.91] as [number, number, number], scale: 0.17, dark: false },
      { pos: [0.44, 0.79, -0.9] as [number, number, number], scale: 0.11, dark: true },
    ],
    []
  );

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const pointerX = state.pointer.x;
    const pointerY = state.pointer.y;

    // Whole character: pointer + scroll-aware gentle rotation and breathing
    if (characterRef.current) {
      const moodBounce =
        mood === "celebrating"
          ? Math.abs(Math.sin(t * 7.2)) * 0.11
          : mood === "encouraging"
            ? Math.sin(t * 4.5) * 0.045
            : 0;
      const basePosY = compact ? -0.52 : -0.58;
      const targetRotY =
        (compact ? -0.14 : -0.22) +
        pointerX * (compact ? 0.22 : 0.32) +
        scrollProgress * 0.55 +
        Math.sin(t * 0.8) * 0.05;
      const targetRotX = -pointerY * 0.1 + scrollProgress * 0.12;
      const targetPosY =
        basePosY + Math.sin(t * 1.8) * 0.035 - scrollProgress * 0.12 + moodBounce;

      characterRef.current.rotation.y = THREE.MathUtils.damp(
        characterRef.current.rotation.y,
        targetRotY,
        4,
        delta
      );
      characterRef.current.rotation.x = THREE.MathUtils.damp(
        characterRef.current.rotation.x,
        targetRotX,
        4,
        delta
      );
      characterRef.current.position.y = THREE.MathUtils.damp(
        characterRef.current.position.y,
        targetPosY,
        4,
        delta
      );
    }

    // İfadəli baş hərəkəti (maraqlı detektiv baxışı)
    if (headGroupRef.current) {
      const headRotY = pointerX * 0.22 + Math.sin(t * 1.1) * 0.06;
      const headRotZ = -0.05 + Math.sin(t * 0.9) * 0.035;
      const headRotX = -pointerY * 0.14 + Math.cos(t * 1.3) * 0.03;

      headGroupRef.current.rotation.y = THREE.MathUtils.damp(
        headGroupRef.current.rotation.y,
        headRotY,
        5,
        delta
      );
      headGroupRef.current.rotation.z = THREE.MathUtils.damp(
        headGroupRef.current.rotation.z,
        headRotZ,
        5,
        delta
      );
      headGroupRef.current.rotation.x = THREE.MathUtils.damp(
        headGroupRef.current.rotation.x,
        headRotX,
        5,
        delta
      );
    }

    // Təbii göz qırpma effekti
    const blinkCycle = t % 3.8;
    const isBlinking = blinkCycle > 3.62 && blinkCycle < 3.76;
    const targetEyeScaleY = isBlinking ? 0.08 : 1;
    if (leftEyeLidRef.current && rightEyeLidRef.current) {
      leftEyeLidRef.current.scale.y = THREE.MathUtils.damp(
        leftEyeLidRef.current.scale.y,
        targetEyeScaleY,
        22,
        delta
      );
      rightEyeLidRef.current.scale.y = THREE.MathUtils.damp(
        rightEyeLidRef.current.scale.y,
        targetEyeScaleY,
        22,
        delta
      );
    }

    // Qulaqların incə tərpənişi
    if (earLeftRef.current && earRightRef.current) {
      earLeftRef.current.rotation.z = 0.28 + Math.sin(t * 2.4) * 0.04;
      earRightRef.current.rotation.z = -0.28 - Math.sin(t * 2.4 + 0.8) * 0.04;
    }

    // Zolaqlı yenot quyruğunun yellənməsi
    if (tailGroupRef.current) {
      tailGroupRef.current.rotation.y = Math.sin(t * 2.1) * 0.16;
      tailGroupRef.current.rotation.z = Math.cos(t * 1.6) * 0.06;
    }

    // Right arm holding the magnifying glass
    if (rightArmRef.current) {
      const moodWave =
        mood === "celebrating"
          ? -0.25 + Math.sin(t * 8) * 0.18
          : mood === "encouraging"
            ? -0.12 + Math.sin(t * 5) * 0.12
            : 0;
      const armTargetX =
        -0.58 + Math.sin(t * 1.5) * 0.08 - scrollProgress * 0.18 + moodWave;
      const armTargetY = 0.18 + pointerX * 0.12;
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(
        rightArmRef.current.rotation.x,
        armTargetX,
        4,
        delta
      );
      rightArmRef.current.rotation.y = THREE.MathUtils.damp(
        rightArmRef.current.rotation.y,
        armTargetY,
        4,
        delta
      );
    }

    // Linza üzərindəki holoqrafik halqa
    if (scanRingRef.current) {
      scanRingRef.current.rotation.z = t * 1.4;
      const pulse = 1 + Math.sin(t * 3) * 0.05;
      scanRingRef.current.scale.set(pulse, pulse, 1);
    }

    // Ətrafdakı ipucu elementlərinin fırlanması
    if (holoOrbitRef.current) {
      holoOrbitRef.current.rotation.y = t * 0.35 + scrollProgress * 1.2;
    }
  });

  return (
    <group ref={characterRef} position={[0, -0.58, 0]}>
      {/* Tech Holo Pedestal (hidden in compact floating companion mode) */}
      {!compact && (
      <group position={[0, -0.52, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.18, 1.32, 0.14, 48]} />
          <meshStandardMaterial
            color="#111827"
            metalness={0.55}
            roughness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.075, 0]}>
          <cylinderGeometry args={[1.02, 1.06, 0.03, 48]} />
          <meshStandardMaterial
            color="#162033"
            metalness={0.4}
            roughness={0.3}
          />
        </mesh>
        {/* Parlayan Emerald və Cyan halqalar */}
        <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.04, 0.018, 16, 64]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={1.5}
          />
        </mesh>
        <mesh position={[0, 0.096, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.76, 0.011, 16, 64]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>
      )}

      {/* Ayaqlar / Detektiv Çəkmələri */}
      <group position={[0, -0.34, 0]}>
        <group position={[-0.24, 0, 0.06]} rotation={[0, 0.12, 0]}>
          <mesh castShadow position={[0, 0.08, 0]}>
            <capsuleGeometry args={[0.12, 0.14, 12, 20]} />
            <meshStandardMaterial color="#1F2937" roughness={0.65} />
          </mesh>
          <mesh castShadow position={[0, -0.04, 0.08]} scale={[1.05, 0.65, 1.35]}>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial color="#0F172A" roughness={0.45} metalness={0.2} />
          </mesh>
        </group>

        <group position={[0.24, 0, 0.06]} rotation={[0, -0.12, 0]}>
          <mesh castShadow position={[0, 0.08, 0]}>
            <capsuleGeometry args={[0.12, 0.14, 12, 20]} />
            <meshStandardMaterial color="#1F2937" roughness={0.65} />
          </mesh>
          <mesh castShadow position={[0, -0.04, 0.08]} scale={[1.05, 0.65, 1.35]}>
            <sphereGeometry args={[0.14, 20, 20]} />
            <meshStandardMaterial color="#0F172A" roughness={0.45} metalness={0.2} />
          </mesh>
        </group>
      </group>

      {/* Tünd Yaşıl (Forest/Emerald) Detektiv Plaşı / Gövdə */}
      <group position={[0, 0.24, 0]}>
        {/* Əsas plaş gövdəsi */}
        <mesh castShadow receiveShadow position={[0, -0.04, 0]}>
          <cylinderGeometry args={[0.38, 0.56, 0.88, 32]} />
          <meshStandardMaterial
            color="#064E3B"
            roughness={0.58}
            metalness={0.08}
          />
        </mesh>

        {/* Plaşın alt ətək haşiyəsi */}
        <mesh position={[0, -0.46, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.55, 0.025, 14, 48]} />
          <meshStandardMaterial color="#047857" roughness={0.5} />
        </mesh>

        {/* Çiyin üzərindəki Detektiv Plaş Pelerini (Inverness Capelet) */}
        <mesh castShadow position={[0, 0.22, -0.01]}>
          <cylinderGeometry args={[0.41, 0.57, 0.34, 32, 1, false]} />
          <meshStandardMaterial
            color="#065F46"
            roughness={0.52}
            metalness={0.1}
          />
        </mesh>

        {/* Yuxarı qalxmış detektiv yaxalığı */}
        <mesh position={[0, 0.38, -0.04]} rotation={[0.15, 0, 0]}>
          <torusGeometry args={[0.36, 0.065, 16, 32, Math.PI * 1.35]} />
          <meshStandardMaterial color="#047857" roughness={0.5} />
        </mesh>

        {/* Sinə köynəyi və Qalstuk */}
        <mesh position={[0, 0.27, 0.36]} rotation={[0.12, 0, 0]} scale={[0.9, 1.1, 0.4]}>
          <coneGeometry args={[0.16, 0.28, 4]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.21, 0.41]} rotation={[0.08, 0, Math.PI]}>
          <coneGeometry args={[0.055, 0.24, 6]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#059669"
            emissiveIntensity={0.25}
            roughness={0.35}
          />
        </mesh>

        {/* Plaş Yaxa Qatları (Lapels) */}
        <RoundedBox
          args={[0.12, 0.36, 0.05]}
          radius={0.02}
          position={[-0.14, 0.2, 0.39]}
          rotation={[0.08, 0.2, -0.26]}
        >
          <meshStandardMaterial color="#047857" roughness={0.48} />
        </RoundedBox>
        <RoundedBox
          args={[0.12, 0.36, 0.05]}
          radius={0.02}
          position={[0.14, 0.2, 0.39]}
          rotation={[0.08, -0.2, 0.26]}
        >
          <meshStandardMaterial color="#047857" roughness={0.48} />
        </RoundedBox>

        {/* Bel kəməri və qızılı toqqa */}
        <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.47, 0.036, 16, 48]} />
          <meshStandardMaterial color="#0F172A" roughness={0.4} metalness={0.3} />
        </mesh>
        <RoundedBox
          args={[0.15, 0.11, 0.05]}
          radius={0.02}
          position={[0, -0.06, 0.48]}
        >
          <meshStandardMaterial
            color="#F59E0B"
            metalness={0.85}
            roughness={0.2}
          />
        </RoundedBox>

        {/* Qoşa sıra bürünc detektiv düymələri */}
        {[-0.12, 0.12].map((xPos) =>
          [0.08, -0.22].map((yPos, idx) => (
            <mesh
              key={`${xPos}-${idx}`}
              position={[xPos, yPos, 0.46 - idx * 0.04]}
            >
              <sphereGeometry args={[0.028, 16, 16]} />
              <meshStandardMaterial
                color="#FBBF24"
                metalness={0.8}
                roughness={0.25}
              />
            </mesh>
          ))
        )}
      </group>

      {/* Zolaqlı Tüklü Yenot Quyruğu */}
      <group ref={tailGroupRef} position={[0, -0.1, 0]}>
        {tailSegments.map((seg, idx) => (
          <mesh key={idx} castShadow position={seg.pos}>
            <sphereGeometry args={[seg.scale, 24, 24]} />
            <meshStandardMaterial
              color={seg.dark ? "#1F2937" : "#94A3B8"}
              roughness={0.78}
            />
          </mesh>
        ))}
      </group>

      {/* Sol Qol + Holoqrafik Rubric Qovluğu */}
      <group position={[-0.46, 0.44, 0.06]} rotation={[0.25, 0.15, 0.36]}>
        <mesh castShadow position={[0, -0.18, 0]}>
          <capsuleGeometry args={[0.115, 0.28, 12, 20]} />
          <meshStandardMaterial color="#065F46" roughness={0.55} />
        </mesh>
        {/* Pəncə */}
        <mesh castShadow position={[0, -0.38, 0.04]}>
          <sphereGeometry args={[0.105, 20, 20]} />
          <meshStandardMaterial color="#1F2937" roughness={0.65} />
        </mesh>
        {/* Kiçik Parlayan Rubric Planşeti */}
        <RoundedBox
          args={[0.28, 0.36, 0.03]}
          radius={0.025}
          position={[-0.04, -0.38, 0.16]}
          rotation={[-0.4, 0.4, -0.2]}
        >
          <meshStandardMaterial
            color="#162033"
            metalness={0.5}
            roughness={0.2}
          />
        </RoundedBox>
        <mesh
          position={[-0.035, -0.38, 0.178]}
          rotation={[-0.4, 0.4, -0.2]}
        >
          <planeGeometry args={[0.21, 0.28]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={0.65}
            transparent
            opacity={0.75}
          />
        </mesh>
      </group>

      {/* Sağ Qol + Detektiv Böyüdücü Şüşəsi */}
      <group ref={rightArmRef} position={[0.45, 0.48, 0.1]} rotation={[-0.58, 0.18, -0.28]}>
        {/* Plaş qolu */}
        <mesh castShadow position={[0, -0.17, 0.08]} rotation={[-0.45, 0, 0]}>
          <capsuleGeometry args={[0.115, 0.28, 12, 20]} />
          <meshStandardMaterial color="#065F46" roughness={0.55} />
        </mesh>
        {/* Manjet */}
        <mesh position={[0, -0.31, 0.18]} rotation={[Math.PI / 2 - 0.45, 0, 0]}>
          <torusGeometry args={[0.115, 0.025, 12, 28]} />
          <meshStandardMaterial color="#047857" roughness={0.45} />
        </mesh>
        {/* Sağ Pəncə */}
        <mesh castShadow position={[0, -0.38, 0.24]}>
          <sphereGeometry args={[0.11, 20, 20]} />
          <meshStandardMaterial color="#1F2937" roughness={0.65} />
        </mesh>

        {/* Böyüdücü Şüşə (Magnifying Glass) */}
        <group position={[0.02, -0.4, 0.34]} rotation={[0.55, -0.2, 0.15]}>
          {/* Taxta və bürünc dəstək */}
          <mesh castShadow position={[0, -0.02, 0]}>
            <cylinderGeometry args={[0.032, 0.042, 0.34, 20]} />
            <meshStandardMaterial color="#451A03" roughness={0.45} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.044, 0.044, 0.05, 20]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.85} roughness={0.2} />
          </mesh>

          {/* Böyüdücü şüşənin çərçivəsi */}
          <group position={[0, 0.42, 0]}>
            <mesh castShadow>
              <torusGeometry args={[0.25, 0.032, 20, 48]} />
              <meshStandardMaterial
                color="#F59E0B"
                metalness={0.85}
                roughness={0.2}
              />
            </mesh>
            {/* Emerald daxili haşiyə */}
            <mesh>
              <torusGeometry args={[0.228, 0.01, 16, 48]} />
              <meshStandardMaterial
                color="#10B981"
                emissive="#10B981"
                emissiveIntensity={1.1}
              />
            </mesh>
            {/* Şəffaf parlayan Cyan linza */}
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.225, 0.225, 0.018, 40]} />
              <meshPhysicalMaterial
                color="#22D3EE"
                emissive="#22D3EE"
                emissiveIntensity={0.35}
                transparent
                opacity={0.36}
                roughness={0.05}
                metalness={0.1}
                transmission={0.5}
              />
            </mesh>
            {/* Linza üzərində fırlanan analiz halqası */}
            <mesh ref={scanRingRef} position={[0, 0, 0.016]}>
              <ringGeometry args={[0.14, 0.158, 32]} />
              <meshBasicMaterial
                color="#67E8F9"
                side={THREE.DoubleSide}
                transparent
                opacity={0.75}
              />
            </mesh>
          </group>
        </group>
      </group>

      {/* Pixar Üslublu İfadəli Yenot Başı + Detektiv Şlyapası */}
      <group ref={headGroupRef} position={[0, 0.98, 0.04]}>
        {/* Əsas yumru kəllə forması */}
        <mesh castShadow scale={[1.14, 0.98, 1.04]}>
          <sphereGeometry args={[0.48, 36, 36]} />
          <meshStandardMaterial color="#64748B" roughness={0.72} />
        </mesh>

        {/* Tüklü ağ yanaqlar (Sol və Sağ) */}
        <mesh castShadow position={[-0.38, -0.1, 0.16]} scale={[0.95, 0.78, 0.85]}>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
        </mesh>
        <mesh castShadow position={[0.38, -0.1, 0.16]} scale={[0.95, 0.78, 0.85]}>
          <sphereGeometry args={[0.24, 24, 24]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.75} />
        </mesh>

        {/* Yenotun ikonik qara maskası */}
        <mesh
          position={[-0.19, 0.03, 0.38]}
          rotation={[0.06, -0.28, -0.14]}
          scale={[1.22, 0.86, 0.5]}
        >
          <sphereGeometry args={[0.19, 24, 24]} />
          <meshStandardMaterial color="#111827" roughness={0.75} />
        </mesh>
        <mesh
          position={[0.19, 0.03, 0.38]}
          rotation={[0.06, 0.28, 0.14]}
          scale={[1.22, 0.86, 0.5]}
        >
          <sphereGeometry args={[0.19, 24, 24]} />
          <meshStandardMaterial color="#111827" roughness={0.75} />
        </mesh>
        {/* Maska ortası körpü */}
        <mesh position={[0, 0.02, 0.45]} scale={[0.9, 0.55, 0.4]}>
          <sphereGeometry args={[0.11, 18, 18]} />
          <meshStandardMaterial color="#1E293B" roughness={0.75} />
        </mesh>

        {/* İfadəli Ağ Qaşlar */}
        <mesh
          position={[-0.19, 0.2, 0.44]}
          rotation={[0, -0.2, 0.14]}
          scale={[1.2, 0.42, 0.45]}
        >
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
        </mesh>
        <mesh
          position={[0.19, 0.22, 0.44]}
          rotation={[0, 0.2, -0.22]}
          scale={[1.2, 0.42, 0.45]}
        >
          <sphereGeometry args={[0.1, 16, 16]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.6} />
        </mesh>

        {/* Böyük Parlaq Pixar Gözləri */}
        {/* Sol Göz */}
        <group ref={leftEyeLidRef} position={[-0.18, 0.04, 0.47]} rotation={[0, -0.18, 0]}>
          <mesh scale={[1, 1.08, 0.55]}>
            <sphereGeometry args={[0.105, 24, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.15} />
          </mesh>
          <mesh position={[0.01, 0, 0.048]} scale={[1, 1.05, 0.35]}>
            <sphereGeometry args={[0.068, 24, 24]} />
            <meshStandardMaterial color="#10B981" roughness={0.2} />
          </mesh>
          <mesh position={[0.012, 0, 0.065]} scale={[1, 1.05, 0.3]}>
            <sphereGeometry args={[0.043, 20, 20]} />
            <meshStandardMaterial color="#020617" roughness={0.08} />
          </mesh>
          {/* Göz parıltısı (Catchlights) */}
          <mesh position={[0.032, 0.028, 0.078]}>
            <sphereGeometry args={[0.016, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.015, -0.022, 0.076]}>
            <sphereGeometry args={[0.008, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Sağ Göz */}
        <group ref={rightEyeLidRef} position={[0.18, 0.04, 0.47]} rotation={[0, 0.18, 0]}>
          <mesh scale={[1, 1.08, 0.55]}>
            <sphereGeometry args={[0.105, 24, 24]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.15} />
          </mesh>
          <mesh position={[-0.01, 0, 0.048]} scale={[1, 1.05, 0.35]}>
            <sphereGeometry args={[0.068, 24, 24]} />
            <meshStandardMaterial color="#10B981" roughness={0.2} />
          </mesh>
          <mesh position={[-0.012, 0, 0.065]} scale={[1, 1.05, 0.3]}>
            <sphereGeometry args={[0.043, 20, 20]} />
            <meshStandardMaterial color="#020617" roughness={0.08} />
          </mesh>
          <mesh position={[0.018, 0.028, 0.078]}>
            <sphereGeometry args={[0.016, 12, 12]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[-0.026, -0.022, 0.076]}>
            <sphereGeometry args={[0.008, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>

        {/* Ağ Burun/Ağız Hissəsi (Snout) və Parlaq Qara Burun */}
        <group position={[0, -0.11, 0.47]}>
          <mesh castShadow scale={[1.12, 0.82, 0.95]}>
            <sphereGeometry args={[0.165, 24, 24]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.62} />
          </mesh>
          {/* Parlaq burun ucu */}
          <mesh position={[0, 0.045, 0.155]} scale={[1.15, 0.88, 0.9]}>
            <sphereGeometry args={[0.058, 20, 20]} />
            <meshStandardMaterial
              color="#0F172A"
              roughness={0.18}
              metalness={0.25}
            />
          </mesh>
          <mesh position={[0.018, 0.062, 0.2]}>
            <sphereGeometry args={[0.011, 10, 10]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
          {/* İncə təbəssüm xətti */}
          <mesh position={[0.02, -0.045, 0.135]} rotation={[0.2, 0, 0.12]}>
            <torusGeometry args={[0.055, 0.009, 10, 24, Math.PI * 0.85]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
        </group>

        {/* Yenot Qulaqları (Şlyapa kənarından çıxan şirin qulaqlar) */}
        <group ref={earLeftRef} position={[-0.39, 0.34, -0.02]} rotation={[0.08, 0.15, 0.28]}>
          <mesh castShadow scale={[1, 1.18, 0.55]}>
            <sphereGeometry args={[0.15, 22, 22]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.01, 0.045]} scale={[0.68, 0.82, 0.4]}>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
          </mesh>
        </group>

        <group ref={earRightRef} position={[0.39, 0.34, -0.02]} rotation={[0.08, -0.15, -0.28]}>
          <mesh castShadow scale={[1, 1.18, 0.55]}>
            <sphereGeometry args={[0.15, 22, 22]} />
            <meshStandardMaterial color="#334155" roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.01, 0.045]} scale={[0.68, 0.82, 0.4]}>
            <sphereGeometry args={[0.14, 18, 18]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
          </mesh>
        </group>

        {/* Tünd Yaşıl (Forest/Emerald) Detektiv Şlyapası */}
        <group position={[0, 0.36, -0.02]} rotation={[-0.08, 0, -0.04]}>
          {/* Şlyapa kənarı (Brim) */}
          <mesh castShadow scale={[1.12, 0.22, 1.24]}>
            <torusGeometry args={[0.47, 0.12, 18, 48]} />
            <meshStandardMaterial color="#064E3B" roughness={0.5} />
          </mesh>
          <mesh castShadow position={[0, 0.01, 0]} scale={[1.08, 1, 1.18]}>
            <cylinderGeometry args={[0.52, 0.55, 0.04, 40]} />
            <meshStandardMaterial color="#064E3B" roughness={0.52} />
          </mesh>

          {/* Şlyapa tac hissəsi (Crown) */}
          <mesh castShadow position={[0, 0.19, 0]} scale={[1.02, 0.92, 1.08]}>
            <cylinderGeometry args={[0.32, 0.43, 0.34, 36]} />
            <meshStandardMaterial color="#065F46" roughness={0.48} />
          </mesh>
          <mesh castShadow position={[0, 0.33, 0]} scale={[1.02, 0.42, 1.08]}>
            <sphereGeometry args={[0.32, 32, 24]} />
            <meshStandardMaterial color="#065F46" roughness={0.48} />
          </mesh>

          {/* Emerald şlyapa lenti və kiçik qızılı detektiv nişanı */}
          <mesh position={[0, 0.065, 0]} scale={[1.03, 1, 1.09]}>
            <cylinderGeometry args={[0.425, 0.44, 0.075, 36]} />
            <meshStandardMaterial
              color="#10B981"
              roughness={0.35}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0.26, 0.07, 0.37]} rotation={[0, 0.55, 0]}>
            <octahedronGeometry args={[0.045, 0]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive="#F59E0B"
              emissiveIntensity={0.35}
              metalness={0.85}
              roughness={0.15}
            />
          </mesh>
          {/* Şlyapa təpə düyməsi */}
          <mesh position={[0, 0.46, 0]}>
            <sphereGeometry args={[0.038, 16, 16]} />
            <meshStandardMaterial color="#047857" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Orbiting Holo Clue Shapes (hidden in compact floating companion mode) */}
      {!compact && (
      <group ref={holoOrbitRef} position={[0, 0.55, 0]}>
        <Float speed={2.2} rotationIntensity={0.8} floatIntensity={0.5}>
          <mesh position={[1.08, 0.42, 0.28]}>
            <octahedronGeometry args={[0.085, 0]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={1.1}
              roughness={0.2}
            />
          </mesh>
        </Float>

        <Float speed={1.8} rotationIntensity={0.9} floatIntensity={0.6}>
          <mesh position={[-1.02, 0.62, -0.15]}>
            <icosahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial
              color="#10B981"
              emissive="#10B981"
              emissiveIntensity={1.1}
              roughness={0.2}
            />
          </mesh>
        </Float>

        <Float speed={2.5} rotationIntensity={0.6} floatIntensity={0.45}>
          <mesh position={[-0.86, -0.25, 0.55]} rotation={[0.4, 0.5, 0]}>
            <torusGeometry args={[0.07, 0.018, 12, 28]} />
            <meshStandardMaterial
              color="#22D3EE"
              emissive="#22D3EE"
              emissiveIntensity={0.9}
            />
          </mesh>
        </Float>
      </group>
      )}
    </group>
  );
}

export default function DetectiveRaccoonScene({
  scrollProgress = 0,
}: DetectiveRaccoonSceneProps) {
  const [webglReady, setWebglReady] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglReady(false);
      }
    } catch {
      setWebglReady(false);
    }
  }, []);

  if (!webglReady) {
    return <FallbackRaccoonCard />;
  }

  return (
    <SceneErrorBoundary fallback={<FallbackRaccoonCard />}>
      <div className="relative h-[400px] w-full select-none sm:h-[470px] lg:h-[540px]">
        {/* Arxa fon işıq oreolu */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-emerald-500/15 via-cyan-400/10 to-transparent blur-3xl"
        />

        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.45, 4.15], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          {/* Pixar-üslublu çoxqatlı studiya və rim işıqlandırması */}
          <ambientLight intensity={0.65} color="#E2E8F0" />
          <hemisphereLight
            intensity={0.7}
            color="#BAE6FD"
            groundColor="#090D16"
          />
          <directionalLight
            castShadow
            position={[3.2, 4.8, 4.2]}
            intensity={1.75}
            color="#FFFBEB"
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          {/* Emerald arxa kənar işığı (Rim Light) */}
          <pointLight
            position={[-3.2, 2.4, -2.2]}
            intensity={4.2}
            color="#10B981"
            distance={9}
          />
          {/* Cyan ön-sağ vurğu işığı (Böyüdücü şüşə parıltısı üçün) */}
          <pointLight
            position={[2.6, 1.1, 2.6]}
            intensity={3.1}
            color="#22D3EE"
            distance={8}
          />

          <Float
            speed={1.35}
            rotationIntensity={0.08}
            floatIntensity={0.16}
            floatingRange={[-0.03, 0.03]}
          >
            <DetectiveRaccoonCharacter scrollProgress={scrollProgress} />
          </Float>

          <Sparkles
            count={28}
            scale={[3.4, 3.2, 2.6]}
            size={2.1}
            speed={0.35}
            opacity={0.55}
            color="#22D3EE"
          />

          <ContactShadows
            position={[0, -1.18, 0]}
            opacity={0.55}
            scale={4.2}
            blur={2.2}
            far={2.5}
            color="#020617"
          />
        </Canvas>

        {/* Subtle bottom scene status pill */}
        <div className="pointer-events-none absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-slate-800/90 bg-[#111827]/85 px-3.5 py-1.5 text-[11px] font-medium text-slate-300 backdrop-blur-md">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          <span className="whitespace-nowrap">
            Detective Raccoon • Interactive 3D Mentor
          </span>
        </div>
      </div>
    </SceneErrorBoundary>
  );
}
