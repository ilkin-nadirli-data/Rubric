import { BadgeTier } from "@/types/rubric";

export interface BadgeExportPayload {
  badgeTitle: string;
  moduleTitle: string;
  recipientName: string;
  tier: BadgeTier;
  scoreOutOf100: number;
  completionPercent: number;
  answeredCount: number;
  totalQuestions: number;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function resolveTierAccent(tier: BadgeTier): {
  primary: string;
  secondary: string;
  tierLabel: string;
} {
  switch (tier) {
    case "Mastery":
      return {
        primary: "#FBBF24",
        secondary: "#10B981",
        tierLabel: "GOLD MASTERY TIER",
      };
    case "Proficient":
      return {
        primary: "#10B981",
        secondary: "#22D3EE",
        tierLabel: "EMERALD PROFICIENT TIER",
      };
    case "Explorer":
      return {
        primary: "#22D3EE",
        secondary: "#10B981",
        tierLabel: "CYAN EXPLORER TIER",
      };
    case "Finisher":
      return {
        primary: "#2DD4BF",
        secondary: "#22D3EE",
        tierLabel: "FINISHER TIER",
      };
    default:
      return {
        primary: "#22D3EE",
        secondary: "#10B981",
        tierLabel: "PROGRESS SNAPSHOT",
      };
  }
}

export function buildBadgeSvgMarkup(payload: BadgeExportPayload): string {
  const { primary, secondary, tierLabel } = resolveTierAccent(payload.tier);
  const safeBadge = escapeXml(payload.badgeTitle.slice(0, 44));
  const safeModule = escapeXml(payload.moduleTitle.slice(0, 62));
  const safeName = escapeXml(
    (payload.recipientName || "Rubric Python Learner").slice(0, 40)
  );
  const issuedDate = escapeXml(
    new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  );
  const clampedPct = Math.max(0, Math.min(100, payload.completionPercent));
  const barWidth = Math.round((clampedPct / 100) * 760);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090D16" />
      <stop offset="55%" stop-color="#111827" />
      <stop offset="100%" stop-color="#162033" />
    </linearGradient>
    <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="${primary}" />
      <stop offset="100%" stop-color="${secondary}" />
    </linearGradient>
  </defs>

  <rect width="960" height="540" rx="28" fill="url(#bgGrad)" />
  <rect x="20" y="20" width="920" height="500" rx="22" fill="none" stroke="${primary}" stroke-opacity="0.45" stroke-width="2" />

  <!-- Top Brand & Tier Pill -->
  <rect x="64" y="58" width="160" height="36" rx="18" fill="#090D16" stroke="#1E293B" stroke-width="1.5" />
  <circle cx="88" cy="76" r="6" fill="#10B981" />
  <text x="104" y="81" fill="#F8FAFC" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="700" letter-spacing="0.8">RUBRIC AI</text>

  <rect x="650" y="58" width="246" height="36" rx="18" fill="${primary}" fill-opacity="0.14" stroke="${primary}" stroke-opacity="0.55" stroke-width="1.5" />
  <text x="773" y="81" text-anchor="middle" fill="${primary}" font-family="ui-monospace, Consolas, monospace" font-size="12" font-weight="700" letter-spacing="1.2">${escapeXml(tierLabel)}</text>

  <!-- Learner Name -->
  <text x="64" y="146" fill="#94A3B8" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="14" font-weight="600" letter-spacing="1.5">AWARDED TO</text>
  <text x="64" y="188" fill="#FFFFFF" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="34" font-weight="800">${safeName}</text>

  <!-- Badge & Module Title -->
  <text x="64" y="252" fill="${primary}" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="28" font-weight="800">${safeBadge}</text>
  <text x="64" y="286" fill="#CBD5E1" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="17" font-weight="500">${safeModule}</text>

  <!-- Score & Completion Cards -->
  <rect x="64" y="324" width="240" height="86" rx="16" fill="#090D16" stroke="#1E293B" stroke-width="1.5" />
  <text x="86" y="352" fill="#94A3B8" font-family="ui-monospace, Consolas, monospace" font-size="12" font-weight="600">SCORE OUT OF 100</text>
  <text x="86" y="392" fill="#10B981" font-family="ui-monospace, Consolas, monospace" font-size="30" font-weight="800">${payload.scoreOutOf100}/100</text>

  <rect x="324" y="324" width="240" height="86" rx="16" fill="#090D16" stroke="#1E293B" stroke-width="1.5" />
  <text x="346" y="352" fill="#94A3B8" font-family="ui-monospace, Consolas, monospace" font-size="12" font-weight="600">COMPLETION</text>
  <text x="346" y="392" fill="#22D3EE" font-family="ui-monospace, Consolas, monospace" font-size="30" font-weight="800">${clampedPct}%</text>

  <rect x="584" y="324" width="240" height="86" rx="16" fill="#090D16" stroke="#1E293B" stroke-width="1.5" />
  <text x="606" y="352" fill="#94A3B8" font-family="ui-monospace, Consolas, monospace" font-size="12" font-weight="600">TASKS COMPLETED</text>
  <text x="606" y="392" fill="#F8FAFC" font-family="ui-monospace, Consolas, monospace" font-size="30" font-weight="800">${payload.answeredCount}/${payload.totalQuestions}</text>

  <!-- Progress Bar -->
  <rect x="64" y="436" width="760" height="10" rx="5" fill="#1E293B" />
  <rect x="64" y="436" width="${Math.max(8, barWidth)}" height="10" rx="5" fill="url(#accentGrad)" />

  <text x="64" y="482" fill="#64748B" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="13">Verified Python Basics Rubric Evaluation • Issued ${issuedDate}</text>
</svg>`;
}

export function buildBadgeShareSummary(payload: BadgeExportPayload): string {
  const who = payload.recipientName || "Python Learner";
  return `🏆 ${who} earned the "${payload.badgeTitle}" badge (${payload.tier} Tier) on Rubric — ${payload.moduleTitle} | Score: ${payload.scoreOutOf100}/100 | Completion: ${payload.completionPercent}% (${payload.answeredCount}/${payload.totalQuestions} tasks).`;
}

export async function downloadBadgeCardPng(
  payload: BadgeExportPayload
): Promise<void> {
  if (typeof window === "undefined") return;

  const svgMarkup = buildBadgeSvgMarkup(payload);
  const slug = payload.badgeTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const svgBlob = new Blob([svgMarkup], {
    type: "image/svg+xml;charset=utf-8",
  });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.crossOrigin = "anonymous";

    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("SVG render failed"));
      img.src = svgUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

    ctx.scale(2, 2);
    ctx.drawImage(img, 0, 0, 960, 540);

    const pngUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = pngUrl;
    link.download = `rubric-badge-${slug || "python"}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    // Fallback to direct SVG download if Canvas export fails
    const link = document.createElement("a");
    link.href = svgUrl;
    link.download = `rubric-badge-${slug || "python"}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    setTimeout(() => URL.revokeObjectURL(svgUrl), 1500);
  }
}
